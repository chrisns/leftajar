"""What the entities show, asked for as soon as something changes. The server decides what may be in it: see summary() in server/src/inside.ts."""

import asyncio
import logging
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from datetime import timedelta
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr, issue_registry as ir
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import CONF_CHILD_ID, DOMAIN, NEWS, PANEL
from .inside import Inside

_LOGGER = logging.getLogger(__name__)
type Child = dict[str, Any]
type Laptop = dict[str, Any]


@dataclass
class Running:
    """Everything that belongs to the entry while it is loaded."""

    inside: Inside
    coordinator: "LeftajarCoordinator"
    stop: Callable[[], Awaitable[None]]


type LeftajarEntry = ConfigEntry[Running]


def subentry_of(entry: LeftajarEntry, child_id: str) -> str | None:
    """So that a child's devices are listed under that child, and go when the child does."""
    return next((subentry_id for subentry_id, subentry in entry.subentries.items() if subentry.data[CONF_CHILD_ID] == child_id), None)


class LeftajarCoordinator(DataUpdateCoordinator[dict[str, Child]]):
    """data: childId -> that child."""

    def __init__(self, hass: HomeAssistant, entry: LeftajarEntry, inside: Inside) -> None:
        # Each minute as well, for what changes only because time goes by, such as when fun opens.
        super().__init__(hass, _LOGGER, name=DOMAIN, config_entry=entry, update_interval=timedelta(minutes=1))
        self.inside = inside
        self._number = 0

    async def listen(self) -> None:
        """Until it is cancelled."""
        while True:
            try:
                number = await self.inside.wait(self._number)
            except HomeAssistantError:
                await asyncio.sleep(5)
                continue
            if number != self._number:
                self._number = number
                async_dispatcher_send(self.hass, NEWS)
                await self.async_refresh()
                # A laptop that has been away sends hours at once.
                await asyncio.sleep(1)

    async def _async_update_data(self) -> dict[str, Child]:
        try:
            now = await self.inside.now()
        except HomeAssistantError as error:
            raise UpdateFailed(translation_domain=DOMAIN, translation_key="not_running") from error
        children = now["children"]
        self._match_devices(children)
        if now["homeNearlyFull"]:
            ir.async_create_issue(self.hass, DOMAIN, "nearly_full", is_fixable=False, severity=ir.IssueSeverity.WARNING, translation_key="nearly_full")
        else:
            ir.async_delete_issue(self.hass, DOMAIN, "nearly_full")
        return {child["childId"]: child for child in children}

    def _match_devices(self, children: list[Child]) -> None:
        """A laptop that was cut off, or a child taken out of the household, goes from Home Assistant too."""
        registry = dr.async_get(self.hass)
        entry_id = self.config_entry.entry_id
        here = set()
        for child in children:
            here.add(child["childId"])
            under = subentry_of(self.config_entry, child["childId"])
            owner = registry.async_get_or_create(config_entry_id=entry_id, config_subentry_id=under, identifiers={(DOMAIN, child["childId"])}, name=child["name"],
                manufacturer="Leftajar", model="Child", configuration_url=f"homeassistant://{PANEL}/now")
            for laptop in child["laptops"]:
                here.add(laptop["deviceId"])
                registry.async_get_or_create(config_entry_id=entry_id, config_subentry_id=under, identifiers={(DOMAIN, laptop["deviceId"])}, name=f"{child['name']} {laptop['name']}",
                    manufacturer="Leftajar", model="Chromebook", sw_version=laptop["version"], via_device_id=owner.id, configuration_url=f"homeassistant://{PANEL}/laptops")
        for device in dr.async_entries_for_config_entry(registry, entry_id):
            if not any(domain == DOMAIN and name in here for domain, name in device.identifiers):
                registry.async_remove_device(device.id)
