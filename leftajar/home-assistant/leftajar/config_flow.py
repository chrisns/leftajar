"""The questions asked when it is added, and when it is changed. Only a Home Assistant administrator sees them."""

import json
import re
import secrets as random
from typing import Any
from urllib.parse import urlsplit

import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.selector import BooleanSelector, SelectOptionDict, SelectSelector, SelectSelectorConfig, SelectSelectorMode, TextSelector, TextSelectorConfig, TextSelectorType

from .const import CONF_ADDRESS, CONF_FOLDER, CONF_LOGINS, CONF_TELL_UPSET, DOMAIN
from .coordinator import LeftajarEntry
from .folder import has_data, problem_with
from .secrets import SHORTEST_PASSPHRASE, hash_passphrase, is_key, new_key, save, store

KEPT_DAYS = 7
TEXT = TextSelector()
NAMES = TextSelector(TextSelectorConfig(multiple=True))
LINES = TextSelector(TextSelectorConfig(multiline=True))
SECRET = TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD, autocomplete="new-password"))
WHERE = {vol.Required(CONF_ADDRESS): TEXT, vol.Required(CONF_FOLDER, default="/leftajar"): TEXT}


def tidy_address(text: str) -> str | None:
    """https://name[:port] and nothing after it."""
    try:
        parts = urlsplit(text.strip().rstrip("/"))
        port = parts.port
    except ValueError:
        return None
    if parts.scheme != "https" or not parts.hostname or parts.username or parts.path or parts.query or parts.fragment:
        return None
    if not re.fullmatch(r"[a-z0-9.\-]+", parts.hostname):
        return None
    return f"https://{parts.hostname}" + (f":{port}" if port not in (None, 443) else "")


def read_household(text: str) -> dict[str, Any] | None:
    """Only its shape. The server checks the rest at the start, and says what is wrong."""
    try:
        value = json.loads(text)
        parents_ok = all(isinstance(parent["name"], str) for parent in value["parents"])
        return value if parents_ok and isinstance(value["children"], list) else None
    except (ValueError, KeyError, TypeError):
        return None


async def logins(hass: HomeAssistant) -> SelectSelector:
    """Every person who can sign in here."""
    people = [user for user in await hass.auth.async_get_users() if user.is_active and not user.system_generated]
    options = [SelectOptionDict(value=user.id, label=user.name or user.id) for user in people]
    return SelectSelector(SelectSelectorConfig(options=options, mode=SelectSelectorMode.DROPDOWN))


class LeftajarFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    def __init__(self) -> None:
        self._where: dict[str, str] = {}
        self._children: list[dict[str, str]] = []
        self._parents: list[dict[str, str]] = []
        self._logins: dict[str, str] = {}

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: LeftajarEntry) -> OptionsFlow:
        return LeftajarOptions()

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        options = ["new", "bring"]
        if await store(self.hass).async_load():
            options.insert(0, "carry_on")
        return self.async_show_menu(step_id="user", menu_options=options)

    async def _check_where(self, given: dict[str, Any], errors: dict[str, str]) -> None:
        address = tidy_address(given[CONF_ADDRESS])
        if address is None:
            errors[CONF_ADDRESS] = "address"
        folder = given[CONF_FOLDER].strip()
        if problem := await self.hass.async_add_executor_job(problem_with, self.hass, folder):
            errors[CONF_FOLDER] = problem
        self._where = {CONF_ADDRESS: address or "", CONF_FOLDER: folder}

    def _form(self, step: str, fields: dict[Any, Any], given: dict[str, Any] | None, errors: dict[str, str]) -> ConfigFlowResult:
        schema = self.add_suggested_values_to_schema(vol.Schema(fields), given or {})
        return self.async_show_form(step_id=step, data_schema=schema, errors=errors)

    async def _finish(self, key: str, household: dict[str, Any]) -> ConfigFlowResult:
        await save(self.hass, key, household)
        return self.async_create_entry(title="Leftajar", data=self._where, options={CONF_LOGINS: self._logins, CONF_TELL_UPSET: False})

    async def async_step_new(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            await self._check_where(user_input, errors)
            names = [name.strip() for name in user_input["children"] if name.strip()]
            if not names:
                errors["children"] = "children"
            # New ids would hide what is there, and a new key could not open it.
            if not errors and await self.hass.async_add_executor_job(has_data, self._where[CONF_FOLDER]):
                errors[CONF_FOLDER] = "folder_in_use"
            if not errors:
                self._children = [{"childId": "child-" + random.token_hex(4), "name": name, "updates": user_input["updates"].strip()} for name in names]
                return await self.async_step_parent()
        fields = {**WHERE, vol.Required("children"): NAMES, vol.Required("updates", default="trial"): TEXT}
        return self._form("new", fields, user_input, errors)

    async def async_step_parent(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            name = user_input["name"].strip()
            if not name or name.lower() in (parent["name"].lower() for parent in self._parents):
                errors["name"] = "name"
            if len(user_input["passphrase"]) < SHORTEST_PASSPHRASE:
                errors["passphrase"] = "passphrase"
            if not errors:
                hashed = await self.hass.async_add_executor_job(hash_passphrase, user_input["passphrase"])
                self._parents.append({"name": name, "passphraseHash": hashed})
                if login := user_input.get("login"):
                    self._logins[login] = name
                if user_input["another"]:
                    return await self.async_step_parent()
                return await self._finish(new_key(), {
                    "timeZone": self.hass.config.time_zone, "keptDays": KEPT_DAYS, "parents": self._parents, "children": self._children,
                })
        fields = {vol.Required("name"): TEXT, vol.Required("passphrase"): SECRET, vol.Optional("login"): await logins(self.hass), vol.Required("another", default=False): BooleanSelector()}
        return self._form("parent", fields, {"name": user_input["name"]} if user_input else None, errors)

    async def async_step_bring(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """From a server that ran somewhere else: its household file and its key. Its data folder is copied by hand."""
        errors: dict[str, str] = {}
        if user_input is not None:
            await self._check_where(user_input, errors)
            household = read_household(user_input["household"])
            key = user_input["key"].strip()
            if household is None:
                errors["household"] = "household"
            if not is_key(key):
                errors["key"] = "key"
            if not errors:
                return await self._finish(key, household)
        fields = {**WHERE, vol.Required("household"): LINES, vol.Required("key"): SECRET}
        shown = {name: value for name, value in (user_input or {}).items() if name != "key"}
        return self._form("bring", fields, shown, errors)

    async def async_step_carry_on(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """It was removed and is being added again."""
        errors: dict[str, str] = {}
        if user_input is not None:
            await self._check_where(user_input, errors)
            if not errors:
                return self.async_create_entry(title="Leftajar", data=self._where)
        return self._form("carry_on", WHERE, user_input, errors)

    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entry = self._get_reconfigure_entry()
        kept = await store(self.hass).async_load() or {}
        errors: dict[str, str] = {}
        if user_input is not None:
            await self._check_where(user_input, errors)
            household = read_household(user_input["household"])
            name, passphrase = user_input.get("name", "").strip(), user_input.get("passphrase", "")
            if household is None:
                errors["household"] = "household"
            if (name or passphrase) and len(passphrase) < SHORTEST_PASSPHRASE:
                errors["passphrase"] = "passphrase"
            if passphrase and not name:
                errors["name"] = "name"
            if not errors and household is not None:
                if name:
                    hashed = await self.hass.async_add_executor_job(hash_passphrase, passphrase)
                    same = [parent for parent in household["parents"] if parent["name"].lower() == name.lower()]
                    if same:
                        same[0]["passphraseHash"] = hashed
                    else:
                        household["parents"].append({"name": name, "passphraseHash": hashed})
                await save(self.hass, kept["key"], household)
                return self.async_update_reload_and_abort(entry, data=self._where)
        fields = {**WHERE, vol.Required("household"): LINES, vol.Optional("name"): TEXT, vol.Optional("passphrase"): SECRET}
        shown = {**entry.data, "household": json.dumps(kept.get("household"), indent=2, ensure_ascii=False), **(user_input or {})}
        shown.pop("passphrase", None)
        return self._form("reconfigure", fields, shown, errors)


class LeftajarOptions(OptionsFlow):
    """Which Home Assistant login is which parent, one parent at a time, and then what every login may be told."""

    def __init__(self) -> None:
        self._waiting: list[str] | None = None
        self._logins: dict[str, str] = {}

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        kept = await store(self.hass).async_load() or {}
        self._waiting = [parent["name"] for parent in kept.get("household", {}).get("parents", [])]
        return await self.async_step_login()

    async def async_step_login(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None and self._waiting:
            if (login := user_input.get("login")) in self._logins:
                errors["login"] = "login_taken"
            else:
                name = self._waiting.pop(0)
                if login:
                    self._logins[login] = name
        if not self._waiting:
            return await self.async_step_tell()
        name = self._waiting[0]
        before = next((login for login, parent in self.config_entry.options.get(CONF_LOGINS, {}).items() if parent == name), None)
        schema = self.add_suggested_values_to_schema(vol.Schema({vol.Optional("login"): await logins(self.hass)}), {"login": before} if before else {})
        return self.async_show_form(step_id="login", data_schema=schema, errors=errors, description_placeholders={"parent": name})

    async def async_step_tell(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data={CONF_LOGINS: self._logins, CONF_TELL_UPSET: user_input[CONF_TELL_UPSET]})
        now = self.config_entry.options.get(CONF_TELL_UPSET, False)
        return self.async_show_form(step_id="tell", data_schema=vol.Schema({vol.Required(CONF_TELL_UPSET, default=now): BooleanSelector()}))
