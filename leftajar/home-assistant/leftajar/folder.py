"""Where the pictures may be kept. Each refusal is a way that they would last too long, be lost or be seen."""

import os
from pathlib import Path

from homeassistant.core import HomeAssistant
from homeassistant.util.package import is_docker_env

# Home Assistant backs up the first of these, a Supervisor can back up all of them, and it shows media to every login.
BACKED_UP = ("/config", "/media", "/share", "/ssl", "/backup", "/addons", "/addon_configs", "/homeassistant")
# SQLite's locks do not hold on these, and two servers could then spoil the database.
NETWORK_DISKS = {"nfs", "nfs4", "cifs", "smb3", "smbfs", "9p"}


def problem_with(hass: HomeAssistant, text: str) -> str | None:
    """The name of what is wrong, as in translations/en.json. Reads the disk."""
    folder = Path(text)
    if not folder.is_absolute():
        return "folder_missing"
    folder = Path(os.path.realpath(folder))
    if not folder.is_dir() or not os.access(folder, os.W_OK):
        return "folder_missing"
    taken = [hass.config.config_dir, *hass.config.media_dirs.values(), *hass.config.allowlist_external_dirs, *BACKED_UP]
    for path in (Path(os.path.realpath(item)) for item in taken):
        if folder.is_relative_to(path) or path.is_relative_to(folder):
            return "folder_backed_up"
    if is_docker_env() and folder.stat().st_dev == Path("/").stat().st_dev:
        return "folder_in_container"
    if _disk_kind(folder) in NETWORK_DISKS:
        return "folder_on_network"
    return None


def has_data(text: str) -> bool:
    return (Path(text) / "data" / "leftajar.sqlite").exists()


def _disk_kind(folder: Path) -> str:
    best = ("", "")
    try:
        lines = Path("/proc/mounts").read_text(encoding="utf-8").splitlines()
    except OSError:
        return ""
    for line in lines:
        _, where, kind, *_ = line.split(" ")
        where = where.replace("\\040", " ")
        # The last one mounted at a place is the one that shows.
        if folder.is_relative_to(where) and len(where) >= len(best[0]):
            best = (where, kind)
    return best[1]
