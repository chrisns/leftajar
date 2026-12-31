"""The web addresses that laptops use, and the one that pictures come from for parents.

A laptop has no Home Assistant login. It has a token of its own, which the server behind these gave it and checks. Nothing here answers a
parent without a login: the only calls it leads anywhere are the laptops' own.
"""

import logging
import re
from http import HTTPStatus
from typing import Any

import aiohttp
from aiohttp import web
from yarl import URL

from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.network import is_cloud_connection

from .const import CONF_ADDRESS, DOMAIN
from .media_source import picture_url
from .parents import parent_of
from .program import Program

_LOGGER = logging.getLogger(__name__)

# All that the server reads of a laptop. The header that lets Home Assistant ask for a parent is never one of them.
ASKED = ("authorization", "content-length", "content-type")
PICTURE_ID = re.compile(r"[A-Za-z0-9_-]{1,64}")  # Id in the contract
# strict-transport-security: whether the rest of Home Assistant is always HTTPS is not for these to say.
KEPT_BACK = {"connection", "date", "keep-alive", "server", "strict-transport-security", "transfer-encoding"}
# A laptop's check-in is held for up to 25 seconds.
TIMEOUT = aiohttp.ClientTimeout(total=None, connect=10, sock_read=90)


def _from_far_away(hass: HomeAssistant) -> bool:
    """It came by way of Nabu Casa, where the laptops of this home do not.

    These addresses ask for no Home Assistant login, so they are not open to the internet unless Leftajar's own address is there.
    The address they asked for is no help: whoever calls can write anything in it.
    """
    if not is_cloud_connection(hass):
        return False
    entry = next(iter(hass.config_entries.async_entries(DOMAIN)), None)
    return entry is None or not (URL(entry.data[CONF_ADDRESS]).host or "").endswith(".ui.nabu.casa")


class Door(HomeAssistantView):
    """One address. Laptops call the server's own names, so nothing on a laptop has to know about Home Assistant."""

    requires_auth = False

    def __init__(self, hass: HomeAssistant, program: str, methods: tuple[str, ...], url: str, *more: str) -> None:
        self.hass = hass
        self.url = url
        self.extra_urls = list(more)
        self.name = f"{DOMAIN}:{url}"
        self._program = program
        # Before register(), which looks for these. aiohttp must be told of HEAD by itself.
        for method in methods:
            setattr(self, method, self._pass_on)

    async def _pass_on(self, request: web.Request, **_: Any) -> web.StreamResponse:
        if _from_far_away(self.hass):
            return web.Response(status=HTTPStatus.NOT_FOUND)
        if request.scheme != "https" and not is_cloud_connection(self.hass):
            return web.Response(status=HTTPStatus.FORBIDDEN, text="Leftajar needs an https address: a picture would otherwise travel in the clear")
        program: Program | None = self.hass.data.get(DOMAIN, {}).get(self._program)
        if program is None or program.port is None:
            # Not one of the server's own refusals, so a laptop keeps what it has and tries again.
            return web.Response(status=HTTPStatus.SERVICE_UNAVAILABLE, text="Leftajar is not running", headers={"cache-control": "no-store"})
        path = request.rel_url.raw_path
        headers = {name: request.headers[name] for name in ASKED if name in request.headers}
        reply: web.StreamResponse | None = None
        try:
            # In pieces both ways. Read whole, a minute of pictures can be more than Home Assistant takes, and it would sit in its memory.
            async with async_get_clientsession(self.hass).request(
                request.method, URL(f"http://127.0.0.1:{program.port}{path}", encoded=True), headers=headers,
                data=request.content if request.can_read_body else None, allow_redirects=False, timeout=TIMEOUT,
                skip_auto_headers=("accept", "accept-encoding", "user-agent", "content-type"), auto_decompress=False,
            ) as answer:
                reply = web.StreamResponse(status=answer.status, reason=answer.reason)
                for name, value in answer.headers.items():
                    if name.lower() not in KEPT_BACK:
                        reply.headers.add(name, value)
                await reply.prepare(request)
                if request.method != "HEAD":
                    async for piece in answer.content.iter_chunked(65_536):
                        await reply.write(piece)
                await reply.write_eof()
                return reply
        except (aiohttp.ClientError, TimeoutError, ConnectionResetError) as error:
            if reply is not None and reply.prepared:
                # Half an answer must not look like a whole one.
                if request.transport is not None:
                    request.transport.close()
                return reply
            # The kind only: the text can hold the address.
            _LOGGER.warning("The %s server did not answer: %s", self._program, type(error).__name__)
            return web.Response(status=HTTPStatus.BAD_GATEWAY, text="Leftajar did not answer", headers={"cache-control": "no-store"})


class Picture(HomeAssistantView):
    """For the page and the media browser. This one wants a Home Assistant login, and it has to be a parent's."""

    url = picture_url("{picture_id}", "{size:full|small}")
    name = f"{DOMAIN}:picture"

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass

    async def get(self, request: web.Request, picture_id: str, size: str) -> web.Response:
        entry = next(iter(self.hass.config_entries.async_loaded_entries(DOMAIN)), None)
        parent = parent_of(entry, request) if entry else None
        headers = {"cache-control": "private, no-store"}
        # The same answer whether or not there is such a picture.
        if parent is None or not PICTURE_ID.fullmatch(picture_id):
            return web.Response(status=HTTPStatus.NOT_FOUND, headers=headers)
        try:
            content, kind = await entry.runtime_data.inside.picture(picture_id, size, parent)
        except HomeAssistantError:
            return web.Response(status=HTTPStatus.NOT_FOUND, headers=headers)
        return web.Response(body=content, content_type=kind, headers=headers)


def open_doors(hass: HomeAssistant, calls: list[str]) -> None:
    """Once for each run of Home Assistant, because an address cannot be taken away again."""
    doors = [
        Door(hass, "family", ("get", "head"), "/api/picture/{id}/{size}"),  # a child looking at their own
        Door(hass, "family", ("post",), *(f"/api/{name}" for name in calls)),
        Door(hass, "updates", ("get", "head"), "/update/{channel}/{file}"),
    ]
    taken = {resource.canonical for resource in hass.http.app.router.resources()}
    if clash := sorted(taken.intersection(url for door in doors for url in (door.url, *door.extra_urls))):
        raise ValueError("Something else in Home Assistant already uses " + ", ".join(clash))
    hass.http.register_view(Picture(hass))
    for door in doors:
        hass.http.register_view(door)
