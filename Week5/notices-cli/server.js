const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3001;
const ROOT_DIR = path.resolve(__dirname, "..");
const CAMPUS_DIR = path.join(ROOT_DIR, "campus-notices");
const FETCH_DIR = path.join(ROOT_DIR, "fetch-posts");
const NOTICES_FILE = path.join(__dirname, "notices.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function readNotices() {
  if (!fs.existsSync(NOTICES_FILE)) return [];
  return JSON.parse(fs.readFileSync(NOTICES_FILE, "utf8"));
}

function writeNotices(notices) {
  fs.writeFileSync(NOTICES_FILE, JSON.stringify(notices, null, 2));
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function serveStaticFile(res, baseDir, relPath) {
  const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(baseDir, safePath);

  if (!filePath.startsWith(baseDir)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  // API: GET /api/notices -> reads notices.json (shared with cli.js)
  if (req.method === "GET" && urlPath === "/api/notices") {
    try {
      sendJson(res, 200, readNotices());
    } catch (err) {
      sendJson(res, 500, { error: "Could not read notices.json" });
    }
    return;
  }

  // API: POST /api/notices -> saves new notice to notices.json
  if (req.method === "POST" && urlPath === "/api/notices") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        const { title, message } = JSON.parse(body || "{}");
        if (!title || !message) {
          sendJson(res, 400, { error: "Title and message are required." });
          return;
        }
        const notices = readNotices();
        const nextId = notices.length ? notices[notices.length - 1].id + 1 : 1;
        const newNotice = { id: nextId, title: String(title).trim(), message: String(message).trim() };
        notices.push(newNotice);
        writeNotices(notices);
        sendJson(res, 201, newNotice);
      } catch (err) {
        sendJson(res, 400, { error: "Invalid JSON payload." });
      }
    });
    return;
  }

  // API: GET /api/status (useful for Postman check)
  if (req.method === "GET" && urlPath === "/api/status") {
    sendJson(res, 200, { ok: true, message: "Campus Notices Server is running!" });
    return;
  }

  // Standalone Week 5 fetch-posts page: http://localhost:3001/fetch-posts/
  if (urlPath === "/fetch-posts" || urlPath === "/fetch-posts/") {
    serveStaticFile(res, FETCH_DIR, "index.html");
    return;
  }
  if (urlPath.startsWith("/fetch-posts/")) {
    serveStaticFile(res, FETCH_DIR, urlPath.replace("/fetch-posts/", ""));
    return;
  }

  // Main Campus Notices Portal: http://localhost:3001/
  const target = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  serveStaticFile(res, CAMPUS_DIR, target);
});

server.listen(PORT, () => {
  console.log(`Campus Notices Server running at http://localhost:${PORT}`);
  console.log(`Fetch Posts page available at http://localhost:${PORT}/fetch-posts/`);
});
