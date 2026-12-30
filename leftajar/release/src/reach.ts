// node reach.ts <command> [words]: runs a command whose web requests go through this program, which tries IPv4 and IPv6 and takes
// what answers. gh waits for ever on a network that offers IPv6 and does not carry it. It sees only encrypted traffic, and ends with the command.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { connect, type AddressInfo } from 'node:net';

const server = createServer((_request, response) => { response.writeHead(405).end(); });
server.on('connect', (request, client, first) => {
  const [host, port] = request.url!.split(':');
  const there = connect({ host: host!, port: Number(port), autoSelectFamily: true }, () => {
    client.write('HTTP/1.1 200 OK\r\n\r\n');
    there.write(first);
    there.pipe(client).pipe(there);
  });
  there.on('error', () => { client.destroy(); });
  client.on('error', () => { there.destroy(); });
});
server.listen(0, '127.0.0.1', () => {
  const [command, ...words] = process.argv.slice(2);
  const child = spawn(command!, words, { stdio: 'inherit', env: { ...process.env, HTTPS_PROXY: `http://127.0.0.1:${(server.address() as AddressInfo).port}` } });
  child.on('error', (error) => { console.error(error.message); process.exit(1); });
  child.on('exit', (code) => { process.exit(code ?? 1); });
  process.on('SIGTERM', () => { child.kill(); process.exit(1); });
});
