"""For a report of a fault. No name, no address and nothing about what a child did."""

from typing import Any

from homeassistant.core import HomeAssistant

from .const import CHILD, CONF_COPY_MESSAGES, CONF_HELP_LINE, CONF_HOLIDAYS, CONF_KEPT_DAYS, CONF_PARENTS, CONF_TELL_UPSET, CONF_UPDATES
from .coordinator import LeftajarEntry


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: LeftajarEntry) -> dict[str, Any]:
    options, coordinator = entry.options, entry.runtime_data.coordinator
    return {
        "parents": len(options[CONF_PARENTS]),
        "kept_days": options[CONF_KEPT_DAYS],
        "help_line": options[CONF_HELP_LINE] if options[CONF_HELP_LINE] in ("childline", "none") else "their own",
        "tell_upset": options[CONF_TELL_UPSET],
        "children": [{"updates": child.data[CONF_UPDATES], "copy_messages": child.data[CONF_COPY_MESSAGES], "calendars": len(child.data.get(CONF_HOLIDAYS, []))} for child in entry.subentries.values() if child.subentry_type == CHILD],
        "heard_from_server": coordinator.last_update_success,
        "laptops": [
            {key: laptop[key] for key in ("version", "lastHeardAt", "picturesWaiting", "picturesFailing", "canObey")}
            for child in (coordinator.data or {}).values() for laptop in child["laptops"]
        ],
    }
