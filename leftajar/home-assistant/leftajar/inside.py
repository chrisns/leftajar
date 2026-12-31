"""Home Assistant's own way in to the server beside it. See server/src/inside.ts."""

import base64
import json
from typing import Any

import aiohttp

from homeassistant.exceptions import HomeAssistantError
from .const import DOMAIN
from .program import Program

TIMEOUT = aiohttp.ClientTimeout(total=20)
# The server holds this one for 45 seconds.
WAITING = aiohttp.ClientTimeout(total=60)


class Refused(HomeAssistantError):
    """In the server's own words, which are written for a parent to read."""

    def __init__(self, error: dict[str, str]) -> None:
        super().__init__(error["message"])
        self.code = error["code"]


class Inside:
    def __init__(self, program: Program, token: str) -> None:
        # Not Home Assistant's shared one, nor the laptops': whoever keeps those busy must not keep a parent waiting.
        self._session = aiohttp.ClientSession(connector=aiohttp.TCPConnector())
        self.close = self._session.close
        self._program = program
        self._token = token

    async def _ask(self, method: str, path: str, who: str | None, body: Any = None, timeout: aiohttp.ClientTimeout = TIMEOUT) -> tuple[bytes, str]:
        if self._program.port is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_running")
        headers = {"x-leftajar-inside": self._token}
        if who is not None:
            headers["x-leftajar-who"] = base64.urlsafe_b64encode(who.encode()).decode().rstrip("=")
        try:
            async with self._session.request(method, f"http://127.0.0.1:{self._program.port}{path}", headers=headers, json=body, timeout=timeout) as reply:
                if reply.status >= 500:
                    raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_running")
                if reply.status >= 400:
                    raise Refused((await reply.json())["error"])
                return await reply.read(), reply.content_type
        except (aiohttp.ClientError, TimeoutError) as error:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_running") from error

    async def _json(self, method: str, path: str, who: str | None, body: Any = None) -> Any:
        return json.loads((await self._ask(method, path, who, body))[0])

    async def now(self) -> dict[str, Any]:
        return await self._json("GET", "/inside/now", None)

    async def wait(self, number: int) -> int:
        """Answers when something may have changed since that number, or in the end anyway."""
        return json.loads((await self._ask("GET", f"/inside/wait/{number}", None, timeout=WAITING))[0])["number"]

    async def call(self, name: str, given: dict[str, Any], who: str) -> Any:
        """One of the calls in the contract that a parent may make."""
        return await self._json("POST", f"/api/{name}", who, given)

    async def days(self, child_id: str) -> list[str]:
        return (await self._json("GET", f"/inside/days/{child_id}", None))["days"]

    async def change(self, what: str, child_id: str, who: str, body: dict[str, Any]) -> None:
        await self._json("POST", f"/inside/{what}/{child_id}", who, body)

    async def day(self, child_id: str, date: str, who: str) -> dict[str, Any]:
        """Written down as a look by that parent, as on the parents' page."""
        return await self.call("day", {"childId": child_id, "localDate": date}, who)

    async def picture(self, picture_id: str, size: str, who: str) -> tuple[bytes, str]:
        return await self._ask("GET", f"/api/picture/{picture_id}/{size}", who)
