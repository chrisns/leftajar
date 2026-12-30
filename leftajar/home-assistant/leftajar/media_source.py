"""The pictures in Home Assistant's media browser, for parents only.

Child, then day, then hour, then the pictures by their time. Nothing is copied: each one comes from the server when it is looked at,
so what the server has deleted or locked away is not here either. A day that is opened is written down as that parent's look.
"""

from typing import Any

from homeassistant.components.media_player import BrowseError, MediaClass, MediaType
from homeassistant.components.media_source import BrowseMediaSource, MediaSource, MediaSourceItem, PlayMedia, Unresolvable
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .coordinator import LeftajarEntry
from .parents import parent_looking

MIME = "image/jpeg"
REFUSAL = "Pictures are for parents. An administrator can say which login is which parent: Settings, Devices & services, Leftajar, Configure"


async def async_get_media_source(hass: HomeAssistant) -> MediaSource:
    return Pictures(hass)


def picture_url(picture_id: str, size: str) -> str:
    """See Picture in doors.py. Home Assistant signs it for the login that asked, and it is checked again there."""
    return f"/api/{DOMAIN}/picture/{picture_id}/{size}"


class Pictures(MediaSource):
    name = "Leftajar"

    def __init__(self, hass: HomeAssistant) -> None:
        super().__init__(DOMAIN)
        self.hass = hass

    def _entry_and_parent(self) -> tuple[LeftajarEntry, str]:
        entry: LeftajarEntry | None = next(iter(self.hass.config_entries.async_entries(DOMAIN)), None)
        if entry is None or entry.state is not ConfigEntryState.LOADED:
            raise BrowseError("Leftajar is not running")
        if (parent := parent_looking(entry)) is None:
            raise BrowseError(REFUSAL)
        return entry, parent

    async def async_resolve_media(self, item: MediaSourceItem) -> PlayMedia:
        try:
            entry, _ = self._entry_and_parent()
        except BrowseError as error:
            raise Unresolvable(str(error)) from error
        # A television or a speaker has no login of its own, and shows it to the whole room.
        if item.target_media_player is not None:
            raise Unresolvable("Pictures are not sent to other players")
        match item.identifier.split("/"):
            case ["newest", device_id]:
                newest = next((laptop["newestPicture"] for child in entry.runtime_data.coordinator.data.values() for laptop in child["laptops"] if laptop["deviceId"] == device_id), None)
                if newest is None:
                    raise Unresolvable("There is no picture")
                return PlayMedia(picture_url(newest["id"], "full"), MIME)
            case [_, _, _, picture_id] if picture_id.replace("-", "").replace("_", "").isalnum():
                return PlayMedia(picture_url(picture_id, "full"), MIME)
        raise Unresolvable("There is no such picture")

    async def async_browse_media(self, item: MediaSourceItem) -> BrowseMediaSource:
        entry, parent = self._entry_and_parent()
        children, inside = entry.runtime_data.coordinator.data, entry.runtime_data.inside
        path = item.identifier.split("/") if item.identifier else []
        if not path:
            return self._folder("", "Leftajar", [self._folder(child_id, child["name"]) for child_id, child in children.items()])
        child_id, *rest = path
        if child_id not in children or len(rest) > 2:
            raise BrowseError("There is nothing there")
        name = children[child_id]["name"]
        try:
            if not rest:
                return self._folder(child_id, name, [self._folder(f"{child_id}/{day}", day) for day in await inside.days(child_id)])
            day, *hour = rest
            if dt_util.parse_date(day) is None:
                raise BrowseError("There is nothing there")
            pictures = _pictures(await inside.day(child_id, day, parent))
        except HomeAssistantError as error:
            raise BrowseError(str(error)) from error
        if not hour:
            hours = sorted({clock[:2] for clock, _, _ in pictures})
            return self._folder(f"{child_id}/{day}", f"{name}, {day}", [self._folder(f"{child_id}/{day}/{hour}", f"{hour}:00") for hour in hours])
        return self._folder("/".join(path), f"{name}, {day}, {hour[0]}:00", [
            BrowseMediaSource(domain=DOMAIN, identifier=f"{child_id}/{day}/{hour[0]}/{picture['id']}", media_class=MediaClass.IMAGE, media_content_type=MIME,
                # The time alone. The page's address and title stay on the parents' page.
                title=clock if laptop is None else f"{clock}, {laptop}", can_play=True, can_expand=False,
                thumbnail=picture_url(picture["id"], "small") if picture["hasSmall"] else None)
            for clock, laptop, picture in pictures if clock[:2] == hour[0]
        ])

    def _folder(self, identifier: str, title: str, children: list[BrowseMediaSource] | None = None) -> BrowseMediaSource:
        return BrowseMediaSource(domain=DOMAIN, identifier=identifier, media_class=MediaClass.DIRECTORY, media_content_type=MediaType.IMAGE, title=title,
            can_play=False, can_expand=True, children=children, children_media_class=MediaClass.IMAGE if identifier.count("/") == 2 else MediaClass.DIRECTORY)


def _pictures(view: dict[str, Any]) -> list[tuple[str, str | None, dict[str, Any]]]:
    """Its time at home, its laptop if there is more than one, and the picture."""
    zone = dt_util.get_time_zone(view["timeZone"])
    several = len(view["laptops"]) > 1
    found = []
    for laptop in view["laptops"]:
        for minute in laptop["minutes"]:
            for window in minute["windows"]:
                if window["pictured"]:
                    picture = window["picture"]
                    at = dt_util.parse_datetime(picture["takenAt"]).astimezone(zone)
                    found.append((at.strftime("%H:%M:%S"), laptop["name"] if several else None, picture))
    return sorted(found, key=lambda item: item[0])
