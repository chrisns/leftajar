# Simulator

A pretend child on pretend laptops, on virtual time. No network, no ports, no real clock.

    node sim/src/main.ts                          all scenarios, stub engine, model server, full day log
    node sim/src/main.ts bedtime --engine b       one scenario, one engine
    node sim/src/main.ts --engine all --quiet     verdicts only, every engine
    node sim/src/main.ts --home server            the real server from server/, in this process

It exits 1 if a check fails. A failure prints the question put to the engine and its answer.

- **ok / FAILED**: worked out by hand from the README and the example policy, never by another engine.
- **OBSERVED / no rule**: the README does not say what should happen. For the parents to decide.
- **FAULT**: the engine broke its own promise, such as a `recheckAt` that came too late.

`src/laptop.ts` and `src/uplink.ts` are a model of the extension, not the extension. A pass says the engine, and with `--home server` the server, fit that model. It says nothing about Chrome. Not simulated, and throws if tried: pictures and closing a tab. A held sync is modelled as one every 25 seconds, plus one a second after a parent acts. Time in use is measured by true time, so a changed clock moves the date and the hours but not the stopwatch.

To add a scenario, write a file in `src/scenarios/` and list it in `index.ts`. If it guards a rule, add an engine that breaks that rule to `test/sim.test.ts`, to show the scenario notices.
