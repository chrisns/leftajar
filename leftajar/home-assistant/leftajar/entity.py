"""What every entity here shares."""

from collections.abc import Callable, Iterable
from typing import Any

from homeassistant.components.homeassistant.exposed_entities import KNOWN_ASSISTANTS, async_expose_entity, async_get_entity_settings
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import Child, Laptop, LeftajarCoordinator, LeftajarEntry, subentry_of
from .parents import parent_acting


class LeftajarEntity(CoordinatorEntity[LeftajarCoordinator]):
    """Its name is its key in translations/en.json."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: LeftajarCoordinator, key: str, owner: str) -> None:
        super().__init__(coordinator)
        self._attr_translation_key = key
        self._attr_unique_id = f"{owner}_{key}"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, owner)})

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        # Home Assistant tells voice assistants of every new switch, and those may be somebody else's computers. Not of these, until a parent says.
        settings = async_get_entity_settings(self.hass, self.entity_id)
        for assistant in KNOWN_ASSISTANTS:
            if "should_expose" not in settings.get(assistant, {}):
                async_expose_entity(self.hass, assistant, self.entity_id, False)


class ChildEntity(LeftajarEntity):
    def __init__(self, coordinator: LeftajarCoordinator, key: str, child_id: str) -> None:
        super().__init__(coordinator, key, child_id)
        self.child_id = child_id

    @property
    def child(self) -> Child:
        return self.coordinator.data[self.child_id]

    @property
    def available(self) -> bool:
        return super().available and self.child_id in self.coordinator.data

    async def _change(self, what: str, body: dict[str, Any]) -> None:
        """Only a login that belongs to a parent, or an automation. Home Assistant itself would let any login press."""
        who = await parent_acting(self.coordinator.config_entry, self._context)
        await self.coordinator.inside.change(what, self.child_id, who, body)
        await self.coordinator.async_request_refresh()


class LaptopEntity(LeftajarEntity):
    def __init__(self, coordinator: LeftajarCoordinator, key: str, child_id: str, device_id: str) -> None:
        super().__init__(coordinator, key, device_id)
        self.child_id, self.device_id = child_id, device_id

    @property
    def laptop(self) -> Laptop | None:
        child = self.coordinator.data.get(self.child_id)
        return next((laptop for laptop in child["laptops"] if laptop["deviceId"] == self.device_id), None) if child else None

    @property
    def available(self) -> bool:
        return super().available and self.laptop is not None


@callback
def add_as_they_come(
    entry: LeftajarEntry, add: AddConfigEntryEntitiesCallback,
    for_child: Callable[[LeftajarCoordinator, str], Iterable[Entity]] = lambda *_: (),
    for_laptop: Callable[[LeftajarCoordinator, str, str], Iterable[Entity]] = lambda *_: (),
) -> None:
    """Now, and whenever another laptop joins."""
    coordinator = entry.runtime_data.coordinator
    known: set[tuple[str, ...]] = set()

    @callback
    def look() -> None:
        there = {(child_id,) for child_id in coordinator.data}
        there |= {(child_id, laptop["deviceId"]) for child_id, child in coordinator.data.items() for laptop in child["laptops"]}
        new = there - known
        # One that goes and comes back is made again, because its entities went with its device.
        known.clear()
        known.update(there)
        for who in sorted(new):
            add(for_child(coordinator, *who) if len(who) == 1 else for_laptop(coordinator, *who), config_subentry_id=subentry_of(entry, who[0]))

    look()
    entry.async_on_unload(coordinator.async_add_listener(look))
