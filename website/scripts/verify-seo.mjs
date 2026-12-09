import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const websiteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(websiteRoot, 'dist');
const canonicalOrigin = (process.env.CANONICAL_ORIGIN || 'https://vs2015mcp.benli06.site').replace(/\/$/u, '');
const siteBase = (process.env.SITE_BASE || '/').replace(/\/$/u, '');
const isMirrorMode = process.env.SITE_MIRROR_MODE === 'true';

function walkHtml(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkHtml(full));
    else if (entry.isFile() && entry.name.endsWith('.html')) results.push(full);
  }
  return results;
}

function decodeHtml(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&#x27;', "'");
}

function stripBase(pathname) {
  let clean = pathname || '/';
  if (siteBase && siteBase !== '/') {
    if (clean === siteBase) clean = '/';
    else if (clean.startsWith(`${siteBase}/`)) clean = clean.slice(siteBase.length);
  }
  return clean.startsWith('/') ? clean : `/${clean}`;
}

function distFileForUrlPath(urlPath, acceptBase = false) {
  const clean = acceptBase ? stripBase(urlPath) : urlPath;
  const rel = clean.replace(/^\/+/u, '');
  if (!rel) return path.join(distDir, 'index.html');
  if (clean.endsWith('/')) return path.join(distDir, rel, 'index.html');
  return path.join(distDir, rel);
}

function expectedCanonicalForRelHtml(relHtml) {
  const unixRel = relHtml.split(path.sep).join('/');
  if (unixRel === 'index.html') return `${canonicalOrigin}/`;
  if (unixRel.endsWith('/index.html')) return `${canonicalOrigin}/${unixRel.slice(0, -'index.html'.length)}`;
  return `${canonicalOrigin}/${unixRel}`;
}

function extractAttr(html, regex) {
  const match = regex.exec(html);
  return match ? decodeHtml(match[1]) : null;
}

assert.ok(existsSync(distDir), `Missing dist directory: ${distDir}`);

const requiredStatic = [
  'robots.txt',
  'sitemap-index.xml',
  'sitemap-0.xml',
  'sitemap.xml',
  'og-image.png',
  'og-image-zh.png',
  'logo.png',
];
for (const rel of requiredStatic) {
  const full = path.join(distDir, rel);
  assert.ok(existsSync(full) && statSync(full).size > 0, `Missing or empty static asset: ${rel}`);
}

