const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "submissions.json");

// Ensure submissions file exists
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, "[]");
}

// MIME types
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".eot": "application/vnd.ms-fontobject",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
};

function readSubmissions() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return [];
  }
}

function writeSubmissions(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  const buf = Buffer.from(body, "utf8");
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": buf.length,
    "Access-Control-Allow-Origin": "*",
  });
  res.end(buf);
}

function sendFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      sendJson(res, 404, { ok: false, error: "Not found" });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": data.length,
    });
    res.end(data);
  });
}

function getBody(req) {
  return new Promise((resolve, reject) => {
    let chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try {
        resolve(Buffer.concat(chunks).toString("utf8"));
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost:" + PORT);
  const pathname = url.pathname;

  // CORS preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  // ---- API: POST /api/quote ----
  if (req.method === "POST" && pathname === "/api/quote") {
    try {
      const raw = await getBody(req);
      let payload;
      try {
        payload = JSON.parse(raw);
      } catch {
        payload = {};
      }

      const name = (payload.name || "").trim();
      const email = (payload.email || "").trim();

      if (!name) return sendJson(res, 400, { ok: false, error: "Name is required" });
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { ok: false, error: "Valid email is required" });
      }

      const record = {
        id: "sub_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8),
        timestamp: new Date().toISOString(),
        name: name,
        email: email,
        services: payload.services || [],
        languages: payload.languages || [],
        details: (payload.details || "").trim(),
      };

      const all = readSubmissions();
      all.push(record);
      writeSubmissions(all);

      return sendJson(res, 200, {
        ok: true,
        id: record.id,
        message: "Quote request received. We'll get back to you within 1 business day.",
      });
    } catch (e) {
      return sendJson(res, 500, { ok: false, error: "Server error" });
    }
  }

  // ---- API: GET /api/quotes (view all submissions) ----
  if (req.method === "GET" && pathname === "/api/quotes") {
    const all = readSubmissions();
    return sendJson(res, 200, { ok: true, count: all.length, submissions: all });
  }

  // ---- Static file serving ----
  let reqPath = pathname === "/" ? "/index.html" : pathname;
  // Normalize and prevent directory traversal
  reqPath = reqPath.split("..").join("");
  // Decode and resolve relative to __dirname
  const decoded = decodeURIComponent(reqPath);
  const filePath = path.join(__dirname, decoded);

  // Safety check
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(path.resolve(__dirname))) {
    return sendJson(res, 403, { ok: false, error: "Forbidden" });
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback to index.html for SPA-like behavior
      if (reqPath !== "/index.html") {
        return sendFile(res, path.join(__dirname, "index.html"));
      }
      return sendJson(res, 404, { ok: false, error: "Not found" });
    }
    sendFile(res, filePath);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("IFIN server running on http://0.0.0.0:" + PORT);
});
