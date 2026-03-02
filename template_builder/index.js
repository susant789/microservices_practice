const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200);
    res.end('OK');
  } else {
    res.writeHead(200);
    res.end('Template builder service running');
  }
});

server.listen(3000, () => {
  console.log('Template builder service running on port 3000');
});