const robots = readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
assert.match(robots, /^Allow:\s*\/$/mu, 'robots.txt must allow /');
assert.ok(robots.includes(`Sitemap: ${canonicalOrigin}/sitemap-index.xml`), 'robots.txt missing sitemap-index.xml');
assert.ok(robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`), 'robots.txt missing sitemap.xml');

const sitemap0 = readFileSync(path.join(distDir, 'sitemap-0.xml'), 'utf8');
const sitemapAlias = readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
assert.equal(sitemap0, sitemapAlias, 'sitemap.xml should match sitemap-0.xml');
assert.ok(!sitemap0.includes('a-benli06.github.io'), 'sitemap must not contain github.io URLs');
assert.ok(!sitemap0.includes('/VS2015-MCP/'), 'sitemap must not contain /VS2015-MCP/ prefix');
assert.ok(!sitemap0.includes('/index.html'), 'sitemap must not contain /index.html');
assert.ok(!sitemap0.includes('robots.txt'), 'sitemap must not list robots.txt');
assert.match(sitemap0, /<xhtml:link\s+rel="alternate"\s+hreflang="en"/u, 'sitemap missing xhtml:link alternates');

const sitemapLocs = Array.from(sitemap0.matchAll(/<loc>([^<]+)<\/loc>/gu), (m) => m[1]);
assert.ok(sitemapLocs.length >= 220, `Expected at least 220 sitemap URLs, got ${sitemapLocs.length}`);

for (const loc of sitemapLocs) {
  assert.ok(loc.startsWith(`${canonicalOrigin}/`), `Unexpected sitemap origin: ${loc}`);
  const parsed = new URL(loc);
  const targetFile = distFileForUrlPath(parsed.pathname, false);
  assert.ok(existsSync(targetFile), `Sitemap URL ${loc} has no backing file at ${targetFile}`);
}

const expectedRoutes = [
  '/',
  '/en/',
  '/features.html',
  '/en/features.html',
  '/windows-phone/',
  '/en/windows-phone/',
  '/uwp/',
  '/en/uwp/',
  '/msbuild/',
  '/en/msbuild/',
  '/ide-automation/',
  '/en/ide-automation/',
  '/profiling/',
  '/en/profiling/',
  '/en/tutorials/',
  '/en/tutorials/windows-phone-apps-with-claude-code/',
  '/docs/tools.html',
  '/en/docs/tools.html',
];
const locSet = new Set(sitemapLocs);
for (const route of expectedRoutes) {
  assert.ok(locSet.has(`${canonicalOrigin}${route}`), `Sitemap missing key route: ${canonicalOrigin}${route}`);
}

const htmlFiles = walkHtml(distDir);
assert.ok(htmlFiles.length >= 229, `Expected at least 229 HTML pages, found ${htmlFiles.length}`);

const seenTitles = new Map();
let checkedInternalLinks = 0;

for (const file of htmlFiles) {
  const relHtml = path.relative(distDir, file);
  const unixRel = relHtml.split(path.sep).join('/');
  const html = readFileSync(file, 'utf8');
  const expectedLang = unixRel.startsWith('en/') ? 'en' : 'zh-CN';

  const actualLang = extractAttr(html, /<html\s+lang="([^"]+)"/iu);
  assert.equal(actualLang, expectedLang, `Wrong <html lang> in ${unixRel}: ${actualLang}`);

  const title = extractAttr(html, /<title>([^<]+)<\/title>/iu);
  assert.ok(title && title.trim().length > 0, `Missing <title> in ${unixRel}`);
  assert.ok(!seenTitles.has(title), `Duplicate <title> "${title}" in ${unixRel} and ${seenTitles.get(title)}`);
  seenTitles.set(title, unixRel);

  const description = extractAttr(html, /<meta\s+name="description"\s+content="([^"]*)"/iu);
  assert.ok(description && description.trim().length >= 4, `Missing/short description in ${unixRel}`);

  const canonical = extractAttr(html, /<link\s+rel="canonical"\s+href="([^"]+)"/iu);
  const expectedCanonical = expectedCanonicalForRelHtml(relHtml);
  assert.equal(canonical, expectedCanonical, `Canonical mismatch in ${unixRel}: ${canonical} !== ${expectedCanonical}`);

  const robotsMeta = extractAttr(html, /<meta\s+name="robots"\s+content="([^"]+)"/iu);
  if (isMirrorMode) {
    assert.equal(robotsMeta, 'noindex, follow', `Expected noindex, follow in mirror mode for ${unixRel}`);
    const refresh = extractAttr(html, /<meta\s+http-equiv="refresh"\s+content="([^"]+)"/iu);
    assert.equal(refresh, `0; url=${expectedCanonical}`, `Missing/invalid mirror refresh in ${unixRel}`);
  } else {
    assert.equal(robotsMeta, 'index, follow', `Expected index, follow in ${unixRel}`);
    assert.ok(!/(?:href|src)="\/VS2015-MCP\//iu.test(html), `Unexpected /VS2015-MCP/ prefix in ${unixRel}`);
  }

  const ogUrl = extractAttr(html, /<meta\s+property="og:url"\s+content="([^"]+)"/iu);
  assert.equal(ogUrl, expectedCanonical, `og:url mismatch in ${unixRel}`);

  const ogImage = extractAttr(html, /<meta\s+property="og:image"\s+content="([^"]+)"/iu);
  assert.ok(ogImage && ogImage.startsWith(`${canonicalOrigin}/`) && ogImage.endsWith('.png'), `Invalid og:image in ${unixRel}`);
  const ogImageFile = distFileForUrlPath(new URL(ogImage).pathname, false);
  assert.ok(existsSync(ogImageFile), `Missing og:image target ${ogImageFile} referenced in ${unixRel}`);

  const twitterCard = extractAttr(html, /<meta\s+name="twitter:card"\s+content="([^"]+)"/iu);
  assert.equal(twitterCard, 'summary_large_image', `Missing twitter:card in ${unixRel}`);

  for (const match of html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/giu)) {
    const href = decodeHtml(match[2]);
    assert.ok(href.startsWith(`${canonicalOrigin}/`), `Invalid hreflang URL in ${unixRel}: ${href}`);
    const targetFile = distFileForUrlPath(new URL(href).pathname, false);
    assert.ok(existsSync(targetFile), `Broken hreflang target ${href} in ${unixRel}`);
  }

  const jsonLdMatch = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/iu.exec(html);
  assert.ok(jsonLdMatch, `Missing JSON-LD in ${unixRel}`);
  const parsedJsonLd = JSON.parse(jsonLdMatch[1]);
  assert.ok(Array.isArray(parsedJsonLd['@graph']), `Expected @graph JSON-LD in ${unixRel}`);
  if (unixRel === 'index.html' || unixRel === 'en/index.html') {
    assert.ok(
      parsedJsonLd['@graph'].some((item) => item['@type'] === 'SoftwareApplication'),
      `Missing SoftwareApplication schema on ${unixRel}`,
    );
  }

  if (!isMirrorMode) {
    for (const match of html.matchAll(/\b(?:href|src)="(\/[^"]*)"/giu)) {
      const rawRef = decodeHtml(match[1]);
      if (rawRef.startsWith('//')) continue;
      const cleanRef = rawRef.split('#')[0].split('?')[0];
      if (!cleanRef) continue;
      const resolved = distFileForUrlPath(cleanRef, false);
      assert.ok(existsSync(resolved), `Broken internal reference "${rawRef}" in ${unixRel} -> ${resolved}`);
      checkedInternalLinks += 1;
    }
  }
}

console.log(
  JSON.stringify({
    mode: isMirrorMode ? 'mirror' : 'primary',
    canonicalOrigin,
    htmlPages: htmlFiles.length,
    sitemapUrls: sitemapLocs.length,
    checkedInternalLinks,
  }),
);
