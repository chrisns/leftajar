// Starts one of the server's programs, and stops it when this end of the pipe closes: Home Assistant asks it to, or has gone.
// Two of them on one database would be worse than none.
// Not a real signal: on some machines AppArmor lets nothing in a container send one, not even to itself.
const stop = () => { if (!process.emit('SIGTERM', 'SIGTERM')) process.exit(); };
process.stdin.once('end', stop);
process.stdin.once('error', stop);
process.stdin.resume();
process.stdin.unref?.();
await import(process.argv[2]);
