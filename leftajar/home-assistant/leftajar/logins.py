"""Home Assistant's own logins: who may be a parent, and where the page is in the list down their side."""

from collections.abc import Iterable, Mapping

from homeassistant.auth.models import User
from homeassistant.components.frontend import DATA_PANELS
from homeassistant.components.frontend.storage import async_system_store, async_user_store
from homeassistant.components.http import KEY_HASS_USER
from homeassistant.core import HomeAssistant
from homeassistant.helpers.http import current_request
from homeassistant.helpers.selector import SelectOptionDict, SelectSelector, SelectSelectorConfig, SelectSelectorMode

from .const import PANEL

NAME_LENGTH = 300  # ShortText in the contract


async def _people(hass: HomeAssistant) -> list[User]:
    return [user for user in await hass.auth.async_get_users() if user.is_active and not user.system_generated]


async def login_selector(hass: HomeAssistant) -> SelectSelector:
    options = [SelectOptionDict(value=user.id, label=user.name or user.id) for user in await _people(hass)]
    return SelectSelector(SelectSelectorConfig(options=options, multiple=True, sort=True, mode=SelectSelectorMode.LIST))


def asking() -> list[str]:
    """Whoever is filling in the form, who is most likely a parent."""
    request = current_request.get()
    user = request.get(KEY_HASS_USER) if request else None
    return [user.id] if user else []


async def named(hass: HomeAssistant, ids: Iterable[str], before: Mapping[str, str]) -> dict[str, str]:
    """A name for each. One that has been a parent keeps the name they had, because it is beside everything they did."""
    known = {user.id: (user.name or "").strip()[:NAME_LENGTH] or "Parent" for user in await _people(hass)}
    names = {user_id: before[user_id] for user_id in ids if user_id in known and user_id in before}
    for user_id in ids:
        if user_id not in known or user_id in names:
            continue
        taken = {name.lower() for name in names.values()}
        name, n = known[user_id], 2
        while name.lower() in taken:
            name, n = f"{known[user_id]} {n}", n + 1
        names[user_id] = name
    return names


async def still_here(hass: HomeAssistant, ids: Iterable[str]) -> bool:
    return bool({user.id for user in await _people(hass)}.intersection(ids))


async def show_page_to(hass: HomeAssistant, user_id: str) -> None:
    """Everybody else would have to ask for it. A parent finds it below their dashboards, unless they have moved it or hidden it."""
    store = await async_user_store(hass, user_id)
    sidebar = store.data.get("sidebar") or {}
    order, hidden = sidebar.get("panelOrder") or [], sidebar.get("hiddenPanels") or []
    if PANEL in order or PANEL in hidden:
        return
    if not order:
        # With no order of their own, whatever is in the list goes to the top. So the list starts with what is there now.
        core = "default_panel"
        first = (store.data.get("core") or {}).get(core) or ((await async_system_store(hass)).data.get("core") or {}).get(core) or "home"
        boards = sorted((panel.sidebar_title or "", path) for path, panel in hass.data.get(DATA_PANELS, {}).items() if panel.component_name == "lovelace")
        order = list(dict.fromkeys([first, *(path for _, path in boards)]))
    await store.async_set_item("sidebar", {**sidebar, "panelOrder": [*order, PANEL]})
