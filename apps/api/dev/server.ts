import { createServer } from 'node:http';
import { handleRequest } from '../src/app.ts';

const port = Number(process.env.PORT ?? 8787);
const host = '127.0.0.1';
const MAX_BODY_BYTES = 1_048_576;

/** Local development only: runs the Worker's Fetch handler on Node, bound to this machine. */
const server = createServer(async (incoming, outgoing) => {
  try {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of incoming as AsyncIterable<Buffer>) {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        outgoing.writeHead(413).end();
        return;
      }
      chunks.push(chunk);
    }
    const headers = new Headers();
    for (const [name, value] of Object.entries(incoming.headers)) {
      if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }
    const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD' && size > 0;
    const response = await handleRequest(
      new Request(new URL(incoming.url ?? '/', `http://${host}:${port}`), {
        method: incoming.method ?? 'GET',
        headers,
        ...(hasBody ? { body: Buffer.concat(chunks) } : {}),
      }),
    );
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    if (!outgoing.headersSent) outgoing.writeHead(500);
    outgoing.end();
  }
});

server.listen(port, host, () => console.log(`Paham.in API (local): http://${host}:${port}`));
