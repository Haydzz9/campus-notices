// A web server with no libraries, using only Node's built-in http module.
const http = require("http");

const PORT = 3001;

const server = http.createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Hello from the Campus Notices server (plain http)");
});

server.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));
