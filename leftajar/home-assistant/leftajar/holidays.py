"""Which days have no school, from the calendars chosen for each child. Leftajar has no list of its own."""

import asyncio
import logging
from datetime import date, datetime, timedelta
from typing import Any

from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_interval
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from .const import CHILD, CONF_CHILD_ID, CONF_HOLIDAYS, DOMAIN
from .coordinator import LeftajarEntry
from .parents import NOBODY

_LOGGER = logging.getLogger(__name__)
# A calendar says at once when its next event is another one, and nothing at all of a change further ahead.
EVERY = timedelta(minutes=15)
AHEAD = timedelta(days=400)
ISSUE = "no_calendar"
type Day = dict[str, str]


def whole_days(event: dict[str, Any]) -> Day | None:
    """Both ends included, or None for something with a time. Some calendars write a whole day as midnight to midnight."""
    start, end = event["start"], event["end"]
    if len(start) > 10:
        first, after = datetime.fromisoformat(start), datetime.fromisoformat(end)
        if first.time() != after.time() or first.time() != datetime.min.time() or first.date() == after.date():
            return None
        start, end = first.date().isoformat(), after.date().isoformat()
    last = max(date.fromisoformat(start), date.fromisoformat(end) - timedelta(days=1))
    return {"name": event.get("summary") or "", "from": start, "to": last.isoformat()}


class Holidays:
    def __init__(self, hass: HomeAssistant, entry: LeftajarEntry) -> None:
        self._hass, self._entry, self._running = hass, entry, entry.runtime_data
        self._chosen: dict[str, list[str]] = {
            child.data[CONF_CHILD_ID]: child.data.get(CONF_HOLIDAYS, []) for child in entry.subentries.values() if child.subentry_type == CHILD
        }
        self._calendars = sorted({calendar for chosen in self._chosen.values() for calendar in chosen})
        # What each calendar said when it last could be read.
        self._read: dict[str, list[Day]] = {}
        self._sent: dict[str, tuple[date, list[Day]]] = {}
        self._failed: set[str] = set()
        self._one_at_a_time = asyncio.Lock()

    @callback
    def follow(self) -> None:
        """Until the entry is unloaded."""
        entry = self._entry

        async def look(_: Event | datetime | HomeAssistant) -> None:
            await self._look()

        @callback
        def tell() -> None:
            # The first limits may have been saved, or a new day begun.
            if self._to_tell():
                entry.async_create_background_task(self._hass, self._tell(), "leftajar holidays")

        # Not before: until then a calendar may only be late.
        entry.async_on_unload(async_at_started(self._hass, look))
        entry.async_on_unload(self._running.coordinator.async_add_listener(tell))
        if self._calendars:
            entry.async_on_unload(async_track_time_interval(self._hass, look, EVERY))
            entry.async_on_unload(async_track_state_change_event(self._hass, self._calendars, look))
        else:
            ir.async_delete_issue(self._hass, DOMAIN, ISSUE)

    async def _look(self) -> None:
        async with self._one_at_a_time:
            failed = set()
            for calendar in self._calendars:
                try:
                    self._read[calendar] = await self._days_in(calendar)
                except Exception as error:  # noqa: BLE001 - each kind of calendar fails in its own way, and none may stop the others.
                    _LOGGER.debug("%s cannot be read: %s", calendar, type(error).__name__)
                    failed.add(calendar)
            # Twice running, or every slip of the internet would be a repair to look at.
            if lasting := failed & self._failed:
                ir.async_create_issue(self._hass, DOMAIN, ISSUE, is_fixable=False, severity=ir.IssueSeverity.WARNING, translation_key=ISSUE,
                    translation_placeholders={"calendars": ", ".join(sorted(lasting))})
            elif not failed:
                ir.async_delete_issue(self._hass, DOMAIN, ISSUE)
            self._failed = failed
        await self._tell()

    async def _days_in(self, calendar: str) -> list[Day]:
        # From yesterday: the server's day turns at four in the morning.
        start = dt_util.start_of_local_day() - timedelta(days=1)
        answer = await self._hass.services.async_call("calendar", "get_events", {
            "entity_id": calendar, "start_date_time": start.isoformat(), "end_date_time": (start + AHEAD).isoformat(),
        }, blocking=True, return_response=True)
        return [day for event in answer[calendar]["events"] if (day := whole_days(event))]

    def _to_tell(self) -> dict[str, tuple[date, list[Day]]]:
        """Not for a child with a calendar that has not been read yet: the server still has what it said before."""
        today = dt_util.now().date()
        wanted = {
            child_id: (today, [day for calendar in chosen for day in self._read[calendar]])
            for child_id, chosen in self._chosen.items() if all(calendar in self._read for calendar in chosen)
        }
        limited = {child_id for child_id, child in (self._running.coordinator.data or {}).items() if child["limits"] is not None}
        return {child_id: days for child_id, days in wanted.items() if child_id in limited and self._sent.get(child_id) != days}

    async def _tell(self) -> None:
        async with self._one_at_a_time:
            for child_id, (today, days) in self._to_tell().items():
                try:
                    await self._running.inside.change("holidays", child_id, NOBODY, {"days": days})
                except HomeAssistantError as error:
                    # A parent saved at the same moment, or the server is starting again. The next minute tries once more.
                    _LOGGER.debug("The days off were not taken: %s", type(error).__name__)
                    continue
                self._sent[child_id] = (today, days)
