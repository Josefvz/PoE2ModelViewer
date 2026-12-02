// Dev server: serves index.html at / and the game's Bundles2 folder at /b/ with HTTP Range support,
// so the viewer can be opened (and automated) without the folder picker:
//   npm run serve   →   open http://127.0.0.1:8765/?src=http://127.0.0.1:8765/b/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { PAGE, BUNDLES2, PORT, SERVED_URL } from './config.mjs';

if (!fs.existsSync(path.join(BUNDLES2, '_.index.bin'))) {
  console.error(`No _.index.bin in ${BUNDLES2}. Set POE2_DIR to your Path of Exile 2 folder.`);
  process.exit(1);
}

http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (url === '/' || url === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    fs.createReadStream(PAGE).pipe(res);
    return;
  }
  if (!url.startsWith('/b/')) { res.writeHead(404); res.end(); return; }
  const file = path.join(BUNDLES2, url.slice(3));
  if (!file.startsWith(BUNDLES2) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
  const size = fs.statSync(file).size;
  const m = (req.headers.range || '').match(/bytes=(\d+)-(\d*)/);
  if (m) {
    const start = +m[1], end = m[2] ? +m[2] : size - 1;
    res.writeHead(206, { 'content-length': end - start + 1, 'content-range': `bytes ${start}-${end}/${size}` });
    fs.createReadStream(file, { start, end }).pipe(res);
  } else {
    res.writeHead(200, { 'content-length': size });
    fs.createReadStream(file).pipe(res);
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Serving on ${SERVED_URL}`));
