// Make small web previews from a sticker upload zip.
// Usage: node tools/make-previews.mjs <zip> <id> <file1.png> <file2.png> ...
//   -> site/img/<id>/cover.png (from main.png) and 01.png, 02.png ... (≤400px)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
// @napi-rs/canvas lives in a shared node_modules on this PC; override with CANVAS_MODULE.
const CANVAS = process.env.CANVAS_MODULE
  || path.join(os.homedir(), 'vocrehab-system', '도구', 'node_modules', '@napi-rs', 'canvas');
const { createCanvas, loadImage } = require(CANVAS);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX = 400;
const [zip, id, ...files] = process.argv.slice(2);
if (!zip || !id || !files.length) {
  console.error('usage: node tools/make-previews.mjs <zip> <id> <file.png>...');
  process.exit(2);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tflow-'));
execFileSync('unzip', ['-o', '-j', '-q', zip, 'main.png', ...files, '-d', tmp]);

const out = path.join(ROOT, 'site', 'img', id);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// Faint "© tflowpix" low over the drawing: visible on white fur and on clear background.
function watermark(ctx, w, h) {
  const size = Math.round(w * 0.055);
  ctx.save();
  ctx.font = `700 ${size}px "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.translate(w / 2, h * 0.78);
  ctx.rotate(-0.12);
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, size * 0.18);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.strokeText('© tflowpix', 0, 0);
  ctx.fillStyle = 'rgba(31,36,48,0.38)';
  ctx.fillText('© tflowpix', 0, 0);
  ctx.restore();
}

async function shrink(src, dest, mark = true) {
  const img = await loadImage(fs.readFileSync(src));
  const s = Math.min(1, MAX / Math.max(img.width, img.height));
  const w = Math.round(img.width * s), h = Math.round(img.height * s);
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  if (mark) watermark(ctx, w, h);
  fs.writeFileSync(dest, await c.encode('png'));
  console.log(path.relative(ROOT, dest), `${w}x${h}`);
}

// cover = site icon / share image, kept clean (240px, too small to reuse)
await shrink(path.join(tmp, 'main.png'), path.join(out, 'cover.png'), false);
for (const [i, f] of files.entries()) {
  await shrink(path.join(tmp, f), path.join(out, String(i + 1).padStart(2, '0') + '.png'));
}
fs.rmSync(tmp, { recursive: true, force: true });
