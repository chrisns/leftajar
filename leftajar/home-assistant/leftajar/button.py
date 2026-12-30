"""More fun time, today."""

import uuid

from homeassistant.components.button import ButtonEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import LeftajarCoordinator, LeftajarEntry
from .entity import ChildEntity, add_as_they_come


class GiveTime(ChildEntity, ButtonEntity):
    def __init__(self, coordinator: LeftajarCoordinator, child_id: str, minutes: int) -> None:
        super().__init__(coordinator, f"give_{minutes}", child_id)
        self._minutes = minutes

    @property
    def available(self) -> bool:
        return super().available and self.child["fun"] is not None

    async def async_press(self) -> None:
        await self._change("press", {"id": str(uuid.uuid4()), "press": {"kind": "give", "minutes": self._minutes}})


async def async_setup_entry(hass: HomeAssistant, entry: LeftajarEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    add_as_they_come(entry, async_add_entities, lambda coordinator, child_id: [GiveTime(coordinator, child_id, minutes) for minutes in (15, 30)])
