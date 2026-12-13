// A small web server with no libraries, so fetch() works (browsers block fetch on file:// pages).
// Run: node serve.js   then open http://localhost:3000
const http = require("http");
const fs = require("fs");
const path = require("path");

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json" };

http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  const file = path.join(__dirname, url === "/" ? "splash.html" : decodeURIComponent(url));
  if (!file.startsWith(__dirname) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    return res.end("Not found");
  }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}).listen(3000, () => console.log("Open http://localhost:3000"));
