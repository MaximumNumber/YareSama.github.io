/**
 * Local preview server: `npm start`, then open http://localhost:5000.
 * Mirrors GitHub Pages: "/about" serves about.html and unknown paths serve 404.html.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = process.env.PORT || 5000;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

/** Returns the file to serve for a URL path, or null when there is none. */
function resolveFile(urlPath) {
  const target = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  const inside = target.startsWith(ROOT + path.sep);
  const hidden = path.relative(ROOT, target).split(path.sep).some((part) => part.startsWith('.'));
  if (!inside || hidden) return null;
  return [target, target + '.html'].find((file) => fs.existsSync(file) && fs.statSync(file).isFile()) || null;
}

http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    urlPath = null;
  }
  if (urlPath === null || urlPath.includes('\0')) {
    res.writeHead(400);
    res.end();
    return;
  }
  const found = resolveFile(urlPath);
  const file = found || path.join(ROOT, '404.html');
  res.writeHead(found ? 200 : 404, {
    'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`Preview at http://localhost:${PORT}`));
