// Run from the project root with `npm run build` after adding or editing an article.
// GitHub Pages runs no server code, so the feed, sitemap and link previews are static files.
require('./validate');

const fs = require('fs');
const SITE = 'https://YareSama.github.io';
const posts = JSON.parse(fs.readFileSync('data/blogs.json', 'utf8'));
// keep reading times in blogs.json in step with the articles
for (const p of posts) {
  const words = fs.readFileSync('data/blogs/' + p.file, 'utf8').replace(/```[\s\S]*?```|`[^`]*`|!\[.*?\]\(.*?\)/g, '')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1').replace(/[#>*_~|]/g, '').split(/\s+/).filter(Boolean).length;
  p.readingTime = Math.max(1, Math.ceil(words / 200));
}
fs.writeFileSync('data/blogs.json', JSON.stringify(posts, null, 4) + '\n');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = (p) => p.file.replace(/\.md$/, '');

fs.mkdirSync('p', { recursive: true });
for (const p of posts) {
  const md = fs.readFileSync('data/blogs/' + p.file, 'utf8').replace(/```[\s\S]*?```/g, '');
  const found = md.match(/!\[[^\]]*\]\(\s*([^\s)]+)|<img[^>]+src=["']([^"']+)/);
  const image = found ? new URL(found[1] || found[2], SITE + '/').href : SITE + '/src/images/share-default.png';
  const to = '/blog-post?post=' + slug(p);
  fs.writeFileSync(`p/${slug(p)}.html`, `<!doctype html>
<html lang="en"><head><meta charset="UTF-8">
<title>${esc(p.title)} | Yare Sama</title>
<meta name="description" content="${esc(p.description)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:url" content="${SITE}/p/${slug(p)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${SITE}${to}">
<script>location.replace(${JSON.stringify(to)} + location.hash);</script>
</head><body><a href="${to}">${esc(p.title)}</a></body></html>
`);
}

const newest = [...posts].sort((a, b) => b.date.localeCompare(a.date));
const link = (p) => `${SITE}/blog-post?post=${slug(p)}`;
fs.writeFileSync('rss.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Yare Sama — Blog</title><link>${SITE}/blogs</link><description>Technical articles by Yare Sama</description>
${newest.map((p) => `<item><title>${esc(p.title)}</title><link>${link(p)}</link><guid>${link(p)}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join('\n')}
</channel></rss>
`);
const urls = ['/', '/projects', '/publications', '/career', '/blogs'].map((u) => SITE + u).concat(posts.map(link));
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`);
console.log(`Built ${posts.length} posts, rss.xml and sitemap.xml`);
