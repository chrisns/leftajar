"""The newest picture as an entity. Every login can see it, a child's too: Home Assistant gives them all the key to every image entity.

So it is off until a parent turns it on, and it is only ever the newest one, never a locked one. All are in media_source.py, for parents only.
"""

from datetime import datetime

from homeassistant.components.image import ImageEntity
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.http import current_request
from homeassistant.util import dt as dt_util

from .coordinator import LeftajarCoordinator, LeftajarEntry
from .entity import LaptopEntity, add_as_they_come
from .parents import NOBODY


class NewestPicture(LaptopEntity, ImageEntity):
    _attr_entity_registry_enabled_default = False

    def __init__(self, hass: HomeAssistant, coordinator: LeftajarCoordinator, child_id: str, device_id: str) -> None:
        LaptopEntity.__init__(self, coordinator, "newest_picture", child_id, device_id)
        ImageEntity.__init__(self, hass)
        self._picture_id: str | None = None
        self._notice()

    def _notice(self) -> None:
        newest = self.laptop["newestPicture"] if self.laptop else None
        self._attr_image_last_updated: datetime | None = dt_util.parse_datetime(newest["at"]) if newest else None
        self._picture_id = newest["id"] if newest else None

    @callback
    def _handle_coordinator_update(self) -> None:
        self._notice()
        super()._handle_coordinator_update()

    async def async_image(self) -> bytes | None:
        """Asked for each time and never held here, so one that is deleted or locked away is gone at once."""
        # Only to be looked at. Any login may ask for image.snapshot, and what that saves is never deleted, goes in the
        # backup, and in /config/www opens for anybody with no login at all.
        request = current_request.get()
        if self._picture_id is None or request is None or not request.path.startswith("/api/image_proxy"):
            return None
        try:
            return (await self.coordinator.inside.picture(self._picture_id, "full", NOBODY))[0]
        except HomeAssistantError:
            return None


async def async_setup_entry(hass: HomeAssistant, entry: LeftajarEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    add_as_they_come(entry, async_add_entities, for_laptop=lambda coordinator, child_id, device_id: [NewestPicture(hass, coordinator, child_id, device_id)])
