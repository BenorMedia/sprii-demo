// Static server for local testing: http://127.0.0.1:8766/test/index.html
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
const root = process.cwd();
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".mp4": "video/mp4", ".webp": "image/webp", ".woff2": "font/woff2" };
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const file = normalize(join(root, url.pathname === "/" ? "/test/index.html" : url.pathname));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    const buf = await readFile(file);
    const range = req.headers.range;
    const type = types[extname(file)] || "application/octet-stream";
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range); const s = +m[1] || 0; const e = m[2] ? +m[2] : buf.length - 1;
      res.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${s}-${e}/${buf.length}`, "Accept-Ranges": "bytes", "Content-Length": e - s + 1 });
      res.end(buf.subarray(s, e + 1));
    } else {
      res.writeHead(200, { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Length": buf.length });
      res.end(buf);
    }
  } catch { res.writeHead(404).end("not found"); }
}).listen(8766, "127.0.0.1", () => console.log("http://127.0.0.1:8766/test/index.html"));
