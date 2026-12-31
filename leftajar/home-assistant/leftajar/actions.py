"""The three things that need a number or a time, for dashboards and automations."""

import uuid
from datetime import timedelta
from typing import Any

import probatio

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv, device_registry as dr
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .coordinator import LeftajarEntry
from .parents import parent_acting

CHILD = {probatio.Required("device_id"): cv.string}
FIELDS: dict[str, dict[Any, Any]] = {
    "give_time": {probatio.Required("minutes"): probatio.All(probatio.Coerce(int), probatio.Range(min=1, max=240))},
    "stop_fun": {
        probatio.Optional("in_minutes", default=0): probatio.All(probatio.Coerce(int), probatio.Range(min=0, max=60)),
        probatio.Optional("for_minutes"): probatio.All(probatio.Coerce(int), probatio.Range(min=1, max=1440)),
    },
    "fun_until": {probatio.Required("time"): cv.time},
}


def _press(call: ServiceCall) -> dict[str, Any]:
    if call.service == "give_time":
        return {"kind": "give", "minutes": call.data["minutes"]}
    if call.service == "stop_fun":
        return {"kind": "stop-fun", "inMinutes": call.data["in_minutes"], "forMinutes": call.data.get("for_minutes")}
    # Tonight, or just after midnight. The server says no to anything after 04:00.
    now = dt_util.now()
    at = now.replace(hour=call.data["time"].hour, minute=call.data["time"].minute, second=0, microsecond=0)
    if at <= now:
        at = at + timedelta(days=1)
    return {"kind": "fun-until", "to": dt_util.as_utc(at).isoformat(timespec="milliseconds").replace("+00:00", "Z")}


@callback
def add_actions(hass: HomeAssistant) -> None:
    async def act(call: ServiceCall) -> None:
        entry: LeftajarEntry | None = next(iter(hass.config_entries.async_entries(DOMAIN)), None)
        if entry is None or entry.state is not ConfigEntryState.LOADED:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_running")
        who = await parent_acting(entry, call.context)
        running = entry.runtime_data
        device = dr.async_get(hass).async_get(call.data["device_id"])
        child_id = next((name for domain, name in device.identifiers if domain == DOMAIN and name in running.coordinator.data), None) if device else None
        if child_id is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_a_child")
        await running.inside.change("press", child_id, who, {"id": str(uuid.uuid4()), "press": _press(call)})
        await running.coordinator.async_request_refresh()

    for name, fields in FIELDS.items():
        hass.services.async_register(DOMAIN, name, act, schema=probatio.Schema({**CHILD, **fields}))
