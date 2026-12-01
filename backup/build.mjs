// Builds the backup copy of CarScout for https://carscoutlv.pages.dev/ from a checkout of digitalcreatorhub/carscout.
// usage: node backup/build.mjs <app checkout> <output dir> <commit sha>
// Everything is copied as it is, except three things, so the copy works on its own:
//  - the page and the service worker talk to the server through this site's own /w/ address (functions/w/[[path]].js),
//  - the page's own links (canonical, preview picture) name this address,
//  - the page records which commit it was built from (<meta name="carscout-src">), so the hourly job knows when to rebuild.
// If the app changes so that a replacement no longer matches, the build stops with an error instead of publishing a copy
// that would quietly not work.
import fs from 'node:fs';
import path from 'node:path';

const [src, out, sha] = process.argv.slice(2);
if (!src || !out || !/^[0-9a-f]{7,40}$/.test(sha || '')) { console.error('usage: node backup/build.mjs <app dir> <out dir> <sha>'); process.exit(2); }

const MAIN = 'https://digitalcreatorhub.github.io/carscout/';
const HERE = 'https://carscoutlv.pages.dev/';
const WORKER = 'https://carscout.pmax70095.workers.dev';
const SKIP = new Set(['wrangler.toml', 'CLAUDE.md', 'README.md']);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const files = fs.readdirSync(src, { withFileTypes: true }).filter(d => d.isFile() && !d.name.startsWith('.') && !SKIP.has(d.name)).map(d => d.name);
for (const f of files) fs.copyFileSync(path.join(src, f), path.join(out, f));

function swap(file, from, to, min = 1) {
  const p = path.join(out, file), t = fs.readFileSync(p, 'utf8');
  const n = t.split(from).length - 1;
  if (n < min) { console.error(`${file}: expected ${min}+ of ${JSON.stringify(from)}, found ${n}: the app changed, update backup/build.mjs`); process.exit(1); }
  fs.writeFileSync(p, t.split(from).join(to));
  return n;
}

swap('index.html', `var API_DEFAULT='${WORKER}';`, `var API_DEFAULT=location.origin+'/w';`);
swap('sw.js', `const API = '${WORKER}';`, `const API = self.location.origin + '/w';`);
swap('index.html', MAIN, HERE, 1);
swap('index.html', '<head>', `<head>\n<meta name="carscout-src" content="${sha}">`);

const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
if (html.includes(WORKER)) { console.error('index.html still names the worker directly: the app changed, update backup/build.mjs'); process.exit(1); }
const ver = (html.match(/APP_VER = '([^']+)'/) || [])[1];
console.log(`backup built from ${sha.slice(0, 7)}: ${files.length} files, version ${ver || '?'}`);
