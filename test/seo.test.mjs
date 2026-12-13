import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const robots = readFileSync(resolve(root, 'robots.txt'), 'utf8');
const sitemap = readFileSync(resolve(root, 'sitemap.xml'), 'utf8');
const origin = 'https://nemvyra.com/';

test('SEO canonical and indexability refer only to the official domain', () => {
  assert.match(html, /<link rel="canonical" href="https:\/\/nemvyra\.com\/"/);
  assert.match(html, /<meta name="robots" content="index, follow, max-image-preview:large">/);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  assert.match(robots, /Sitemap: https:\/\/nemvyra\.com\/sitemap\.xml/);
  assert.match(sitemap, /<loc>https:\/\/nemvyra\.com\/<\/loc>/);
});

test('social sharing references the actual, checked-in brand image', () => {
  assert.match(html, /property="og:image" content="https:\/\/nemvyra\.com\/assets\/nemvyra-logo\.png"/);
  assert.match(html, /name="twitter:image" content="https:\/\/nemvyra\.com\/assets\/nemvyra-logo\.png"/);
  assert.ok(existsSync(resolve(root, 'assets/nemvyra-logo.png')));
});

test('structured organization and website identities agree with canonical URL', () => {
  const match = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/);
  assert.ok(match, 'expected a single JSON-LD graph');
  const data = JSON.parse(match[1]);
  assert.equal(data['@context'], 'https://schema.org');
  const organization = data['@graph'].find(item => item['@type'] === 'Organization');
  const website = data['@graph'].find(item => item['@type'] === 'WebSite');
  assert.equal(organization.name, 'Nemvyra');
  assert.equal(organization.url, origin);
  assert.equal(website.url, origin);
  assert.equal(website.publisher['@id'], organization['@id']);
});

test('SEO content correctly describes unreleased ELVEYRA and avoids unsupported VYRA claims', () => {
  assert.match(html, /Windows-native AI coding agent powered by SYVRA/);
  assert.match(html, /ELVEYRA is in development/);
  assert.doesNotMatch(html, /built on VYRA|own systems language/i);
  assert.match(html, /function send\(payload\)/, 'waitlist submission flow must remain present');
});
