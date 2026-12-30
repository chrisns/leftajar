"""What the entities show, asked for every few seconds. The server decides what may be in it: see summary() in server/src/inside.ts."""

import logging
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from datetime import timedelta
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import CONF_ADDRESS, DOMAIN, PAGE_PATH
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
    parents: frozenset[str]


type LeftajarEntry = ConfigEntry[Running]


class LeftajarCoordinator(DataUpdateCoordinator[dict[str, Child]]):
    """data: childId -> that child."""

    def __init__(self, hass: HomeAssistant, entry: LeftajarEntry, inside: Inside) -> None:
        super().__init__(hass, _LOGGER, name=DOMAIN, config_entry=entry, update_interval=timedelta(seconds=15))
        self.inside = inside

    async def _async_update_data(self) -> dict[str, Child]:
        try:
            children = (await self.inside.now())["children"]
        except HomeAssistantError as error:
            raise UpdateFailed(translation_domain=DOMAIN, translation_key="not_running") from error
        self._match_devices(children)
        return {child["childId"]: child for child in children}

    def _match_devices(self, children: list[Child]) -> None:
        """A laptop that was cut off, or a child taken out of the household, goes from Home Assistant too."""
        registry = dr.async_get(self.hass)
        entry_id = self.config_entry.entry_id
        page = self.config_entry.data[CONF_ADDRESS] + PAGE_PATH
        here = set()
        for child in children:
            here.add(child["childId"])
            owner = registry.async_get_or_create(config_entry_id=entry_id, identifiers={(DOMAIN, child["childId"])}, name=child["name"],
                manufacturer="Leftajar", model="Child", configuration_url=page)
            for laptop in child["laptops"]:
                here.add(laptop["deviceId"])
                registry.async_get_or_create(config_entry_id=entry_id, identifiers={(DOMAIN, laptop["deviceId"])}, name=f"{child['name']} {laptop['name']}",
                    manufacturer="Leftajar", model="Chromebook", sw_version=laptop["version"], via_device_id=owner.id, configuration_url=page)
        for device in dr.async_entries_for_config_entry(registry, entry_id):
            if not any(domain == DOMAIN and name in here for domain, name in device.identifiers):
                registry.async_update_device(device.id, remove_config_entry_id=entry_id)
