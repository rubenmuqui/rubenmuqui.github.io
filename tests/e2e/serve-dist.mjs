import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const port = Number(process.env.PORT ?? 4321);
const distDir = resolve("dist");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".vtt": "text/vtt; charset=utf-8",
  ".json": "application/json",
};

const server = createServer((req, res) => {
  const urlPath = (req.url ?? "/").split("?")[0];
  let filePath = join(distDir, urlPath);
  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, "index.html");
  } else if (!existsSync(filePath) && existsSync(`${filePath}.html`)) {
    filePath = `${filePath}.html`;
  }
  if (!existsSync(filePath)) {
    const notFound = join(distDir, "404.html");
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(existsSync(notFound) ? readFileSync(notFound) : "Not found");
    return;
  }
  const ext = extname(filePath);
  const contentType = MIME[ext] ?? "application/octet-stream";
  const body = readFileSync(filePath);
  const rangeMatch = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  if (rangeMatch) {
    const start = Number(rangeMatch[1]);
    const end = rangeMatch[2]
      ? Math.min(Number(rangeMatch[2]), body.length - 1)
      : body.length - 1;
    if (start >= body.length || start > end) {
      res.writeHead(416, { "Content-Range": `bytes */${body.length}` });
      res.end();
      return;
    }
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${body.length}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": contentType,
    });
    res.end(body.subarray(start, end + 1));
    return;
  }
  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": body.length,
    "Accept-Ranges": "bytes",
  });
  res.end(body);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Static preview listening on http://127.0.0.1:${port}`);
});
