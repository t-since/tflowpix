// tflowpix logo pack: transparent SVG (text converted to outlines) + PNG.
// Usage: node tools/make-logos.cjs <out-dir> <opentype.js module dir> <canvas module dir>
// Font: Pretendard (SIL Open Font License) — ExtraBold for the name, SemiBold for the tagline.
const fs = require('fs');
const path = require('path');
const os = require('os');

const [outDir, otDir, canvasDir] = process.argv.slice(2);
if (!outDir || !otDir) { console.error('usage: node tools/make-logos.cjs <out> <opentype dir> [canvas dir]'); process.exit(2); }
const opentype = require(otDir);
const FONTS = path.join(os.homedir(), 'AppData', 'Local', 'Microsoft', 'Windows', 'Fonts');
const bold = opentype.loadSync(path.join(FONTS, 'Pretendard-ExtraBold.otf'));
const semi = opentype.loadSync(path.join(FONTS, 'Pretendard-SemiBold.ttf'));

const NAVY = '#0F172A', WHITE = '#FFFFFF';
const GRAD = `<linearGradient id="tfp-g" x1="8" y1="64" x2="108" y2="28" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#3B5BDB"/><stop offset=".40" stop-color="#00E5FF"/>
      <stop offset=".70" stop-color="#8B5CF6"/><stop offset="1" stop-color="#FF4E88"/>
    </linearGradient>`;
const RIBBON = 'M8 19 H40 Q49 19 45 28 C38 43 22 60 27 69 C32 78 48 72 57 58 C67 42 78 25 93 25 C106 25 110 41 101 51 C93 60 76 58 66 49';

// mark in a 0..120 x 0..84 box. mono = one colour for everything.
function mark(mono) {
  const s = mono || 'url(#tfp-g)';
  const px = mono ? [mono, mono, mono, mono] : ['#2F8CFF', '#FF4E88', '#8B5CF6', '#8B5CF6'];
  return `<path d="${RIBBON}" fill="none" stroke="${s}" stroke-width="12" stroke-linecap="butt" stroke-linejoin="round"/>
    <rect x="103" y="6" width="6" height="6" rx="1" fill="${px[0]}"/>
    <rect x="112" y="13" width="5" height="5" rx="1" fill="${px[1]}"/>
    <rect x="97" y="13" width="4" height="4" rx=".8" fill="${px[2]}"/>
    <rect x="113" y="3" width="3.5" height="3.5" rx=".7" fill="${px[3]}" opacity=".7"/>`;
}

// text -> path data, with optional extra letter spacing (in font units of size)
function textPath(font, str, x, y, size, tracking = 0) {
  let d = '', cx = x;
  for (const ch of str) {
    const g = font.charToGlyph(ch);
    d += g.getPath(cx, y, size).toPathData(2);
    cx += (g.advanceWidth / font.unitsPerEm) * size + tracking;
  }
  return { d, width: cx - x - tracking };
}

function svg(w, h, body, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" width="${(w * 4).toFixed(0)}" height="${(h * 4).toFixed(0)}">
  <title>tflowpix</title>
  ${defs ? `<defs>${defs}</defs>` : ''}
  ${body}
</svg>
`;
}

const files = {};
// 1) mark only (tight box 8..118 x 3..77 -> pad 4)
const MB = { x: 4, y: 0, w: 118, h: 80 };
const markSvg = (mono) => svg(MB.w, MB.h, `<g transform="translate(${-MB.x} ${-MB.y})">${mark(mono)}</g>`, mono ? '' : GRAD);
files['tflowpix-mark.svg'] = markSvg(null);
files['tflowpix-mark-navy.svg'] = markSvg(NAVY);
files['tflowpix-mark-white.svg'] = markSvg(WHITE);

// 2) horizontal: mark + name.  name cap/x-height sits inside the mark height.
const NAME_SIZE = 74, NAME_X = 128, NAME_BASE = 66;
const name = textPath(bold, 'tflowpix', NAME_X, NAME_BASE, NAME_SIZE, -1.2);
const HW = NAME_X + name.width + 4 - MB.x, HH = 84;
const horiz = (markMono, textFill) => svg(HW, HH,
  `<g transform="translate(${-MB.x} 0)">${mark(markMono)}<path d="${name.d}" fill="${textFill}"/></g>`, markMono ? '' : GRAD);
files['tflowpix-logo.svg'] = horiz(null, NAVY);               // light backgrounds
files['tflowpix-logo-white-text.svg'] = horiz(null, WHITE);    // dark backgrounds
files['tflowpix-logo-navy.svg'] = horiz(NAVY, NAVY);            // one colour
files['tflowpix-logo-white.svg'] = horiz(WHITE, WHITE);         // one colour, dark

// 3) horizontal + tagline
const TAG = 'VISUALS  •  MOTION  •  AI';
const tag = textPath(semi, TAG, NAME_X + 3, 104, 15, 2.6);
const TW = Math.max(HW, NAME_X + 3 + tag.width + 4 - MB.x), TH = 112;
function tagLine(textFill, dotFill) {
  // draw dots in pink, letters in text colour
  let d = '', dDots = '', cx = NAME_X + 3;
  for (const ch of TAG) {
    const g = semi.charToGlyph(ch);
    const p = g.getPath(cx, 104, 15).toPathData(2);
    if (ch === '•') dDots += p; else d += p;
    cx += (g.advanceWidth / semi.unitsPerEm) * 15 + 2.6;
  }
  return `<path d="${d}" fill="${textFill}"/><path d="${dDots}" fill="${dotFill}"/>`;
}
const withTag = (markMono, textFill, tagFill, dotFill) => svg(TW, TH,
  `<g transform="translate(${-MB.x} 0)">${mark(markMono)}<path d="${name.d}" fill="${textFill}"/>${tagLine(tagFill, dotFill)}</g>`, markMono ? '' : GRAD);
files['tflowpix-logo-tagline.svg'] = withTag(null, NAVY, NAVY, '#FF4E88');
files['tflowpix-logo-tagline-white-text.svg'] = withTag(null, WHITE, '#00E5FF', '#FF4E88');

// 4) app icon: mark on navy circle (this one has a background by design)
files['tflowpix-icon-circle.svg'] = svg(120, 120,
  `<circle cx="60" cy="60" r="60" fill="${NAVY}"/><g transform="translate(13 22) scale(.78)">${mark(null)}</g>`, GRAD);

fs.mkdirSync(path.join(outDir, 'svg'), { recursive: true });
for (const [f, s] of Object.entries(files)) fs.writeFileSync(path.join(outDir, 'svg', f), s);
console.log('svg:', Object.keys(files).length);

// PNG copies (transparent), 2000px wide (icon 1024)
if (canvasDir) {
  const { createCanvas, loadImage } = require(canvasDir);
  fs.mkdirSync(path.join(outDir, 'png'), { recursive: true });
  (async () => {
    for (const [f, s] of Object.entries(files)) {
      const vb = s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
      const w = +vb[1], h = +vb[2];
      const W = f.includes('icon') ? 1024 : 2000, H = Math.round(W * h / w);
      const sized = s.replace(/width="\d+" height="\d+"/, `width="${W}" height="${H}"`);
      const img = await loadImage(Buffer.from(sized));
      const c = createCanvas(W, H);
      c.getContext('2d').drawImage(img, 0, 0, W, H);
      fs.writeFileSync(path.join(outDir, 'png', f.replace('.svg', '.png')), c.toBuffer('image/png'));
    }
    console.log('png:', Object.keys(files).length);
  })();
}
