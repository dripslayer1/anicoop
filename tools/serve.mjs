// Test server: node serve.mjs <repo> [port]
//   /dev.html  → src/ as it is (Vue's development build compiles the page in the browser: no build needed)
//   /          → the built site, exactly what's online
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '..'), port = Number(process.argv[3]) || 5577;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/') p = '/index.html';
    const dev = p === '/dev.html';
    const file = path.join(root, dev ? 'src/index.html' : p);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
    let body = fs.readFileSync(file);
    if (dev) body = body.toString().replace('vue.global.prod.js', 'vue.global.js').replace('"gym.js', '"src/gym.js').replace('"app.js', '"src/app.js');
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
}).listen(port, 'localhost', () => console.log(`http://localhost:${port}`));
