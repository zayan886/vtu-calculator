const http = require('http');
const fs = require('fs');
const path = require('path');

const healthHandler = require('./api/health');
const examsHandler = require('./api/vtu/exams');
const sessionHandler = require('./api/vtu/session');
const fetchHandler = require('./api/vtu/fetch');
const { sendJson } = require('./api/_vtu');

const root = path.join(__dirname, 'public');
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const SPA_ROUTES = new Set(['/', '/sgpa', '/cgpa', '/attendance']);

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || '/', 'http://localhost');

  if (urlObj.pathname === '/health' || urlObj.pathname === '/api/health') {
    return healthHandler(req, res);
  }
  if (urlObj.pathname === '/api/vtu/exams') {
    return examsHandler(req, res);
  }
  if (urlObj.pathname === '/api/vtu/session') {
    return sessionHandler(req, res);
  }
  if (urlObj.pathname === '/api/vtu/fetch') {
    return fetchHandler(req, res);
  }
  if (urlObj.pathname.startsWith('/api/')) {
    return sendJson(res, 404, { ok: false, error: 'Unknown API endpoint' });
  }

  const normalizedRoute = urlObj.pathname.replace(/\/+$/, '') || '/';
  const targetFile = SPA_ROUTES.has(normalizedRoute) ? 'index.html' : urlObj.pathname;
  const safePath = path.normalize(targetFile).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(root, safePath);
  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': mimeTypes[ext] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    res.end(data);
  });
});

const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '0.0.0.0';
server.listen(port, host, () => {
  console.log(`Server running at http://localhost:${port}`);
});
