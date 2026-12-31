"""The parents' page, in the list down the side of Home Assistant, and the two websocket commands that it uses.

Whoever is signed in to Home Assistant may open it, and gets nothing from it unless their login is a parent's: each command asks for
itself. The name that goes with what they do comes from that login too, and never from the page.
"""

import json
from dataclasses import dataclass
from typing import Any

import probatio

from homeassistant.components import websocket_api
from homeassistant.components.frontend import async_panel_exists, async_register_built_in_panel, async_remove_panel
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, HERE, NEWS, PANEL
from .coordinator import LeftajarEntry
from .inside import Refused
from .parents import parent_for

FILES = "/leftajar_page"


@dataclass
class Made:
    """Written by scripts/build.ts from the contract, so the two cannot differ."""

    page: str
    # Each call, and the most bytes it may send.
    laptops: dict[str, int]
    parents: list[str]


def read_made() -> Made:
    return Made(**json.loads((HERE / "made.json").read_text(encoding="utf-8")))


def _entry_for(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> tuple[LeftajarEntry, str] | None:
    """The entry and the parent, or None once they have been told why not."""
    entry: LeftajarEntry | None = next(iter(hass.config_entries.async_entries(DOMAIN)), None)
    if entry is None or (parent := parent_for(entry, connection.user.id)) is None:
        connection.send_error(msg["id"], "not_a_parent", "This login is not a parent's")
        return None
    return entry, parent


async def open_page(hass: HomeAssistant, made: Made) -> None:
    """Once for each run of Home Assistant."""

    @websocket_api.websocket_command({
        probatio.Required("type"): f"{DOMAIN}/call", probatio.Required("name"): probatio.In(made.parents), probatio.Required("input"): dict,
    })
    @websocket_api.async_response
    async def call(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
        if (found := _entry_for(hass, connection, msg)) is None:
            return
        entry, parent = found
        try:
            if entry.state is not ConfigEntryState.LOADED:
                raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_running")
            connection.send_result(msg["id"], await entry.runtime_data.inside.call(msg["name"], msg["input"], parent))
        except Refused as error:
            connection.send_error(msg["id"], error.code, str(error))
        except HomeAssistantError:
            connection.send_error(msg["id"], "not_running", "Leftajar is not running")

    @callback
    @websocket_api.websocket_command({probatio.Required("type"): f"{DOMAIN}/subscribe"})
    def subscribe(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
        """Says that something may have changed, and nothing of what."""
        if _entry_for(hass, connection, msg) is None:
            return

        @callback
        def tell() -> None:
            connection.send_event(msg["id"], {})

        connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, NEWS, tell)
        connection.send_result(msg["id"])

    websocket_api.async_register_command(hass, call)
    websocket_api.async_register_command(hass, subscribe)
    # Its name changes with what is in it. It holds nothing about anybody.
    await hass.http.async_register_static_paths([StaticPathConfig(f"{FILES}/{made.page}", str(HERE / "page" / made.page), True)])


@callback
def add_to_list(hass: HomeAssistant, made: Made) -> None:
    """Not shown until somebody asks for it, or is a parent: see show_page_to() in logins.py."""
    if async_panel_exists(hass, PANEL):
        return
    async_register_built_in_panel(hass, "custom", "Leftajar", "mdi:laptop-account", False, PANEL, {"_panel_custom": {
        "name": "leftajar-page", "embed_iframe": False, "trust_external": False, "handle_safe_area": True, "module_url": f"{FILES}/{made.page}",
    }})


@callback
def take_from_list(hass: HomeAssistant) -> None:
    async_remove_panel(hass, PANEL, warn_if_unknown=False)
