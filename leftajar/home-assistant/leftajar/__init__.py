"""Leftajar's home server, inside Home Assistant.

The server is the same program that runs anywhere else, in server/. This starts it, stops it, leads requests to it, and shows what
it knows as devices, entities and media. The server stays the only one that keeps or deletes anything.
"""

import asyncio
import json
import logging
import os
import secrets as random
import tempfile
from collections.abc import Mapping
from pathlib import Path
from typing import Any

from homeassistant.auth import EVENT_USER_REMOVED, EVENT_USER_UPDATED
from homeassistant.components import persistent_notification
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_CORE_CONFIG_UPDATE, EVENT_HOMEASSISTANT_STOP, Platform
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.exceptions import ConfigEntryError, ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv, issue_registry as ir
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.typing import ConfigType
from homeassistant.util.hass_dict import HassKey

from .actions import add_actions
from .const import CHILD, CONF_ADDRESS, CONF_CHILD_ID, CONF_COPY_MESSAGES, CONF_FOLDER, CONF_HELP_LINE, CONF_KEPT_DAYS, CONF_NAME, CONF_PARENTS, CONF_UPDATES, DOMAIN, NEWS
from .coordinator import LeftajarCoordinator, LeftajarEntry, Running
from .doors import open_doors
from .folder import problem_with
from .holidays import Holidays
from .inside import Inside
from .keeping import keep, kept
from .logins import show_page_to, still_here
from .page import Made, add_to_list, open_page, read_made, take_from_list
from .parents import watch_for_runs_by_hand
from .program import CannotStart, Program, find_node

_LOGGER = logging.getLogger(__name__)
PLATFORMS = [
    Platform.BINARY_SENSOR, Platform.BUTTON, Platform.EVENT, Platform.IMAGE, Platform.NUMBER, Platform.SENSOR, Platform.SWITCH, Platform.TIME,
]
MADE: HassKey[Made] = HassKey(f"{DOMAIN}_made")
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    try:
        made = await hass.async_add_executor_job(read_made)
        open_doors(hass, made.laptops)
        await open_page(hass, made)
    except (OSError, ValueError) as error:
        _LOGGER.error("%s", error)
        return False
    hass.data[MADE] = made
    add_actions(hass)
    watch_for_runs_by_hand(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: LeftajarEntry) -> bool:
    # First, so that a parent who opens it while this cannot start is told so.
    add_to_list(hass, hass.data[MADE])
    for user_id in entry.options[CONF_PARENTS]:
        await show_page_to(hass, user_id)

    folder = Path(entry.data[CONF_FOLDER])
    if problem := await hass.async_add_executor_job(problem_with, hass, str(folder)):
        raise ConfigEntryError(translation_domain=DOMAIN, translation_key=problem)
    if not (before := await kept(hass)):
        raise ConfigEntryError(translation_domain=DOMAIN, translation_key="no_key")
    children = [dict(subentry.data) for subentry in entry.subentries.values() if subentry.subentry_type == CHILD]
    await keep(hass, before, children, dict(entry.options))

    zone = hass.config.time_zone
    node, household = await hass.async_add_executor_job(_get_ready, folder, _household(zone, entry.options, children))
    token = random.token_urlsafe(32)
    family = Program(node, "family", {
        "LEFTAJAR_ORIGIN": entry.data[CONF_ADDRESS],
        "LEFTAJAR_DATA_DIR": str(folder / "data"),
        "LEFTAJAR_RELEASE_DIR": str(folder / "releases"),
        "LEFTAJAR_HOUSEHOLD": str(household),
        "LEFTAJAR_PICTURE_KEY": before["key"],
        "LEFTAJAR_INSIDE_TOKEN": token,
    }, reads=[folder / "releases", household], writes=[folder / "data"])
    updates = Program(node, "updates", {
        "LEFTAJAR_UPDATE_ORIGIN": entry.data[CONF_ADDRESS],
        "LEFTAJAR_RELEASE_DIR": str(folder / "releases"),
    }, reads=[folder / "releases"], writes=[])
    programs = {"family": family, "updates": updates}

    async def stop(*_: Event) -> None:
        hass.data.pop(DOMAIN, None)
        async_dispatcher_send(hass, NEWS)
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
        await inside.close()
        await asyncio.gather(*(program.stop() for program in programs.values()))
        await hass.async_add_executor_job(_tidy, household)

    inside = Inside(family, token)
    tasks: list[asyncio.Task[None]] = []
    try:
        for program in programs.values():
            await program.start()
    except (CannotStart, OSError) as error:
        await stop()
        raise ConfigEntryNotReady(str(error)) from error
    except asyncio.CancelledError:
        await stop()
        raise
    tasks += [entry.async_create_background_task(hass, program.keep_going(), f"leftajar {name}") for name, program in programs.items()]
    hass.data[DOMAIN] = programs
    entry.async_on_unload(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, stop))
    coordinator = LeftajarCoordinator(hass, entry, inside)
    entry.runtime_data = Running(inside, coordinator, stop)
    try:
        await coordinator.async_config_entry_first_refresh()
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    except BaseException:
        await stop()
        raise
    tasks.append(entry.async_create_background_task(hass, coordinator.listen(), "leftajar news"))
    Holidays(hass, entry).follow()
    entry.async_on_unload(entry.add_update_listener(_changed))

    @callback
    def moved(_: Event) -> None:
        if hass.config.time_zone != zone:
            hass.config_entries.async_schedule_reload(entry.entry_id)

    async def look_for_parents(_: Event | None = None) -> None:
        if await still_here(hass, entry.options[CONF_PARENTS]):
            ir.async_delete_issue(hass, DOMAIN, "no_parents")
        else:
            ir.async_create_issue(hass, DOMAIN, "no_parents", is_fixable=False, severity=ir.IssueSeverity.ERROR, translation_key="no_parents")

    entry.async_on_unload(hass.bus.async_listen(EVENT_CORE_CONFIG_UPDATE, moved))
    for event in (EVENT_USER_REMOVED, EVENT_USER_UPDATED):
        entry.async_on_unload(hass.bus.async_listen(event, look_for_parents))
    await look_for_parents()
    # A page that was open while this was away.
    async_dispatcher_send(hass, NEWS)
    return True


