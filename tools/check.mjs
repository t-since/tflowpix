// Site checks. Run: node tools/check.mjs   (exit 1 on any failure)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const fails = [];
const ok = [];
const check = (name, cond, detail = '') => (cond ? ok : fails).push(name + (cond || !detail ? '' : ` — ${detail}`));

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

// --- data ---
const worksFile = path.join(SITE, 'works.js');
check('works.js exists', fs.existsSync(worksFile));
let data = null;
if (fs.existsSync(worksFile)) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(worksFile, 'utf8'), ctx);
  data = ctx.window.TFLOW_WORKS;
  check('TFLOW_WORKS defined', !!data);
}
if (data) {
  const ids = new Set(data.platforms.map((p) => p.id));
  check('three platforms ogq/line/adobe', ['ogq', 'line', 'adobe'].every((i) => ids.has(i)));
  for (const c of data.channels || []) {
    check(`channel ${c.id}: youtube url`, /^https:\/\/www\.youtube\.com\/@/.test(c.url), c.url);
    if (c.avatar) check(`channel ${c.id}: avatar exists`, fs.existsSync(path.join(SITE, c.avatar)), c.avatar);
  }
  check('two channels', (data.channels || []).length === 2);
  for (const v of data.videos || []) check(`video ${v.id}: id looks right`, /^[\w-]{11}$/.test(v.id));
  check('at least one video', (data.videos || []).length > 0);
  for (const w of data.works) {
    check(`${w.id}: known platform`, ids.has(w.platform), w.platform);
    for (const rel of [w.cover, ...w.previews]) {
      const f = path.join(SITE, rel);
      const exists = fs.existsSync(f);
      check(`${rel} exists`, exists);
      if (exists) {
        const { w: W, h: H } = pngSize(f);
        check(`${rel} ≤400px`, Math.max(W, H) <= 400, `${W}x${H}`);
      }
    }
  }
}

// --- no big / original files in site ---
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
if (fs.existsSync(SITE)) {
  for (const f of walk(SITE)) {
    const kb = fs.statSync(f).size / 1024;
    check(`${path.relative(SITE, f)} ≤300KB`, kb <= 300, `${kb.toFixed(0)}KB`);
    check(`${path.relative(SITE, f)} not a zip`, !f.endsWith('.zip'));
  }
}

// --- page ---
const indexFile = path.join(SITE, 'index.html');
if (process.argv.includes('--page') || fs.existsSync(indexFile)) {
  check('index.html exists', fs.existsSync(indexFile));
  if (fs.existsSync(indexFile)) {
    const html = fs.readFileSync(indexFile, 'utf8');
    for (const id of ['motion', 'work', 'shop', 'channels', 'contact']) check(`section #${id}`, html.includes(`id="${id}"`));
    for (const f of ['img/brand/mark.svg', 'img/brand/icon.svg', 'img/brand/og.jpg']) check(`${f} exists`, fs.existsSync(path.join(SITE, f)));
    const iw = html.indexOf('src="works.js"'), ia = html.indexOf('src="app.js"');
    check('works.js loaded before app.js', iw > -1 && ia > iw);
    check('mailto contact', html.includes('mailto:tflowpix@gmail.com'));
    check('lang="en"', html.includes('lang="en"'));
    const all = html + fs.readFileSync(path.join(SITE, 'style.css'), 'utf8') + fs.readFileSync(path.join(SITE, 'app.js'), 'utf8');
    check('no external fonts/trackers', !/fonts\.googleapis|googletagmanager|google-analytics|https?:\/\/[^"'\s]*\.(js|css)/.test(all));
    check('no fetch() (works from file://)', !/fetch\(/.test(all));
  }
}

for (const o of ok) console.log('  ok  ', o);
for (const f of fails) console.log('  FAIL', f);
console.log(`\n${ok.length} ok, ${fails.length} failed`);
process.exit(fails.length ? 1 : 0);
