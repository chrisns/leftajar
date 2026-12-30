"""Yes or no."""

from datetime import timedelta

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from .coordinator import LeftajarEntry
from .entity import ChildEntity, LaptopEntity, add_as_they_come

# A laptop calls home once a minute.
QUIET = timedelta(minutes=4)


class ToLookAt(ChildEntity, BinarySensorEntity):
    """There is something on the parents' page. It does not say what, because every login can see this."""

    @property
    def is_on(self) -> bool:
        return self.child["waiting"] > 0


class Heard(LaptopEntity, BinarySensorEntity):
    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY

    @property
    def is_on(self) -> bool | None:
        heard = dt_util.parse_datetime(self.laptop["lastHeardAt"] or "") if self.laptop else None
        return heard is not None and dt_util.utcnow() - heard < QUIET


class PicturesFailing(LaptopEntity, BinarySensorEntity):
    _attr_device_class = BinarySensorDeviceClass.PROBLEM

    @property
    def is_on(self) -> bool | None:
        return self.laptop["picturesFailing"] if self.laptop else None


async def async_setup_entry(hass: HomeAssistant, entry: LeftajarEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    add_as_they_come(entry, async_add_entities,
        lambda coordinator, child_id: [ToLookAt(coordinator, "to_look_at", child_id)],
        lambda coordinator, child_id, device_id: [
            Heard(coordinator, "heard", child_id, device_id), PicturesFailing(coordinator, "pictures_failing", child_id, device_id),
        ])
