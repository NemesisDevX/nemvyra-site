import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(projectRoot, 'index.html'), 'utf8');

test('desktop and Android products have bilingual descriptions and clear availability',()=>{
  const cards=html.match(/<article>[\s\S]*?<\/article>/g);
  assert.equal(cards.length,2);
  for(const card of cards){
    assert.match(card,/<p lang="en">[^<]{40,}/);
    assert.match(card,/<p lang="ar">[\u0600-\u06FF][^<]{25,}/);
  }
  assert.match(cards[0],/Arcforge/);
  assert.match(cards[0],/SYVRA/);
  assert.match(cards[0],/معاينة خاصة/);
  assert.match(cards[1],/Tasbehati/);
  assert.match(cards[1],/تسبيحاتي/);
  assert.match(cards[1],/href="\/apps\/"/);
});
test('mobile and reduced motion layouts are provided',()=>{
  assert.match(html,/@media\(max-width:740px\)/);
  assert.match(html,/grid-template-columns:1fr}/);
  assert.match(html,/prefers-reduced-motion:reduce/);
});
test('the portfolio does not submit visitor information',()=>{
  assert.doesNotMatch(html,/fetch\(|XMLHttpRequest|turnstile|type="email"|<form/i);
  assert.match(html,/mailto:contact@nemvyra.com/);
});
test('studio shows its actual projects without a fabricated release',()=>{
  assert.match(html,/still in development/);
  assert.match(html,/Private preview/);
  assert.match(html,/https:\/\/nemvyra\.com\//);
  assert.doesNotMatch(html,/download now|start free trial|own systems language/i);
});
