// Builds the Firebird concept demo into public/demos/firebird.
//
// Source: demos/firebird/source/*.dc.html, the page designs exported from the
// Claude design canvas. Each one holds a template, its styles and a Component
// class. This script splits each into plain files the strict content security
// policy allows (no inline scripts or styles):
//   <page>/index.html    the page shell, with the concept notice
//   assets/<page>.js     the template as JSON plus the page's Component class
//   assets/<page>.css    the page's own styles
// and copies the shared renderer, Preact and fonts CSS alongside.
//
// Run it after changing anything in demos/firebird: npm run demo:firebird
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { parse } from 'parse5';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'demos/firebird');
const out = join(root, 'public/demos/firebird');
const base = '/demos/firebird';
const caseStudy = '/projects/firebird-redesign';

// Design file name -> published page.
const pages = {
  Main: 'index',
  Bar: 'bar',
  Events: 'events',
  Shop: 'shop',
  BreweryShop: 'brewery-shop',
  PartyBeer: 'party-beer',
  About: 'about',
  Beer: 'beer',
};

// Images were uploads in the design canvas (/_blob/<id>); they now live in img/.
const images = new Map(
  readdirSync(join(out, 'img')).map((file) => [file.replace(/\.[a-z0-9]+$/, ''), file]),
);

function rewrite(text) {
  return text
    .replace(/\/_blob\/([0-9a-f]{32})/g, (match, id) => {
      const file = images.get(id);
      if (!file) throw new Error(`Missing image ${id}`);
      return `${base}/img/${file}`;
    })
    .replace(/\b([A-Za-z]+)\.dc\.html\b/g, (match, name) => {
      if (!(name in pages)) throw new Error(`Link to unknown page ${match}`);
      return pages[name] === 'index' ? `${base}/` : `${base}/${pages[name]}/`;
    });
}

const find = (node, test) => {
  if (test(node)) return node;
  for (const child of node.childNodes ?? []) {
    const hit = find(child, test);
    if (hit) return hit;
  }
  return null;
};
const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;
const textOf = (node) => (node.childNodes ?? []).map((c) => c.value ?? textOf(c)).join('');

// Template DOM -> compact JSON: strings for text, {t, a, c} for elements.
function toTree(node) {
  if (node.nodeName === '#text') return node.value.trim() === '' ? ' ' : node.value;
  if (node.nodeName.startsWith('#')) return null;
  const a = {};
  for (const { name, value } of node.attrs) a[name] = value;
  const children = node.nodeName === 'template' ? node.content.childNodes : node.childNodes;
  return { t: node.tagName, a, c: children.map(toTree).filter((c) => c !== null) };
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

mkdirSync(join(out, 'assets'), { recursive: true });

for (const [design, page] of Object.entries(pages)) {
  const html = rewrite(readFileSync(join(src, 'source', `${design}.dc.html`), 'utf8'));
  const doc = parse(html);
  const dc = find(doc, (n) => n.nodeName === 'x-dc');
  const script = find(doc, (n) => n.nodeName === 'script' && attr(n, 'type') === 'text/x-dc');
  if (!dc || !script) throw new Error(`${design}: no template or script found`);
  const title = textOf(find(doc, (n) => n.nodeName === 'title')).trim();
  const lang = attr(find(doc, (n) => n.nodeName === 'html'), 'lang') || 'en-GB';

  const helmet = dc.childNodes.find((n) => n.nodeName === 'helmet');
  const css = helmet
    ? helmet.childNodes.filter((n) => n.nodeName === 'style').map(textOf).join('\n')
    : '';
  const tree = dc.childNodes
    .filter((n) => n !== helmet)
    .map(toTree)
    .filter((n) => n !== null);
  while (tree.length && tree[0] === ' ') tree.shift();
  while (tree.length && tree[tree.length - 1] === ' ') tree.pop();

  const defaults = {};
  for (const [key, spec] of Object.entries(JSON.parse(attr(script, 'data-props') || '{}'))) {
    if (!key.startsWith('$') && spec && 'default' in spec) defaults[key] = spec.default;
  }

  writeFileSync(join(out, 'assets', `${page}.css`), css.trim() + '\n');
  writeFileSync(
    join(out, 'assets', `${page}.js`),
    `// Built from demos/firebird/source/${design}.dc.html by scripts/build-firebird.mjs. Do not edit.\n` +
      `FB.mount(${JSON.stringify(tree)}, function (DCLogic) {\n${textOf(script).trim()}\nreturn Component;\n}, ${JSON.stringify(defaults)});\n`,
  );
  const pageDir = page === 'index' ? out : join(out, page);
  mkdirSync(pageDir, { recursive: true });
  writeFileSync(
    join(pageDir, 'index.html'),
    `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} | Firebird website concept by Martyn East</title>
<meta name="description" content="A concept redesign of the Firebird Brewing Co. website by Martyn East. Not the official Firebird website.">
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${base}/assets/fonts.css">
<link rel="stylesheet" href="${base}/assets/concept.css">
<link rel="stylesheet" href="${base}/assets/${page}.css">
</head>
<body>
<div class="concept-bar" role="note">
<p><strong>Concept design.</strong> This is a redesign idea by Martyn East, not the official Firebird Brewing Co. website. Prices, dates and the shop are examples only, and nothing can be bought or booked here.</p>
<a href="${caseStudy}">About this project</a>
</div>
<div id="app"></div>
<noscript><p class="concept-noscript">This concept site needs JavaScript to show its pages.</p></noscript>
<div id="concept-toast" class="concept-toast" role="status" aria-live="polite" hidden></div>
<script src="${base}/assets/preact.min.js"></script>
<script src="${base}/assets/render.js"></script>
<script src="${base}/assets/${page}.js"></script>
</body>
</html>
`,
  );
  console.log(`${design}.dc.html -> ${page === 'index' ? '' : page + '/'}index.html`);
}

const require = createRequire(import.meta.url);
copyFileSync(join(dirname(require.resolve('preact')), 'preact.min.umd.js'), join(out, 'assets/preact.min.js'));
copyFileSync(join(src, 'render.js'), join(out, 'assets/render.js'));
copyFileSync(join(src, 'concept.css'), join(out, 'assets/concept.css'));
copyFileSync(join(src, 'fonts.css'), join(out, 'assets/fonts.css'));
