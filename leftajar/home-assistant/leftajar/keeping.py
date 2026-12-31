"""The picture key, and enough to carry on with, in Home Assistant's own private storage.

They are not only in the config entry, because deleting that would delete the only key to pictures somebody locked away.
They are not in the picture folder, because a copy of that folder alone must open nothing.
"""

import base64
import os
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DOMAIN

type Kept = dict[str, Any]


def _store(hass: HomeAssistant) -> Store[Kept]:
    return Store(hass, 2, DOMAIN, private=True, atomic_writes=True)


async def kept(hass: HomeAssistant) -> Kept | None:
    """key: base64. children: as they are now. gone: children taken out, whose pictures may still have days to go. options. old_keys."""
    return await _store(hass).async_load()


async def keep_new_key(hass: HomeAssistant) -> None:
    """A key that is replaced is kept: something may still be sealed with it."""
    before = await kept(hass) or {}
    old = [*before.get("old_keys", []), *([before["key"]] if before.get("key") else [])]
    await _store(hass).async_save({"key": base64.b64encode(os.urandom(32)).decode(), "children": [], "gone": [], "options": {}, "old_keys": old})


async def keep(hass: HomeAssistant, before: Kept, children: list[dict[str, Any]], options: dict[str, Any]) -> None:
    here = {child["child_id"] for child in children}
    gone = [child for child in [*before["gone"], *before["children"]] if child["child_id"] not in here]
    after = {**before, "children": children, "gone": list({child["child_id"]: child for child in gone}.values()), "options": options}
    if after != before:
        await _store(hass).async_save(after)
