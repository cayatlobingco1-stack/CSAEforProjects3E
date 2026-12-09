const http = require("http");

const PORT = 3001;

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Campus Notices HTTP server is running!\n");
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});