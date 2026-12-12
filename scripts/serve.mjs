import { readFile } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../apps/site/dist", import.meta.url));
const port = Number(process.env.PORT || 4174);
const catalogAliases = new Set([
  "/react",
  "/react/",
  "/design-system",
  "/design-system/",
]);
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

http
  .createServer(async (request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }

    try {
      const url = new URL(request.url, "http://127.0.0.1");
      const pathname = decodeURIComponent(url.pathname);
      if (catalogAliases.has(pathname)) {
        response.writeHead(302, { Location: "/" + url.search }).end();
        return;
      }
      const file = path.resolve(
        dist,
        pathname === "/" ? "index.html" : "." + pathname,
      );
      if (!file.startsWith(dist + path.sep)) {
        response.writeHead(404).end("Not found");
        return;
      }

      const content = await readFile(file);
      response
        .writeHead(200, {
          "Content-Type":
            contentTypes[path.extname(file)] || "application/octet-stream",
          "Content-Length": content.length,
        })
        .end(request.method === "HEAD" ? undefined : content);
    } catch {
      response.writeHead(404).end("Not found");
    }
  })
  .listen(port, "127.0.0.1", () => {
    console.log("Will Labs: http://127.0.0.1:" + port + "/");
  });
