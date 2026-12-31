"""The questions asked when it is added, when it is changed, and for each child. Only a Home Assistant administrator sees them."""

import re
import secrets as random
from collections.abc import Mapping
from typing import Any
from urllib.parse import urlsplit

import probatio

from homeassistant.config_entries import ConfigEntry, ConfigEntryState, ConfigFlow, ConfigFlowResult, ConfigSubentryData, ConfigSubentryFlow, OptionsFlow, SubentryFlowResult
from homeassistant.core import HomeAssistant, callback
from homeassistant.data_entry_flow import section
from homeassistant.helpers.network import NoURLAvailableError, get_url
from homeassistant.helpers.selector import BooleanSelector, EntityFilterSelectorConfig, EntitySelector, EntitySelectorConfig, NumberSelector, NumberSelectorConfig, NumberSelectorMode, SelectSelector, SelectSelectorConfig, SelectSelectorMode, TextSelector, TextSelectorConfig

from .const import CHILD, CONF_ADDRESS, CONF_CHILD_ID, CONF_COPY_MESSAGES, CONF_FOLDER, CONF_HELP_LINE, CONF_HOLIDAYS, CONF_KEPT_DAYS, CONF_NAME, CONF_PARENTS, CONF_TELL_UPSET, CONF_UPDATES, DOMAIN
from .folder import has_data, problem_with
from .keeping import keep_new_key, kept
from .logins import NAME_LENGTH, asking, login_selector, named

TEXT = TextSelector()
NAMES = TextSelector(TextSelectorConfig(multiple=True))
CALENDARS = EntitySelector(EntitySelectorConfig(filter=EntityFilterSelectorConfig(domain="calendar"), multiple=True))
DAYS = NumberSelector(NumberSelectorConfig(min=1, max=30, step=1, mode=NumberSelectorMode.BOX, unit_of_measurement="days"))
# A list that takes your own words shows the chosen value itself, and never its translation. So these are the words, and what each means.
HELP_LINES = {"Childline": "childline", "Nobody": "none"}
HELP_LINE = SelectSelector(SelectSelectorConfig(options=list(HELP_LINES), custom_value=True, mode=SelectSelectorMode.DROPDOWN))
USUAL = {CONF_KEPT_DAYS: 7, CONF_HELP_LINE: "childline", CONF_TELL_UPSET: False}
MORE = "more"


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


def new_child(name: str, updates: str = "trial", copy_messages: bool = False, holidays: list[str] | None = None) -> dict[str, Any]:
    return {CONF_CHILD_ID: "child-" + random.token_hex(4), CONF_NAME: name, CONF_UPDATES: updates, CONF_COPY_MESSAGES: copy_messages, CONF_HOLIDAYS: holidays or []}


def as_subentry(child: Mapping[str, Any]) -> ConfigSubentryData:
    return ConfigSubentryData(data=child, subentry_type=CHILD, title=child[CONF_NAME], unique_id=child[CONF_CHILD_ID])


class LeftajarFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 2

    def __init__(self) -> None:
        self._where: dict[str, str] = {}

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return LeftajarOptions()

    @classmethod
    @callback
    def async_get_supported_subentry_types(cls, config_entry: ConfigEntry) -> dict[str, type[ConfigSubentryFlow]]:
        return {CHILD: ChildFlow}

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if await kept(self.hass):
            return self.async_show_menu(step_id="user", menu_options=["carry_on", "new"])
        return await self.async_step_new()

    async def _check(self, given: dict[str, Any], errors: dict[str, str]) -> None:
        address = tidy_address(given[CONF_ADDRESS])
        if address is None:
            errors[CONF_ADDRESS] = "address"
        folder = given[CONF_FOLDER].strip()
        if problem := await self.hass.async_add_executor_job(problem_with, self.hass, folder):
            errors[CONF_FOLDER] = problem
        if CONF_PARENTS in given and not given[CONF_PARENTS]:
            errors[CONF_PARENTS] = "parents"
        self._where = {CONF_ADDRESS: address or "", CONF_FOLDER: folder}

    def _own_address(self) -> str:
        try:
            return get_url(self.hass, require_ssl=True, allow_cloud=False)
        except NoURLAvailableError:
            return ""

    def _form(self, step: str, fields: dict[Any, Any], given: Mapping[str, Any], errors: dict[str, str]) -> ConfigFlowResult:
        where = {probatio.Required(CONF_ADDRESS): TEXT, probatio.Required(CONF_FOLDER): TEXT}
        schema = self.add_suggested_values_to_schema(probatio.Schema({**where, **fields}), given)
        return self.async_show_form(step_id=step, data_schema=schema, errors=errors)

    async def async_step_new(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            await self._check(user_input, errors)
            # New ids would hide what is there, and a new key could not open it.
            if not errors and await self.hass.async_add_executor_job(has_data, self._where[CONF_FOLDER]):
                errors[CONF_FOLDER] = "folder_in_use"
            if not errors:
                await keep_new_key(self.hass)
                names = {name.strip().lower(): name.strip()[:NAME_LENGTH] for name in user_input["children"] if name.strip()}
                return self.async_create_entry(title="Leftajar", data=self._where, subentries=[as_subentry(new_child(name)) for name in names.values()],
                    options={**USUAL, CONF_PARENTS: await named(self.hass, user_input[CONF_PARENTS], {})})
        fields = {probatio.Required(CONF_PARENTS): await login_selector(self.hass), probatio.Optional("children", default=[]): NAMES}
        shown = user_input or {CONF_ADDRESS: self._own_address(), CONF_FOLDER: "/leftajar", CONF_PARENTS: asking()}
        return self._form("new", fields, shown, errors)

    async def async_step_carry_on(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """It was removed and is being added again."""
        before = await kept(self.hass) or {"children": [], "options": {}}
        parents = before["options"].get(CONF_PARENTS, {})
        errors: dict[str, str] = {}
        if user_input is not None:
            await self._check(user_input, errors)
            if not errors:
                return self.async_create_entry(title="Leftajar", data=self._where, subentries=[as_subentry(child) for child in before["children"]],
                    options={**USUAL, **before["options"], CONF_PARENTS: await named(self.hass, user_input[CONF_PARENTS], parents)})
        fields = {probatio.Required(CONF_PARENTS): await login_selector(self.hass)}
        shown = user_input or {CONF_ADDRESS: self._own_address(), CONF_FOLDER: "/leftajar", CONF_PARENTS: list(await named(self.hass, parents, parents)) or asking()}
        return self._form("carry_on", fields, shown, errors)

    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entry = self._get_reconfigure_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            await self._check(user_input, errors)
            if not errors:
                # Loaded, it sees the change for itself. One that could not start is not listening.
                if entry.state is not ConfigEntryState.LOADED:
                    self.hass.config_entries.async_schedule_reload(entry.entry_id)
                return self.async_update_and_abort(entry, data=self._where)
        return self._form("reconfigure", {}, user_input or entry.data, errors)


class LeftajarOptions(OptionsFlow):
    """Who the parents are, and what goes for the whole home."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        now = self.config_entry.options
        meant = {words.lower(): line for words, line in HELP_LINES.items()}
        in_words = {line: words for words, line in HELP_LINES.items()}
        errors: dict[str, str] = {}
        if user_input is not None:
            if not user_input[CONF_PARENTS]:
                errors[CONF_PARENTS] = "parents"
            if not (line := user_input[CONF_HELP_LINE].strip()) or len(line) > NAME_LENGTH:
                errors[CONF_HELP_LINE] = "help_line"
            if not errors:
                return self.async_create_entry(data={
                    CONF_PARENTS: await named(self.hass, user_input[CONF_PARENTS], now[CONF_PARENTS]), CONF_KEPT_DAYS: int(user_input[CONF_KEPT_DAYS]),
                    CONF_HELP_LINE: meant.get(line.lower(), line), CONF_TELL_UPSET: user_input[CONF_TELL_UPSET],
                })
        schema = probatio.Schema({
            probatio.Required(CONF_PARENTS): await login_selector(self.hass), probatio.Required(CONF_KEPT_DAYS): DAYS,
            probatio.Required(CONF_HELP_LINE): HELP_LINE, probatio.Required(CONF_TELL_UPSET): BooleanSelector(),
        })
        shown = user_input or {**now, CONF_HELP_LINE: in_words.get(now[CONF_HELP_LINE], now[CONF_HELP_LINE]), CONF_PARENTS: list(await named(self.hass, now[CONF_PARENTS], now[CONF_PARENTS]))}
        return self.async_show_form(step_id="init", data_schema=self.add_suggested_values_to_schema(schema, shown), errors=errors)


class ChildFlow(ConfigSubentryFlow):
    """One child. Leftajar starts again after each, which laptops do not notice."""

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        others = self._others()
        errors: dict[str, str] = {}
        if user_input is not None:
            child = new_child(**self._read(user_input, others, errors))
            if not errors:
                # Taken out and put back: the same child, with what days are left of their pictures, and their laptop still joined.
                before = await kept(self.hass) or {"gone": []}
                same = next((gone for gone in before["gone"] if gone[CONF_NAME].lower() == child[CONF_NAME].lower()), None)
                if same:
                    child[CONF_CHILD_ID] = same[CONF_CHILD_ID]
                return self.async_create_entry(title=child[CONF_NAME], data=child, unique_id=child[CONF_CHILD_ID])
        return self._form("user", user_input or {}, others[0][CONF_UPDATES] if others else "trial", errors)

    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        subentry = self._get_reconfigure_subentry()
        errors: dict[str, str] = {}
        if user_input is not None:
            changed = self._read(user_input, [child for child in self._others() if child[CONF_CHILD_ID] != subentry.data[CONF_CHILD_ID]], errors)
            if not errors:
                return self.async_update_and_abort(self._get_entry(), subentry, title=changed[CONF_NAME], data_updates=changed)
        return self._form("reconfigure", user_input or subentry.data, subentry.data[CONF_UPDATES], errors)

    def _others(self) -> list[Mapping[str, Any]]:
        return [subentry.data for subentry in self._get_entry().subentries.values() if subentry.subentry_type == CHILD]

    def _read(self, given: dict[str, Any], others: list[Mapping[str, Any]], errors: dict[str, str]) -> dict[str, Any]:
        name, updates = given[CONF_NAME].strip(), given[MORE][CONF_UPDATES].strip()
        if not name or len(name) > NAME_LENGTH or name.lower() in (child[CONF_NAME].lower() for child in others):
            errors[CONF_NAME] = "name"
        if not re.fullmatch(r"[a-z0-9-]{1,20}", updates):  # isChannel in server/src/release.ts
            errors["base"] = "updates"
        return {CONF_NAME: name, CONF_COPY_MESSAGES: given[CONF_COPY_MESSAGES], CONF_HOLIDAYS: given[CONF_HOLIDAYS], CONF_UPDATES: updates}

    def _form(self, step: str, given: Mapping[str, Any], updates: str, errors: dict[str, str]) -> SubentryFlowResult:
        schema = probatio.Schema({
            probatio.Required(CONF_NAME): TEXT, probatio.Optional(CONF_HOLIDAYS, default=[]): CALENDARS, probatio.Required(CONF_COPY_MESSAGES, default=False): BooleanSelector(),
            probatio.Required(MORE): section(probatio.Schema({probatio.Required(CONF_UPDATES, default=updates): TEXT}), {"collapsed": True}),
        })
        return self.async_show_form(step_id=step, data_schema=self.add_suggested_values_to_schema(schema, given), errors=errors)
