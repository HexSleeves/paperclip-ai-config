import http from "node:http";

const TARGET_HOST = "100.75.225.80";
const TARGET_PORT = 3100;
const PROXY_PORT = 3101;
const EVENTS_PATH = "/api/plugins/paperclip-plugin-slack/webhooks/slack-events";

http.createServer((req, res) => {
  if (req.method === "POST" && req.url === EVENTS_PATH) {
    let body = "";
    req.on("data", c => body += c);
    req.on("end", () => {
      let parsed;
      try { parsed = JSON.parse(body); } catch { parsed = {}; }
      if (parsed?.type === "url_verification" && typeof parsed.challenge === "string") {
        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end(parsed.challenge);
        return;
      }
      const opt = { hostname: TARGET_HOST, port: TARGET_PORT, path: req.url, method: "POST",
        headers: { ...req.headers, "Content-Length": Buffer.byteLength(body) } };
      const pr = http.request(opt, prRes => { res.writeHead(prRes.statusCode, prRes.headers); prRes.pipe(res); });
      pr.on("error", () => { res.writeHead(502); res.end("proxy error"); });
      pr.end(body);
    });
    return;
  }

  let body = "";
  req.on("data", c => body += c);
  req.on("end", () => {
    const opt = { hostname: TARGET_HOST, port: TARGET_PORT, path: req.url, method: req.method,
      headers: { ...req.headers } };
    if (body) opt.headers["Content-Length"] = Buffer.byteLength(body);
    const pr = http.request(opt, prRes => { res.writeHead(prRes.statusCode, prRes.headers); prRes.pipe(res); });
    pr.on("error", () => { res.writeHead(502); res.end("proxy error"); });
    if (body) pr.end(body); else pr.end();
  });
}).listen(PROXY_PORT, "0.0.0.0", () => console.log(`Proxy on 0.0.0.0:${PROXY_PORT} -> ${TARGET_HOST}:${TARGET_PORT}`));
