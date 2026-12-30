"""How many minutes, from tomorrow."""

from typing import Any

from homeassistant.components.number import NumberDeviceClass, NumberEntity, NumberMode
from homeassistant.const import EntityCategory, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import LeftajarCoordinator, LeftajarEntry
from .entity import ChildEntity, add_as_they_come


class Limit(ChildEntity):
    """A change here starts tomorrow, as on the parents' page. It shows the newest, so from the moment it is saved it shows tomorrow's."""

    _attr_entity_category = EntityCategory.CONFIG

    @property
    def available(self) -> bool:
        return super().available and self.child["limits"] is not None

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        return {"in_force_from": self.child["limits"]["startsOn"]} if self.available else None


class Minutes(Limit, NumberEntity):
    _attr_device_class = NumberDeviceClass.DURATION
    _attr_native_unit_of_measurement = UnitOfTime.MINUTES
    _attr_mode = NumberMode.BOX
    _attr_native_min_value = 0
    _attr_native_max_value = 240  # mostFunMinutes in the contract
    _attr_native_step = 5

    def __init__(self, coordinator: LeftajarCoordinator, child_id: str, key: str, day: str | None) -> None:
        super().__init__(coordinator, key, child_id)
        self._day = day

    @property
    def native_value(self) -> int:
        limits = self.child["limits"]
        return limits["funMinutes"][self._day] if self._day else limits["freeMinutes"]

    async def async_set_native_value(self, value: float) -> None:
        body = {"kind": "funMinutes", "day": self._day} if self._day else {"kind": "freeMinutes"}
        await self._change("set", {**body, "value": int(value)})


async def async_setup_entry(hass: HomeAssistant, entry: LeftajarEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    add_as_they_come(entry, async_add_entities, lambda coordinator, child_id: [
        *(Minutes(coordinator, child_id, f"fun_minutes_{day}", day) for day in ("school", "weekend", "holiday")), Minutes(coordinator, child_id, "free_minutes", None),
    ])