async def _changed(hass: HomeAssistant, entry: LeftajarEntry) -> None:
    """Its options, its address, or a child."""
    await hass.config_entries.async_reload(entry.entry_id)


def _household(zone: str, options: Mapping[str, Any], children: list[dict[str, Any]]) -> dict[str, Any]:
    """Household in server/src/household.ts."""
    return {
        "timeZone": zone,
        "keptDays": options[CONF_KEPT_DAYS],
        "helpLine": options[CONF_HELP_LINE],
        "parents": [{"name": name} for name in options[CONF_PARENTS].values()],
        "children": [{
            "childId": child[CONF_CHILD_ID], "name": child[CONF_NAME], "updates": child[CONF_UPDATES], "copyMessages": child[CONF_COPY_MESSAGES],
        } for child in children],
    }


async def async_unload_entry(hass: HomeAssistant, entry: LeftajarEntry) -> bool:
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    await entry.runtime_data.stop()
    if entry.disabled_by:
        take_from_list(hass)
    return True


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Deletes nothing: a picture may be locked away for the police. Says so, because nothing deletes the old ones from now on."""
    take_from_list(hass)
    for issue in ("nearly_full", "no_parents"):
        ir.async_delete_issue(hass, DOMAIN, issue)
    persistent_notification.async_create(
        hass,
        f"The pictures are still in `{entry.data[CONF_FOLDER]}`, and nothing deletes the old ones while Leftajar is off. "
        "Add it again to carry on, or delete that folder yourself. The key is still in Home Assistant's `.storage/leftajar`.",
        "Leftajar was removed", f"{DOMAIN}_removed",
    )


def _get_ready(folder: Path, household: dict[str, Any]) -> tuple[str, Path]:
    for name in ("data", "releases"):
        (folder / name).mkdir(mode=0o700, exist_ok=True)
    # The server reads it from a file. Only its owner can read this one, and it goes when the server stops.
    place = Path(tempfile.mkdtemp(prefix="leftajar-"))
    path = place / "household.json"
    with open(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w", encoding="utf-8") as file:
        json.dump(household, file)
    return find_node(), path


def _tidy(household: Path) -> None:
    household.unlink(missing_ok=True)
    household.parent.rmdir()
