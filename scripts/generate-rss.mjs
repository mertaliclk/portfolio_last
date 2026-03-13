/**
 * Build-time RSS feed generator.
 * Run after `next build`: node scripts/generate-rss.mjs
 * Outputs public/rss.xml
 */
import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const BASE_URL = 'https://mertaliclk.com.tr';

// Simple extraction: import blog-posts.ts as text and parse the array
const src = readFileSync(resolve(ROOT, 'src/data/blog-posts.ts'), 'utf-8');

// Extract individual post objects (slug, title, description, date, tags)
const posts = [];
const slugRegex = /slug:\s*'([^']+)'/g;
const titleRegex = /title:\s*'([^']+)'/g;
const descRegex = /description:\s*\n?\s*'([^']+)'/g;
const dateRegex = /date:\s*'([^']+)'/g;

let m;
while ((m = slugRegex.exec(src)) !== null) posts.push({ slug: m[1] });

let i = 0;
while ((m = titleRegex.exec(src)) !== null && i < posts.length) {
  posts[i].title = m[1];
  i++;
}

i = 0;
while ((m = descRegex.exec(src)) !== null && i < posts.length) {
  posts[i].description = m[1];
  i++;
}

i = 0;
while ((m = dateRegex.exec(src)) !== null && i < posts.length) {
  posts[i].date = m[1];
  i++;
}

// Sort newest first
posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const items = posts
  .map(
    (p) => `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${BASE_URL}/blog/${p.slug}/</link>
      <guid isPermaLink="true">${BASE_URL}/blog/${p.slug}/</guid>
      <description>${escapeXml(p.description)}</description>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
    </item>`
  )
  .join('\n');

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Mert Ali Çelik – Blog</title>
    <link>${BASE_URL}/blog/</link>
    <description>Technical articles on AI/ML, cybersecurity, full-stack development, and AI engineering.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${BASE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

writeFileSync(resolve(ROOT, 'public/rss.xml'), rss, 'utf-8');
console.log(`✓ RSS feed generated (${posts.length} posts) → public/rss.xml`);
