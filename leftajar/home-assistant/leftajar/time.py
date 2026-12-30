"""When fun opens and shuts, and when homework does, from tomorrow."""

from datetime import time

from homeassistant.components.time import TimeEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import LeftajarCoordinator, LeftajarEntry
from .entity import add_as_they_come
from .number import Limit

NIGHTS = {"before_school": "beforeSchool", "other": "other"}


class Clock(Limit, TimeEntity):
    """Nothing for a time that is not set: homework that never shuts. Setting it back to never is on the parents' page."""

    def __init__(self, coordinator: LeftajarCoordinator, child_id: str, key: str, kind: str, which: dict[str, str]) -> None:
        super().__init__(coordinator, key, child_id)
        self._kind, self._which = kind, which

    @property
    def native_value(self) -> time | None:
        text = self.child["limits"][self._kind][next(iter(self._which.values()))]
        return time.fromisoformat(text) if text else None

    async def async_set_value(self, value: time) -> None:
        await self._change("set", {"kind": self._kind, **self._which, "value": value.strftime("%H:%M")})


async def async_setup_entry(hass: HomeAssistant, entry: LeftajarEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    add_as_they_come(entry, async_add_entities, lambda coordinator, child_id: [
        *(Clock(coordinator, child_id, f"fun_opens_{day}", "funOpens", {"day": day}) for day in ("school", "weekend", "holiday")),
        *(Clock(coordinator, child_id, f"fun_shuts_{key}", "funCloses", {"night": night}) for key, night in NIGHTS.items()),
        *(Clock(coordinator, child_id, f"homework_shuts_{key}", "laptopCloses", {"night": night}) for key, night in NIGHTS.items()),
    ])
