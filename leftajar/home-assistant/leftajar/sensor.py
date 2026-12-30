"""Time left, and whether each laptop is being heard."""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorEntityDescription
from homeassistant.const import EntityCategory, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from .coordinator import Child, Laptop, LeftajarCoordinator, LeftajarEntry
from .entity import ChildEntity, LaptopEntity, add_as_they_come

STATES = {"not-yet": "not_yet", "open": "open", "used-up": "used_up", "shut": "shut", "stopped": "stopped"}


@dataclass(frozen=True, kw_only=True)
class Reading(SensorEntityDescription):
    value: Callable[[dict[str, Any]], Any]


def _minutes(key: str, field: str) -> Reading:
    return Reading(key=key, device_class=SensorDeviceClass.DURATION, native_unit_of_measurement=UnitOfTime.MINUTES,
        value=lambda child: child["fun"] and child["fun"][field] // 60)


def _moment(key: str, field: str) -> Reading:
    return Reading(key=key, device_class=SensorDeviceClass.TIMESTAMP, value=lambda child: _when(child["fun"] and child["fun"][field]))


def _when(text: str | None) -> datetime | None:
    return dt_util.parse_datetime(text) if text else None


CHILD: tuple[Reading, ...] = (
    # Whether fun would open now. Never what the child is doing: nobody is told that before the child could be.
    Reading(key="fun", device_class=SensorDeviceClass.ENUM, options=list(STATES.values()), value=lambda child: child["fun"] and STATES[child["fun"]["now"]]),
    _minutes("fun_left", "leftSeconds"),
    _minutes("fun_used", "usedSeconds"),
    _minutes("free_left", "freeLeftSeconds"),
    _moment("fun_opens", "opens"),
    _moment("fun_shuts", "shuts"),
    Reading(key="questions", value=lambda child: child["asks"]),
)
LAPTOP: tuple[Reading, ...] = (
    Reading(key="last_heard", device_class=SensorDeviceClass.TIMESTAMP, value=lambda laptop: _when(laptop["lastHeardAt"])),
    Reading(key="pictures_waiting", entity_category=EntityCategory.DIAGNOSTIC, value=lambda laptop: laptop["picturesWaiting"]),
)


class ChildSensor(ChildEntity, SensorEntity):
    entity_description: Reading

    def __init__(self, coordinator: LeftajarCoordinator, child_id: str, description: Reading) -> None:
        super().__init__(coordinator, description.key, child_id)
        self.entity_description = description

    @property
    def native_value(self) -> Any:
        child: Child = self.child
        return self.entity_description.value(child)


class LaptopSensor(LaptopEntity, SensorEntity):
    entity_description: Reading

    def __init__(self, coordinator: LeftajarCoordinator, child_id: str, device_id: str, description: Reading) -> None:
        super().__init__(coordinator, description.key, child_id, device_id)
        self.entity_description = description

    @property
    def native_value(self) -> Any:
        laptop: Laptop | None = self.laptop
        return self.entity_description.value(laptop) if laptop else None


async def async_setup_entry(hass: HomeAssistant, entry: LeftajarEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    add_as_they_come(entry, async_add_entities,
        lambda coordinator, child_id: [ChildSensor(coordinator, child_id, d) for d in CHILD],
        lambda coordinator, child_id, device_id: [LaptopSensor(coordinator, child_id, device_id, d) for d in LAPTOP])
