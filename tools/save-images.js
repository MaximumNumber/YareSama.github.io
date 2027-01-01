/**
 * Copies every remote image used by the content into src/images/remote/ and
 * points the content at the copy. A failed download keeps its original URL.
 */
const fs = require('fs');
const crypto = require('crypto');
const DIR = 'src/images/remote';
const files = ['data/featured-projects.json', 'data/projects.json',
  ...fs.readdirSync('data/blogs').map((f) => 'data/blogs/' + f)];
const PATTERN = /https:\/\/(?:skillicons\.dev\/icons\?[^")\s]+|[^")\s]+\.(?:png|jpe?g|gif|webp|svg)(?=[")\s]))/gi;
const TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg' };

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  let saved = 0, failed = 0;
  const done = new Map();
  for (const file of files) {
    let text = fs.readFileSync(file, 'utf8');
    for (const url of new Set(text.match(PATTERN) || [])) {
      try {
        if (!done.has(url)) {
          const res = await fetch(url, { headers: { 'User-Agent': 'YareSama-portfolio' }, signal: AbortSignal.timeout(20000) });
          const ext = TYPES[(res.headers.get('content-type') || '').split(';')[0]];
          if (!res.ok || !ext) throw new Error('HTTP ' + res.status);
          const local = `${DIR}/${crypto.createHash('sha1').update(url).digest('hex').slice(0, 12)}.${ext}`;
          fs.writeFileSync(local, Buffer.from(await res.arrayBuffer()));
          done.set(url, '/' + local);
          saved++;
        }
        text = text.split(url).join(done.get(url));
      } catch (e) {
        failed++;
        console.warn('Kept remote:', url, e.message);
      }
    }
    fs.writeFileSync(file, text);
  }
  console.log(`Saved ${saved} images, ${failed} still remote`);
})();
