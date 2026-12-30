"""Leftajar's home server, inside Home Assistant.

The server is the same program that runs anywhere else, in server/. This starts it, stops it, leads requests to it, and shows what
it knows as devices, entities and media. The server stays the only one that keeps or deletes anything.
"""

import asyncio
import json
import logging
import os
import secrets as random
import shutil
import tempfile
from pathlib import Path
from typing import Any

from homeassistant.components import persistent_notification
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_HOMEASSISTANT_STOP, Platform
from homeassistant.core import Event, HomeAssistant
from homeassistant.exceptions import ConfigEntryError, ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .actions import add_actions
from .const import CONF_ADDRESS, CONF_FOLDER, DOMAIN, HERE
from .coordinator import LeftajarCoordinator, LeftajarEntry, Running
from .doors import open_doors, read_calls
from .folder import problem_with
from .inside import Inside
from .parents import watch_for_runs_by_hand
from .program import CannotStart, Program, find_node
from .secrets import store

_LOGGER = logging.getLogger(__name__)
PLATFORMS = [
    Platform.BINARY_SENSOR, Platform.BUTTON, Platform.EVENT, Platform.IMAGE, Platform.NUMBER, Platform.SENSOR, Platform.SWITCH, Platform.TIME,
]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    try:
        open_doors(hass, await hass.async_add_executor_job(read_calls))
    except (OSError, ValueError) as error:
        _LOGGER.error("%s", error)
        return False
    add_actions(hass)
    watch_for_runs_by_hand(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: LeftajarEntry) -> bool:
    folder = Path(entry.data[CONF_FOLDER])
    if problem := await hass.async_add_executor_job(problem_with, hass, str(folder)):
        raise ConfigEntryError(translation_domain=DOMAIN, translation_key=problem)
    kept = await store(hass).async_load()
    if not kept:
        raise ConfigEntryError(translation_domain=DOMAIN, translation_key="no_secrets")

    node, household = await hass.async_add_executor_job(_get_ready, folder, kept["household"])
    token = random.token_urlsafe(32)
    # In a folder that only our own user can open, so nobody else on this machine can hand it a picture or hear the answer.
    reading = any(isinstance(child, dict) and child.get("readPictures") is True for child in kept["household"]["children"])
    socket = household.parent / "reader" / "socket"
    reader = Program(node, "reader", {"LEFTAJAR_READER": str(socket)}, reads=[], writes=[socket.parent])
    family = Program(node, "family", {
        "LEFTAJAR_READER": str(socket) if reading else "",
        "LEFTAJAR_ORIGIN": entry.data[CONF_ADDRESS],
        "LEFTAJAR_DATA_DIR": str(folder / "data"),
        "LEFTAJAR_RELEASE_DIR": str(folder / "releases"),
        "LEFTAJAR_PARENT_DIR": str(HERE / "server" / "pages"),
        "LEFTAJAR_HOUSEHOLD": str(household),
        "LEFTAJAR_PICTURE_KEY": kept["key"],
        "LEFTAJAR_INSIDE_TOKEN": token,
    }, reads=[folder / "releases", household], writes=[folder / "data"])
    updates = Program(node, "updates", {
        "LEFTAJAR_UPDATE_ORIGIN": entry.data[CONF_ADDRESS],
        "LEFTAJAR_RELEASE_DIR": str(folder / "releases"),
    }, reads=[folder / "releases"], writes=[])
    programs = {"family": family, "updates": updates}

    async def stop(*_: Event) -> None:
        hass.data.pop(DOMAIN, None)
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
        await asyncio.gather(*(program.stop() for program in (*programs.values(), reader)))
        await hass.async_add_executor_job(_tidy, household)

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
    if reading:  # Apart, so that no fault in it keeps the server from starting. It has a second to itself, then starts.
        tasks.append(entry.async_create_background_task(hass, reader.keep_going(), "leftajar reader"))
    hass.data[DOMAIN] = programs
    entry.async_on_unload(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, stop))
    inside = Inside(hass, family, token)
    coordinator = LeftajarCoordinator(hass, entry, inside)
    entry.runtime_data = Running(inside, coordinator, stop, frozenset(parent["name"] for parent in kept["household"]["parents"]))
    try:
        await coordinator.async_config_entry_first_refresh()
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    except BaseException:
        await stop()
        raise
    entry.async_on_unload(entry.add_update_listener(_changed))
    return True


async def _changed(hass: HomeAssistant, entry: LeftajarEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: LeftajarEntry) -> bool:
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    await entry.runtime_data.stop()
    return True


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Deletes nothing: a picture may be locked away for the police. Says so, because nothing deletes the old ones from now on."""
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
    (place / "reader").mkdir(mode=0o700)
    path = place / "household.json"
    with open(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w", encoding="utf-8") as file:
        json.dump(household, file)
    return find_node(), path


def _tidy(household: Path) -> None:
    shutil.rmtree(household.parent, ignore_errors=True)
