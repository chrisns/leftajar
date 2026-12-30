"""The picture key and the household, kept in Home Assistant's own private storage.

They are not in the config entry, because deleting that would delete the only key to pictures somebody locked away.
They are not in the picture folder, because a copy of that folder alone must open nothing.
"""

import base64
import hashlib
import os
import unicodedata
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DOMAIN

SHORTEST_PASSPHRASE = 12


def store(hass: HomeAssistant) -> Store[dict[str, Any]]:
    """{"key": base64, "household": {...}, "old_keys": [...]}. Readable by its owner only."""
    return Store(hass, 1, DOMAIN, private=True, atomic_writes=True)


async def save(hass: HomeAssistant, key: str, household: dict[str, Any]) -> None:
    """A key that is replaced is kept: something may still be sealed with it."""
    before = await store(hass).async_load() or {}
    old = list(before.get("old_keys", []))
    if before.get("key") not in (None, key, *old):
        old.append(before["key"])
    await store(hass).async_save({"key": key, "household": household, "old_keys": old})


def new_key() -> str:
    return base64.b64encode(os.urandom(32)).decode()


def is_key(text: str) -> bool:
    """As readPictureKey in server/src/seal.ts."""
    try:
        raw = base64.b64decode(text, validate=True)
    except ValueError:
        return False
    return len(raw) == 32 and base64.b64encode(raw).decode() == text


def hash_passphrase(passphrase: str) -> str:
    """The same as hashPassphrase in server/src/secrets.ts. Slow on purpose, so never call it in the event loop."""
    salt = os.urandom(16)
    key = hashlib.scrypt(
        unicodedata.normalize("NFC", passphrase).encode(),
        salt=salt, n=2**15, r=8, p=3, maxmem=64 * 1024 * 1024, dklen=32,
    )
    text = [base64.urlsafe_b64encode(part).decode().rstrip("=") for part in (salt, key)]
    return ":".join(["scrypt-1", *text])
