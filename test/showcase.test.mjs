import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(projectRoot, 'index.html'), 'utf8');

test('desktop and Android products have bilingual descriptions and clear availability',()=>{
  for(const locale of ['en','ar']){
    const start=html.indexOf(`<div data-locale="${locale}"`);
    const end=html.indexOf(locale==='en'?'<div data-locale="ar"':'</main>',start);
    const body=html.slice(start,end);
    assert.match(body,/Arcforge/,locale);
    assert.match(body,/SYVRA/,locale);
    assert.match(body,/Tasbehati|تسبيحاتي/,locale);
    assert.match(body,/Private preview|معاينة خاصة/,locale);
    assert.match(body,/Google Play/,locale);
    assert.match(body,/href="\/apps\/"/,locale);
  }
});

test('portfolio uses real checked-in Tasbehati screenshots with dimensions and alt text',()=>{
  for(const file of ['tasbehati-screen-1.jpg','tasbehati-screen-2.jpg','tasbehati-screen-3.jpg']){
    assert.ok(existsSync(resolve(projectRoot,'assets/product',file)),file);
    assert.ok(html.includes('/assets/product/'+file),file);
  }
  assert.match(html,/real screenshots from the published Google Play listing/);
  assert.match(html,/لقطات حقيقية من صفحة التطبيق المنشورة/);
  assert.match(html,/width="296" height="592" loading="lazy" alt="Tasbehati counter screen in Arabic"/);
});

test('Arcforge visuals are labelled diagrams rather than fake product screenshots',()=>{
  assert.match(html,/Catalog contract diagram — not a live availability claim/);
  assert.match(html,/رسم لتوضيح العقد — وليس إثبات توفر مباشر/);
  assert.doesNotMatch(html,/Arcforge screenshot|لقطة Arcforge/i);
});

test('mobile and reduced motion layouts are provided',()=>{
  const css=readFileSync(resolve(projectRoot,'assets/platform.css'),'utf8');
  assert.match(css,/@media\(max-width:620px\)/);
  assert.match(css,/\.portfolio-card\{grid-template-columns:1fr/);
  assert.match(css,/prefers-reduced-motion:reduce/);
});

test('the portfolio does not submit visitor information',()=>{
  assert.doesNotMatch(html,/fetch\(|XMLHttpRequest|turnstile|type="email"|<form/i);
  assert.match(html,/mailto:contact@nemvyra.com/);
});

test('studio shows actual project status without a fabricated release',()=>{
  assert.match(html,/acceptance in progress|الاختبارات مستمرة/);
  assert.match(html,/Private preview|معاينة خاصة/);
  assert.match(html,/https:\/\/nemvyra\.com\//);
  assert.doesNotMatch(html,/download now|start free trial|own systems language/i);
});
