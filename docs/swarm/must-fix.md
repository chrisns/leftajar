# Must be settled before 0.1 is called ready

1. Clock set back while running stops chrome.alarms, so pictures stop. Seen in the VM lab; the 0.1 code read on 22 December had no watchdog.
2. A "throttled" update check (about 5 hours) passes silently in extension/src/update.ts. The parent page should say an update is waiting.
3. A notification that reuses an id does not pop up again unless the old one is cleared.

Evidence: ../vm-platform-tests.md, ../vm-prototype-run.md. Each needs a failing test, a fix and a VM proof, or a plain entry in the list of known gaps.
