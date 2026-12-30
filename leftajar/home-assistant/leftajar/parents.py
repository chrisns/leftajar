"""Who is asking? Home Assistant cannot keep one login from an entity that another may see, so everything that matters asks here."""

from aiohttp import web

from homeassistant.components import websocket_api
from homeassistant.components.http import KEY_HASS_USER
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import Context
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.http import current_request

from .const import CONF_LOGINS, DOMAIN

# What the child sees beside something that an automation did.
NOBODY = "Home Assistant"


def parent_for(entry: ConfigEntry, user_id: str | None) -> str | None:
    """An administrator is not a parent until somebody says which one."""
    name = entry.options.get(CONF_LOGINS, {}).get(user_id) if user_id else None
    # Somebody taken out of the household is no longer a parent here either.
    return name if name in entry.runtime_data.parents else None


def parent_acting(entry: ConfigEntry, context: Context | None) -> str:
    """For a button, switch or action. No login means an automation, which only an administrator can write."""
    if context is None or context.user_id is None:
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
