/**
 * Renders the Lifted Stack app icon, adaptive-icon layers, monochrome icon and splash image
 * from SVG into assets/images, using headless Chrome (no npm dependency).
 *
 * Run: node scripts/brand/render-icons.mjs
 * The SVG sources are also written to assets/brand/ for reference and design tools.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const IMAGES = join(ROOT, 'assets/images');
const BRAND = join(ROOT, 'assets/brand');
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

// Keep in sync with src/theme/brand.ts.
const MINT = '#6FE0CF';
const SIDE_LEFT = '#3BAE9E';
const SIDE_RIGHT = '#2F8F82';
const GROUND_TOP = '#123330';
const GROUND_BOTTOM = '#081211';
/** Ground colour behind the plates (60% down the tile gradient) used for the solid tiers. */
const GROUND_MID = '#0C1F1D';
/** Splash background from app.json. */
const SPLASH_GROUND = '#0A0A0C';

/** Hex colour `a` of the way from `under` to `over` (opaque stand-in for alpha). */
function mix(over, under, a) {
  const ch = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const out = [0, 1, 2].map((i) => Math.round(ch(over, i) * a + ch(under, i) * (1 - a)));
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/** Faces of each plate tier (bottom, middle, top), solid so lower plates are hidden cleanly. */
function tiers(ground) {
  return [0.38, 0.68, 1].map((a) => [MINT, SIDE_LEFT, SIDE_RIGHT].map((c) => mix(c, ground, a)));
}

/** Outline of the plate whose top face is centred on `cy`. */
const silhouette = (cy) => `M32 ${cy} L54 ${cy - 12} L76 ${cy} L76 ${cy + 4} L54 ${cy + 16} L32 ${cy + 4} Z`;

/** One isometric plate on the 108-unit adaptive grid, `cy` = centre of its top face. */
function plate(cy, [top, left, right], extra = '') {
  return `<g ${extra}>
    <path d="M32 ${cy} L54 ${cy + 12} L54 ${cy + 16} L32 ${cy + 4} Z" fill="${left}"/>
    <path d="M54 ${cy + 12} L76 ${cy} L76 ${cy + 4} L54 ${cy + 16} Z" fill="${right}"/>
    <path d="M54 ${cy - 12} L76 ${cy} L54 ${cy + 12} L32 ${cy} Z" fill="${top}"/>
  </g>`;
}

/** Top-face centres of the bottom, middle and (lifted) top plate. */
const PLATES = [69, 58, 37];

/** The three plates drawn over `ground`; `glow` adds the light under the lifted plate. */
function mark({ ground, glow = true }) {
  const t = tiers(ground);
  return `<defs><radialGradient id="glow"><stop offset="0" stop-color="${MINT}" stop-opacity=".55"/>
      <stop offset="1" stop-color="${MINT}" stop-opacity="0"/></radialGradient></defs>
    ${plate(PLATES[0], t[0])}
    ${plate(PLATES[1], t[1])}
    ${glow ? `<ellipse cx="54" cy="50" rx="24" ry="8" fill="url(#glow)"/>` : ''}
    ${plate(PLATES[2], t[2])}`;
}

/**
 * Single-colour mark for Android themed icons. The launcher tints by alpha, so lower plates
 * use opacity and are masked (with a hairline gap) where the plate above covers them.
 */
function monoMark() {
  const masked = (i, opacity) => `<mask id="m${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="108" height="108">
      <rect width="108" height="108" fill="#fff"/>
      <path d="${silhouette(PLATES[i + 1])}" fill="#000" stroke="#000" stroke-width="2.4" stroke-linejoin="round"/>
    </mask>${plate(PLATES[i], ['#fff', '#fff', '#fff'], `mask="url(#m${i})" opacity="${opacity}"`)}`;
  return `${masked(0, 0.4)}${masked(1, 0.7)}${plate(PLATES[2], ['#fff', '#fff', '#fff'])}`;
}

const ground = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${GROUND_TOP}"/><stop offset="1" stop-color="${GROUND_BOTTOM}"/></linearGradient></defs>
  <rect width="108" height="108" fill="url(#g)"/>`;

const svg = (px, viewBox, body, h = px) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${h}" viewBox="${viewBox}">${body}</svg>`;

// The splash crops tightly to the plates so `imageWidth` in app.json sizes the mark itself.
const SPLASH_BOX = { x: 30, y: 23, w: 48, h: 64 };
const SPLASH_W = 456;

const outputs = [
  { file: 'icon.png', px: 1024, svg: svg(1024, '0 0 108 108', ground + mark({ ground: GROUND_MID })) },
  { file: 'android-icon-background.png', px: 1024, svg: svg(1024, '0 0 108 108', ground) },
  { file: 'android-icon-foreground.png', px: 1024, svg: svg(1024, '0 0 108 108', mark({ ground: GROUND_MID })) },
  { file: 'android-icon-monochrome.png', px: 1024, svg: svg(1024, '0 0 108 108', monoMark()) },
  {
    file: 'splash-icon.png',
    px: SPLASH_W,
    h: Math.round((SPLASH_W * SPLASH_BOX.h) / SPLASH_BOX.w),
    svg: svg(
      SPLASH_W,
      `${SPLASH_BOX.x} ${SPLASH_BOX.y} ${SPLASH_BOX.w} ${SPLASH_BOX.h}`,
      mark({ ground: SPLASH_GROUND, glow: false }),
      Math.round((SPLASH_W * SPLASH_BOX.h) / SPLASH_BOX.w),
    ),
  },
];

mkdirSync(BRAND, { recursive: true });
const work = mkdtempSync(join(tmpdir(), 'pandora-brand-'));

for (const o of outputs) {
  const name = o.file.replace('.png', '');
  writeFileSync(join(BRAND, `${name}.svg`), o.svg);
  const html = join(work, `${name}.html`);
  writeFileSync(html, `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block}</style>${o.svg}`);
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--default-background-color=00000000',
    `--window-size=${o.px},${o.h ?? o.px}`,
    `--screenshot=${join(IMAGES, o.file)}`,
    `file://${html}`,
  ], { stdio: 'ignore' });
  console.log(`wrote assets/images/${o.file}`);
}
