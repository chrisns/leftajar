"""A call was seen, and, only if a parent chose it, a child said that something upset them."""

from typing import Any

from homeassistant.components.event import EventEntity
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import CONF_TELL_UPSET
from .coordinator import LeftajarCoordinator, LeftajarEntry
from .entity import ChildEntity, add_as_they_come


class Call(ChildEntity, EventEntity):
    """Which service and when it began, and nothing else, as on the parents' page. History keeps only that there was one."""

    _attr_event_types = ["call"]
    _unrecorded_attributes = frozenset({"service", "began"})

    def __init__(self, coordinator: LeftajarCoordinator, child_id: str) -> None:
        super().__init__(coordinator, "call", child_id)
        self._last = self.child["lastCall"] and self.child["lastCall"]["id"]

    @callback
    def _handle_coordinator_update(self) -> None:
        call: dict[str, Any] | None = self.child["lastCall"] if self.available else None
        if call and call["id"] != self._last:
            self._last = call["id"]
            self._trigger_event("call", {"service": call["service"], "began": call["from"]})
        super()._handle_coordinator_update()


class Upset(ChildEntity, EventEntity):
    """That a child spoke up, never what they said. Off unless chosen, because every login here can see it, brothers and sisters too."""

    _attr_event_types = ["spoke_up"]

    def __init__(self, coordinator: LeftajarCoordinator, child_id: str) -> None:
        super().__init__(coordinator, "upset", child_id)
        self._known = self._ids()

    def _ids(self) -> set[str]:
        return {*self.child["tells"], *self.child["flags"]}

    @callback
    def _handle_coordinator_update(self) -> None:
        if self.available and (ids := self._ids()) - self._known:
            self._known |= ids
            self._trigger_event("spoke_up")
        super()._handle_coordinator_update()


async def async_setup_entry(hass: HomeAssistant, entry: LeftajarEntry, async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    told = entry.options.get(CONF_TELL_UPSET, False)
    add_as_they_come(entry, async_add_entities, lambda coordinator, child_id: [Call(coordinator, child_id), *([Upset(coordinator, child_id)] if told else [])])
