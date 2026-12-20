import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(resolve(root,p),'utf8');
const routes = ['', 'products','elveyra','syvra','apps','games','tools','docs',
  'pricing','download','about','contact','security','privacy','account'];
const publicRoutes = routes.filter(route => route !== 'account');
const htmlAt = route => read(route ? route + '/index.html' : 'index.html');

test('every public platform route has bilingual content and SEO metadata', () => {
  for (const route of routes) {
    const html = htmlAt(route);
    assert.match(html, /<html lang="en" dir="ltr">/);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]{40,}"/);
    assert.match(html, /<link rel="canonical" href="https:\/\/nemvyra\.com\//);
    assert.equal((html.match(/rel="canonical"/g) || []).length,1,route);
    assert.match(html, /property="og:image"/);
    if (route) {
      const enStart = html.indexOf('<div data-locale="en"');
      const arStart = html.indexOf('<div data-locale="ar"');
      const mainEnd = html.indexOf('</main>', arStart);
      assert.ok(enStart >= 0 && arStart > enStart && mainEnd > arStart,route);
      const enBody = html.slice(enStart,arStart);
      const arBody = html.slice(arStart,mainEnd);
      assert.match(enBody, /<h1>[\s\S]*?<\/h1>/, route + ' EN hero');
      assert.match(arBody, /<h1>[\s\S]*?<\/h1>/, route + ' AR hero');
      assert.match(enBody, /<h2>[\s\S]*?<\/h2>/, route + ' EN body');
      assert.match(arBody, /<h2>[\s\S]*?<\/h2>/, route + ' AR body');
      assert.match(arBody, /[\u0621-\u064a]/,route + ' Arabic translation');
      assert.match(html, /data-locale="en" lang="en" dir="ltr"/, route);
      assert.match(html, /data-locale="ar" lang="ar" dir="rtl"/, route);
      assert.match(html, /<link rel="stylesheet" href="\/assets\/platform\.css">/, route);
      assert.match(html, /<script src="\/assets\/platform\.js" defer><\/script>/, route);
      assert.match(html, /<footer class="site-footer">/, route);
      assert.match(html, /<h1>[\s\S]*?<\/h1>/,route);
      assert.match(html, /<nav class="site-nav"/,route);
    }
    if (route === 'account') assert.match(html, /name="robots" content="noindex,follow"/);
    else assert.match(html, /name="robots" content="index,\s*follow,\s*max-image-preview:large"/);
    assert.doesNotMatch(html, /built on VYRA|own systems language/i,route);
  }
});

test('all internal HTML navigation targets have a real static page', () => {
  for (const route of routes) {
    const html = htmlAt(route);
    const urls = [...html.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
    for (const raw of urls) {
      if (!raw.startsWith('/')) continue;
      const path = raw.split('#')[0];
      const slug = path.replace(/^\/|\/$/g, '');
      const isAsset = /\.(?:css|js|png|jpe?g|svg|ico|webp)$/.test(slug);
      const target = isAsset ? resolve(root,slug)
        : slug ? resolve(root,slug,'index.html') : resolve(root,'index.html');
      assert.ok(existsSync(target),route + ': missing internal route ' + raw);
    }
  }
});

test('future products and inactive plans make no fake commercial promises', () => {
  for(const route of ['games','tools','download']){
    const html = htmlAt(route);
    assert.match(html, /Coming soon|Coming Soon|not publicly|not available|no public/i,route);
  }
  const prices = htmlAt('pricing');
  assert.match(prices, /No public prices or payment collection/);
  assert.match(prices, /No paid checkout available/);
  assert.doesNotMatch(prices, /stripe\.com|type="submit"/i);
});

test('account portal never pretends Google or email authentication is live', () => {
  const account = htmlAt('account');
  assert.match(account, /<meta name="robots" content="noindex,follow">/);
  assert.match(account, /Continue with Google · Coming soon/);
  assert.match(account, /Continue with email · Coming soon/);
  assert.equal((account.match(/class="signin-choice"[^>]+disabled/g) || []).length,4);
  assert.match(account, /No email or password is collected on this page/);
  assert.doesNotMatch(account, /<form|id_token|access_token|fetch\s*\(/);
});

test('published Tasbehati listing points to the verified Google Play package', () => {
  const apps = htmlAt('apps');
  assert.match(apps, /com\.tasbehati\.ai\.pr/);
  assert.doesNotMatch(apps, /com\.tasbeehati\.ai\.pr/);
  assert.match(apps, /rel="noopener noreferrer"/);
});

test('company email routes remain distinct and privacy copy discloses controls', () => {
  const contacts = htmlAt('contact');
  for(const email of ['contact@nemvyra.com','support@nemvyra.com','elveyra@nemvyra.com'])
    assert.ok(contacts.includes('mailto:'+email),email);
  const privacy = htmlAt('privacy');
  assert.match(privacy, /Cloudflare Turnstile/);
  assert.match(privacy, /rate-limiting records/);
  assert.match(privacy, /request removal/);
});

test('sitemap only lists published pages and robots blocks unfinished auth', () => {
  const sitemap = read('sitemap.xml');
  const robots = read('robots.txt');
  for(const route of publicRoutes){
    const loc = '<loc>https://nemvyra.com/' + (route ? route + '/' : '') + '</loc>';
    assert.ok(sitemap.includes(loc),route);
  }
  assert.doesNotMatch(sitemap, /nemvyra\.com\/account\//);
  assert.match(robots, /Disallow: \/account\//);
});

test('theme and locale are lightweight and never collect credentials', () => {
  const js = read('assets/platform.js');
  const css = read('assets/platform.css');
  assert.match(js,/validLang\(storedLanguage\)/);
  assert.match(js,/data-theme-toggle/);
  assert.match(js,/data-lang-toggle/);
  assert.match(css,/html\[data-theme=light\]/);
  assert.match(css,/@media\(max-width:620px\)/);
  assert.match(css, /:focus-visible/);
  assert.doesNotMatch(js, /fetch\(|XMLHttpRequest|sendBeacon|password|api_key|oauth_token/i);
});

test('portfolio homepage provides company navigation and does not collect emails', () => {
  const home=htmlAt('');
  assert.doesNotMatch(home,/waitlist|turnstile|<form|type="email"/i);
  for(const href of ['#products','/apps/','/docs/','/account/','/privacy/','/security/','mailto:contact@nemvyra.com'])assert.ok(home.includes('href="'+href+'"'),href);
  for(const id of ['products','studio','contact'])assert.ok(home.includes('id="'+id+'"'),id);
  assert.match(home,/data-theme-toggle/);
  assert.match(home,/data-lang-toggle/);
  assert.match(home,/data-locale="en" lang="en" dir="ltr"/);
  assert.match(home,/data-locale="ar" lang="ar" dir="rtl"/);
});

test('homepage and footer localize their main links through the shared platform runtime', () => {
  const home=htmlAt('');
  const footer=home.split('<footer class="site-footer">')[1].split('</footer>')[0];
  for(const word of ['الحساب','الخصوصية','الأمان','تواصل','Account','Privacy','Security','Contact'])assert.ok(footer.includes(word),word);
  const js=read('assets/platform.js');
  assert.match(js,/nemvyra-lang/);
  assert.match(js,/root\.dir = lang === 'ar' \? 'rtl' : 'ltr'/);
  assert.match(home,/تسبيحاتي/);
  assert.match(home,/Careful software for/);
});
