"""Fun for the rest of today, and which calls are allowed."""

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import LeftajarCoordinator, LeftajarEntry
from .entity import ChildEntity, add_as_they_come


class FunStopped(ChildEntity, SwitchEntity):
    """On until 04:00, or until it is turned off. Homework and help stay open."""

    @property
    def available(self) -> bool:
        return super().available and self.child["fun"] is not None

    @property
    def is_on(self) -> bool:
        return self.child["fun"]["stopped"]

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._change("fun", {"stopped": True})

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._change("fun", {"stopped": False})


class CallsAllowed(ChildEntity, SwitchEntity):
    """From now. The hours for calls are on the parents' page."""

    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator: LeftajarCoordinator, child_id: str, service: str) -> None:
        super().__init__(coordinator, f"calls_{service}", child_id)
        self._service = service

    @property
    def is_on(self) -> bool:
        return self.child["calls"][self._service]

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._change("set", {"kind": "calls", "service": self._service, "value": True})

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._change("set", {"kind": "calls", "service": self._service, "value": False})


async def async_setup_entry(hass: HomeAssistant, entry: LeftajarEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    add_as_they_come(entry, async_add_entities, lambda coordinator, child_id: [
        FunStopped(coordinator, "fun_stopped", child_id), *(CallsAllowed(coordinator, child_id, service) for service in ("meet", "teams", "zoom", "other")),
    ])
