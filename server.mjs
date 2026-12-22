import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const types = new Map([
  ['index.html', 'text/html'], ['styles.css', 'text/css'], ['engine.js', 'text/javascript'],
  ['art.js', 'text/javascript'], ['lab.js', 'text/javascript'], ['logo.svg', 'image/svg+xml']
]);
const port = Number(process.env.PORT || 4317);
createServer(async (req, res) => {
  const path = req.url.split('?')[0].slice(1) || 'index.html';
  if (!types.has(path) || !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end();
  try {
    const data = await readFile(new URL(path, import.meta.url));
    res.writeHead(200, { 'Content-Type': types.get(path) + '; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(data);
  } catch { res.writeHead(500).end('Could not load local asset'); }
}).listen(port, '127.0.0.1', () => console.log('Agent Failure Lab  http://127.0.0.1:' + port));
