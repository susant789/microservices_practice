const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200);
    res.end('OK');
  } else {
    res.writeHead(200);
    res.end('Assets management service running');
  }
});

server.listen(3000, () => {
  console.log('Assets management service running on port 3000');
});
