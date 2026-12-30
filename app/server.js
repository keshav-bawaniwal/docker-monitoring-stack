const http = require('node:http');

// Counters live in memory and start from zero when the app restarts.
const requests = {}; // for example { '200': 12, '500': 1 }

function count(status) {
  requests[status] = (requests[status] || 0) + 1;
}

// Write the numbers in the text format that Prometheus reads.
function metrics() {
  const lines = [
    '# HELP app_requests_total Number of requests handled',
    '# TYPE app_requests_total counter',
  ];
  for (const [status, total] of Object.entries(requests)) {
    lines.push(`app_requests_total{status="${status}"} ${total}`);
  }
  lines.push(
    '# HELP app_memory_bytes Memory used by the app',
    '# TYPE app_memory_bytes gauge',
    `app_memory_bytes ${process.memoryUsage().rss}`,
  );
  return lines.join('\n') + '\n';
}

const server = http.createServer((req, res) => {
  if (req.url === '/metrics') {
    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4' });
    return res.end(metrics());
  }
  // /error fails on purpose, so there is something to see on the dashboard
  const status = req.url === '/' ? 200 : req.url === '/error' ? 500 : 404;
  count(status);
  res.writeHead(status, { 'Content-Type': 'text/plain' });
  res.end(`${status}\n`);
});

server.listen(3000, () => console.log('App running on port 3000'));
process.on('SIGTERM', () => server.close(() => process.exit(0)));
