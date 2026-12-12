const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const PIXEL = '1781270322968859';
const GTM = 'GTM-5DKM6WQS';
const skip = new Set(['node_modules', 'public', '.next', 'design', '.git', 'coverage']);

function htmlPages(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) htmlPages(abs, out);
    else if (entry.name.endsWith('.html')) out.push(abs);
  }
  return out;
}

test('public pages and the portal layout load the Meta Pixel and Google tag', () => {
  const pages = htmlPages(root);
  assert.ok(pages.length >= 10);
  for (const file of pages) {
    const html = fs.readFileSync(file, 'utf8');
    const label = path.relative(root, file);
    assert.match(html, new RegExp(PIXEL), label);
    assert.match(html, /connect\.facebook\.net\/en_US\/fbevents\.js/, label);
    assert.match(html, /fbq\('track', 'PageView'\)/, label);
    assert.match(html, new RegExp('googletagmanager\\.com/gtm\\.js\\?id=' + GTM), label);
    assert.match(html, /function gtag\(\)\{dataLayer\.push\(arguments\);\}/, label);
    assert.equal(html.split('fbq(\'init\'').length - 1, 1, label);
  }

  const layout = fs.readFileSync(path.join(root, 'app/layout.js'), 'utf8');
  assert.match(layout, new RegExp(PIXEL));
  assert.match(layout, new RegExp('gtm\\.js\\?id=' + GTM));
  assert.match(layout, /fbq\('track', 'PageView'\)/);
  assert.match(layout, /function gtag\(\)\{dataLayer\.push\(arguments\);\}/);
});

test('the content security policy allows the pixel and the Google tag to run', () => {
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  const rule = vercel.headers.find((item) => item.source === '/(.*)');
  const csp = rule.headers.find((item) => item.key === 'Content-Security-Policy').value;
  for (const host of [
    'https://connect.facebook.net',
    'https://www.facebook.com',
    'https://www.googletagmanager.com',
    'https://www.google-analytics.com',
    'https://*.analytics.google.com',
  ]) {
    assert.ok(csp.includes(host), host);
  }
});

test('the cookie and privacy notices name the pixel and the Google container', () => {
  const cookies = fs.readFileSync(path.join(root, 'cookies/index.html'), 'utf8');
  const privacy = fs.readFileSync(path.join(root, 'privacy/index.html'), 'utf8');
  for (const html of [cookies, privacy]) {
    assert.match(html, new RegExp(PIXEL));
    assert.match(html, new RegExp(GTM));
    assert.match(html, /12 December 2026/);
  }
  assert.doesNotMatch(cookies, /does not set an analytics cookie/);
  assert.doesNotMatch(cookies, /no tracker/);
  assert.doesNotMatch(privacy, /does not run analytics/);
});
