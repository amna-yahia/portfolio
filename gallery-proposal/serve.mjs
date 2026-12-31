// Serves this folder on this computer only, so the proposal opens without a build.
// node gallery-proposal/serve.mjs [port]
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.argv[2]) || 3219;

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, "http://localhost");
    const file = path.join(root, decodeURIComponent(pathname === "/" ? "/index.html" : pathname));
    const type = types[path.extname(file)];
    if (!type || !file.startsWith(root + path.sep)) throw new Error("not a page file");
    const body = await readFile(file);
    response.writeHead(200, { "content-type": type }).end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Gallery proposal: http://localhost:${port}/`);
});
