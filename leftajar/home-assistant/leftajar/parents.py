"""Who is asking? Home Assistant cannot keep one login from an entity that another may see, so everything that matters asks here."""

import asyncio
from collections import deque

from aiohttp import web

from homeassistant.components import websocket_api
from homeassistant.components.http import KEY_HASS_USER
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.const import ATTR_DOMAIN, ATTR_SERVICE, EVENT_CALL_SERVICE
from homeassistant.core import Context, Event, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.http import current_request

from .const import CONF_LOGINS, DOMAIN

# What the child sees beside something that an automation did.
NOBODY = "Home Assistant"

EVENT_AUTOMATION_TRIGGERED = "automation_triggered"
# Automations that somebody who is no parent ran by hand, and what those set off in turn, by context. The newest ones only.
_by_hand: deque[str] = deque(maxlen=10_000)


def parent_for(entry: ConfigEntry, user_id: str | None) -> str | None:
    """An administrator is not a parent until somebody says which one."""
    name = entry.options.get(CONF_LOGINS, {}).get(user_id) if user_id else None
    # Somebody taken out of the household is no longer a parent here either.
    return name if name in entry.runtime_data.parents else None


@callback
def watch_for_runs_by_hand(hass: HomeAssistant) -> None:
    """Any login may run any automation by hand, with its trigger and its conditions left out, and the run itself no longer says whose it was."""

    @callback
    def look(event: Event) -> None:
        if (event.data[ATTR_DOMAIN], event.data[ATTR_SERVICE]) != ("automation", "trigger"):
            return
        if (user := event.context.user_id) is None:
            return
        entry = next(iter(hass.config_entries.async_entries(DOMAIN)), None)
        if entry is None or entry.state is not ConfigEntryState.LOADED or parent_for(entry, user) is None:
            _by_hand.append(event.context.id)

    @callback
    def follow(event: Event) -> None:
        """What it sets off, by a call, an event or a helper it changed, names it as the one before."""
        if event.context.parent_id in _by_hand:
            _by_hand.append(event.context.id)

    hass.bus.async_listen(EVENT_CALL_SERVICE, look)
    hass.bus.async_listen(EVENT_AUTOMATION_TRIGGERED, follow)


async def parent_acting(entry: ConfigEntry, context: Context | None) -> str:
    """For a button, switch or action. No login means an automation, which only an administrator can write. It must have started by itself."""
    # One automation can set off the next, and that one press this, before Home Assistant has told anybody that they ran.
    await asyncio.sleep(0)
    if context is None or (context.user_id is None and context.id not in _by_hand):
        return NOBODY
    if name := parent_for(entry, context.user_id):
        return name
    raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_a_parent")


def parent_looking(entry: ConfigEntry) -> str | None:
    """For pictures. Nobody at all is not let in here: only somebody signed in, and at this moment."""
    if connection := websocket_api.current_connection.get():
        return parent_for(entry, connection.user.id)
    if request := current_request.get():
        return parent_of(entry, request)
    return None


def parent_of(entry: ConfigEntry, request: web.Request) -> str | None:
    user = request.get(KEY_HASS_USER)
    return parent_for(entry, user.id) if user else None
