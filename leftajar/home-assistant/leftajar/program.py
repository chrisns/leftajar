"""Runs one of the server's programs beside Home Assistant, and starts it again if it stops."""

import asyncio
import importlib.util
import logging
import re
from contextlib import suppress
from pathlib import Path

from .const import HERE

_LOGGER = logging.getLogger(__name__)

READY = re.compile(r" on 127\.0\.0\.1:(\d+) for |^Reader of pictures is ready$")
START_SECONDS = 120  # it deletes old pictures before it answers anybody
STOP_SECONDS = 15


def find_node() -> str:
    """From the package in manifest.json, never whatever is on the PATH."""
    spec = importlib.util.find_spec("nodejs_wheel")
    if spec is None or spec.origin is None:
        raise FileNotFoundError("nodejs-wheel-binaries is not installed")
    node = Path(spec.origin).parent / "bin" / "node"
    if not node.exists():
        raise FileNotFoundError(node)
    return str(node)


class CannotStart(Exception):
    """Its text is the server's own words, which name no person and no page."""


class Program:
    """One program. `port` is None whenever it cannot answer."""

    def __init__(self, node: str, name: str, env: dict[str, str], reads: list[Path], writes: list[Path]) -> None:
        self.name = name
        self.port: int | None = None
        script = HERE / "server" / f"{name}.mjs"
        # Node refuses it every other file, and any program or thread of its own. So the public half cannot read the pictures.
        may = [f"--allow-fs-read={path}" for path in (HERE / "run.mjs", HERE / "server", *reads, *writes)]
        may += [f"--allow-fs-write={path}" for path in writes]
        self._command = [node, "--permission", *may, str(HERE / "run.mjs"), str(script)]
        # Only these, so nothing of Home Assistant's own environment goes with them.
        self._env = {"NODE_ENV": "production", "LEFTAJAR_HOST": "127.0.0.1", "LEFTAJAR_PORT": "0", **env}
        self._process: asyncio.subprocess.Process | None = None
        self._readers: list[asyncio.Task[None]] = []
        self._ready: asyncio.Event = asyncio.Event()
        self._last_error = ""

    async def start(self) -> None:
        self._ready.clear()
        self._last_error = ""
        self._process = await asyncio.create_subprocess_exec(
            *self._command, env=self._env, cwd=HERE,
            stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE,
        )
        self._readers = [
            asyncio.create_task(self._read(self._process.stdout, logging.INFO)),
            asyncio.create_task(self._read(self._process.stderr, logging.WARNING)),
        ]
        ready = asyncio.create_task(self._ready.wait())
        ended = asyncio.create_task(self._process.wait())
        try:
            await asyncio.wait({ready, ended}, timeout=START_SECONDS, return_when=asyncio.FIRST_COMPLETED)
        finally:
            ready.cancel()
            ended.cancel()
            if not self._ready.is_set():
                await self.stop()
        if not self._ready.is_set():
            raise CannotStart(self._last_error or "it did not say why")

    async def _read(self, stream: asyncio.StreamReader, level: int) -> None:
        while True:
            try:
                line = (await stream.readline()).decode(errors="replace").rstrip()
            except ValueError:  # longer than the buffer, so not one of ours
                continue
            if not line and stream.at_eof():
                return
            if (found := READY.search(line)) and level == logging.INFO:
                self.port = int(found[1]) if found[1] else None  # the reader has a socket, and no port
                self._ready.set()
            # An uncaught fault prints a line of the program itself, then this.
            if line.startswith("Error: "):
                self._last_error = line.removeprefix("Error: ")
            if line:
                _LOGGER.log(level, "%s: %s", self.name, line)

    async def keep_going(self) -> None:
        """Waits for it to stop by itself, and starts it again. Cancel this before stop()."""
        wait = 1
        while True:
            if self._process is not None:
                code = await self._process.wait()
                self.port = None
                _LOGGER.error("The %s server stopped by itself (%s). Starting it again in %s seconds", self.name, code, wait)
            await asyncio.sleep(wait)
            wait = min(wait * 2, 60)
            try:
                await self.start()
                wait = 1
            except (CannotStart, OSError) as error:
                _LOGGER.error("The %s server would not start: %s", self.name, error)
                self._process = None

    async def stop(self) -> None:
        """Lets what is under way finish."""
        self.port = None
        process, self._process = self._process, None
        if process is None:
            return
        if process.returncode is None:
            with suppress(ProcessLookupError):
                process.terminate()
            try:
                await asyncio.wait_for(process.wait(), STOP_SECONDS)
            except TimeoutError:
                with suppress(ProcessLookupError):
                    process.kill()
                await process.wait()
        await asyncio.gather(*self._readers, return_exceptions=True)
