import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(projectRoot, 'index.html'), 'utf8');

test('workbench concept and engineering workflow exist in English and Arabic', () => {
  for (const lang of ['en', 'ar']) {
    assert.match(html, new RegExp('id="lang-' + lang + '"'));
    assert.match(html, new RegExp('id="preview-' + lang + '"'));
    assert.match(html, new RegExp('id="workflow-' + lang + '"'));
    assert.match(html, new RegExp('id="waitlist-' + lang + '"'));
  }
  assert.match(html, /ILLUSTRATIVE CONCEPT/);
  assert.match(html, /Not a product screenshot or a live task recording/);
  assert.match(html, /not a claim that every step has passed final release testing/);
});

test('responsive product showcase includes navigation and compact layout rules', () => {
  assert.match(html, /class="site-nav"/);
  assert.match(html, /data-target-en="preview-en" data-target-ar="preview-ar"/);
  assert.match(html, /querySelectorAll\('\.site-nav a, \.site-account'\)/);
  assert.match(html, /@media\(max-width:650px\)/);
  assert.match(html, /grid-template-columns:minmax\(0,1fr\)/);
});

test('existing real D1/Turnstile waitlist remains the only signup path', () => {
  assert.equal((html.match(/class="wl" data-lang=/g) || []).length, 2);
  assert.equal((html.match(/data-sitekey=/g) || []).length, 2);
  assert.match(html, /return fetch\(API, \{/);
  assert.match(html, /body: JSON\.stringify\(payload\)/);
  assert.match(html, /window\.turnstile\.reset\(\)/);
  assert.doesNotMatch(html, /account\.nemvyra\.com|api\.nemvyra\.com/);
});

test('showcase avoids fabricating live claims and retains official identity', () => {
  assert.match(html, /Nemvyra is building ELVEYRA/);
  assert.match(html, /powered by SYVRA/i);
  assert.match(html, /There is no download, no beta and no release date/);
  assert.match(html, /https:\/\/nemvyra\.com\//);
  assert.doesNotMatch(html, /#[aA]78[bB][fF][aA]/);
});
