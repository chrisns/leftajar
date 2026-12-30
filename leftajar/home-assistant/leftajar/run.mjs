// Starts one of the server's programs, and stops it if Home Assistant goes without saying so: then this end of the pipe closes.
// Two of them on one database would be worse than none.
process.stdin.on('end', () => { process.kill(process.pid, 'SIGTERM'); });
process.stdin.on('error', () => { process.kill(process.pid, 'SIGTERM'); });
process.stdin.resume();
process.stdin.unref?.();
await import(process.argv[2]);
