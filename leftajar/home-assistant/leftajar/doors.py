"""The web addresses that laptops use, and the one that pictures come from for parents.

A laptop has no Home Assistant login. It has a token of its own, which the server behind these gave it and checks. Nothing here answers a
parent without a login: the only calls it leads anywhere are the laptops' own.
"""

import asyncio
import logging
import re
from contextlib import nullcontext
from weakref import WeakValueDictionary
from http import HTTPStatus
from typing import Any, ClassVar

import aiohttp
from aiohttp import web
from yarl import URL

from homeassistant.components.http import HomeAssistantView
from homeassistant.const import EVENT_HOMEASSISTANT_CLOSE
from homeassistant.core import Event, HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.network import is_cloud_connection

from .const import CONF_ADDRESS, DOMAIN
from .media_source import picture_url
from .parents import parent_of
from .program import Program

_LOGGER = logging.getLogger(__name__)

# All that the server reads of a laptop. The header that lets Home Assistant ask for a parent is never one of them.
ASKED = ("authorization", "content-type")
ID = "[A-Za-z0-9_-]{1,64}"  # Id in the contract
PICTURE_ID = re.compile(ID)
CHANNEL = "[a-z0-9-]{1,20}"  # isChannel in server/src/release.ts
FILE = r"update\.xml|leftajar-[0-9.]{1,40}\.crx"
# strict-transport-security: whether the rest of Home Assistant is always HTTPS is not for these to say.
KEPT_BACK = {"connection", "date", "keep-alive", "server", "strict-transport-security", "transfer-encoding"}
# A laptop's check-in is held for up to 25 seconds.
TIMEOUT = aiohttp.ClientTimeout(total=None, connect=10, sock_read=90)
# Anybody at all can call. So a body of this size or less is read before the server hears of it, and in this many seconds.
SMALL = 400_000
READ_WITHIN = 20
# A bigger one is passed on as it comes. The server first looks at the pass, and lets go of a caller whose pass it does not know.
AT_ONCE = 12  # for one laptop
DOWNLOAD_WITHIN = 900  # An update is 11 MB.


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
    # By the pass that a laptop shows, for all addresses together. One laptop must not take every connection from the others.
    _turns: ClassVar[WeakValueDictionary[str, asyncio.Semaphore]] = WeakValueDictionary()

    def __init__(self, hass: HomeAssistant, session: aiohttp.ClientSession, program: str, methods: tuple[str, ...], url: str, most: int = 0) -> None:
        self.hass = hass
        self.url = url
        self.name = f"{DOMAIN}:{url}"
        self._session = session
        self._program = program
        self._most = most
        # Before register(), which looks for these. aiohttp must be told of HEAD by itself.
        for method in methods:
            setattr(self, method, self._pass_on)

    async def _pass_on(self, request: web.Request, **parts: str) -> web.StreamResponse:
        if _from_far_away(self.hass):
            raise web.HTTPNotFound  # As for an address that is not there.
        if request.scheme != "https" and not is_cloud_connection(self.hass):
            return web.Response(status=HTTPStatus.FORBIDDEN, text="Leftajar needs an https address: a picture would otherwise travel in the clear")
        program: Program | None = self.hass.data.get(DOMAIN, {}).get(self._program)
        if program is None or program.port is None:
            # Not one of the server's own refusals, so a laptop keeps what it has and tries again.
            return web.Response(status=HTTPStatus.SERVICE_UNAVAILABLE, text="Leftajar is not running", headers={"cache-control": "no-store"})
        headers = {name: request.headers[name] for name in ASKED if name in request.headers}
        body: bytes | aiohttp.StreamReader | None = None
        if (request.content_length or 0) > self._most:
            return web.json_response({"error": {"code": "bad-request", "message": "Too big"}}, status=HTTPStatus.BAD_REQUEST)
        if self._most > SMALL:
            # Read whole, a minute of pictures can be more than Home Assistant takes, and it would sit in its memory.
            body = request.content
            if request.content_length is not None:
                headers["content-length"] = str(request.content_length)
        elif self._most:
            try:
                async with asyncio.timeout(READ_WITHIN):
                    body = await self._read(request)
            except TimeoutError:
                return web.Response(status=HTTPStatus.REQUEST_TIMEOUT, text="Too slow")
            if body is None:
                return web.json_response({"error": {"code": "bad-request", "message": "Too big"}}, status=HTTPStatus.BAD_REQUEST)
        # From what the address was matched to, not as it was typed: "../" in it would lead somewhere else on the server.
        path = request.match_info.route.resource.canonical.format(**parts)
        shown = headers.get("authorization")
        turn = self._turns.setdefault(shown, asyncio.Semaphore(AT_ONCE)) if shown else nullcontext()
        async with turn:
            return await self._answer(request, program, path, headers, body)

    async def _read(self, request: web.Request) -> bytes | None:
        """None if it is too big. It may not say how long it is."""
        body = bytearray()
        async for piece in request.content.iter_any():
            body += piece
            if len(body) > self._most:
                return None
        return bytes(body)

    async def _answer(self, request: web.Request, program: Program, path: str, headers: dict[str, str], body: Any) -> web.StreamResponse:
        reply: web.StreamResponse | None = None
        try:
            async with asyncio.timeout(None if self._most else DOWNLOAD_WITHIN), self._session.request(
                request.method, URL(f"http://127.0.0.1:{program.port}{path}", encoded=True), headers=headers,
                data=body, allow_redirects=False, timeout=TIMEOUT,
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


def open_doors(hass: HomeAssistant, calls: dict[str, int]) -> None:
    """Once for each run of Home Assistant, because an address cannot be taken away again."""
    # Of their own, and one for each server. Home Assistant's is shared, with 100 connections to this computer for everything in it.
    family, updates = (aiohttp.ClientSession(connector=aiohttp.TCPConnector()) for _ in range(2))

    async def close(_: Event) -> None:
        await family.close()
        await updates.close()

    hass.bus.async_listen_once(EVENT_HOMEASSISTANT_CLOSE, close)
    doors = [
        Door(hass, family, "family", ("get", "head"), f"/api/picture/{{id:{ID}}}/{{size:full|small}}"),  # a child looking at their own
        *(Door(hass, family, "family", ("post",), f"/api/{name}", most) for name, most in calls.items()),
        Door(hass, updates, "updates", ("get", "head"), f"/update/{{channel:{CHANNEL}}}/{{file:{FILE}}}"),
    ]
    taken = {resource.canonical for resource in hass.http.app.router.resources()}
    if clash := sorted(taken.intersection(re.sub(r"\{(\w+):[^/]*\}", r"{\1}", door.url) for door in doors)):
        raise ValueError("Something else in Home Assistant already uses " + ", ".join(clash))
    hass.http.register_view(Picture(hass))
    for door in doors:
        hass.http.register_view(door)
