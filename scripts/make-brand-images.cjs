/*
  Redraws the image files in public/ that show the parachute:
    favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png,
    icon-maskable-512.png and og-image.png (the picture shown when the site is shared in a link).

  Run it after changing the parachute drawing in src/components/Parachute.jsx, so the files outside
  the app match what the app shows:

      node scripts/make-brand-images.cjs

  It needs Playwright (a tool that drives a real browser to take the pictures). Playwright is not
  one of this project's dependencies; install it once with `npm install --no-save playwright` and
  `npx playwright install chromium` if the command above cannot find it.

  The shapes and colours below repeat src/components/Parachute.jsx. Keep the two in step.
*/
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const PUBLIC = path.join(__dirname, '..', 'public');
const FONTS = path.join(__dirname, '..', 'src', 'fonts');
const CHUTE = { pink: '#FF4FA3', paper: '#F7F6FF', lilac: '#B9A6FF', ice: '#8FE3FF', lime: '#C6F432' };
const MARK_GORES = [CHUTE.pink, CHUTE.paper, CHUTE.lime, CHUTE.lilac];
const FIGURE_GORES = [CHUTE.pink, CHUTE.paper, CHUTE.lilac, CHUTE.ice, CHUTE.lime, CHUTE.pink, CHUTE.paper, CHUTE.lilac];
const NIGHT = '#0F0B3C';

function gores(colours, { apexX, apexY, hemY, stops }) {
  const n = colours.length, left = stops[0], right = stops[n], far = (right - left) * 0.25;
  return colours.map((fill, i) => {
    const a = stops[i], b = stops[i + 1];
    let points = `${apexX},${apexY} ${a},${hemY} ${b},${hemY}`;
    if (i === 0) points = `${apexX},${apexY} ${left - far},${apexY} ${left - far},${hemY} ${b},${hemY}`;
    if (i === n - 1) points = `${apexX},${apexY} ${right + far},${apexY} ${right + far},${hemY} ${a},${hemY}`;
    return `<polygon points="${points}" fill="${fill}"/>`;
  }).join('');
}

/* ── The logo ── */
const MARK_DOME = 'M2 18 C2 8 10 2 20 2 C30 2 38 8 38 18 Q33.5 15 29 18 Q24.5 15 20 18 Q15.5 15 11 18 Q6.5 15 2 18Z';
const mark = (ink, id = 'c') => `<defs><clipPath id="${id}"><path d="${MARK_DOME}"/></clipPath></defs><g clip-path="url(#${id})">${gores(MARK_GORES, { apexX: 20, apexY: -12, hemY: 20, stops: [0, 11, 20, 29, 40] })}</g><path d="M2 18 L20 33 L38 18 M11 18 L20 33 L29 18" stroke="${ink}" stroke-width="1.2" fill="none" opacity=".65"/><circle cx="20" cy="35" r="3" fill="${ink}"/>`;
// A 64 x 64 tile. `corner` rounds it (browser tabs); `scale` shrinks the logo for "maskable" icons, which phones crop.
const tile = ({ corner = 14, scale = 1.2 }) => {
  const at = (64 - 40 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${corner}" fill="${NIGHT}"/><g transform="translate(${at} ${at}) scale(${scale})">${mark(CHUTE.paper)}</g></svg>`;
};

/* ── The large parachute and its person ── */
const FIGURE_DOME = 'M0 130 C0 52 88 0 200 0 C312 0 400 52 400 130 Q375 112 350 130 Q325 112 300 130 Q275 112 250 130 Q225 112 200 130 Q175 112 150 130 Q125 112 100 130 Q75 112 50 130 Q25 112 0 130Z';
const FIGURE_HEM = 'M0 130 Q25 112 50 130 Q75 112 100 130 Q125 112 150 130 Q175 112 200 130 Q225 112 250 130 Q275 112 300 130 Q325 112 350 130 Q375 112 400 130';
const STRINGS = [[0, 187, 353], [50, 188, 353], [100, 188, 352], [150, 189, 352], [250, 211, 352], [300, 212, 352], [350, 212, 353], [400, 213, 353]];
const figure = (ink) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 440 460" style="overflow:visible;display:block;width:100%">
<defs><clipPath id="dome"><path d="${FIGURE_DOME}"/></clipPath><radialGradient id="shade" cx="34%" cy="18%" r="85%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".38"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#0F0B3C" stop-opacity=".32"/></radialGradient></defs>
<g stroke="${ink}" stroke-width="1.6" opacity=".6">${STRINGS.map(([x, x2, y2]) => `<line x1="${x}" y1="130" x2="${x2}" y2="${y2}"/>`).join('')}</g>
<g clip-path="url(#dome)">${gores(FIGURE_GORES, { apexX: 200, apexY: -90, hemY: 140, stops: [0, 50, 100, 150, 200, 250, 300, 350, 400] })}<rect x="-10" y="-10" width="420" height="160" fill="url(#shade)"/></g>
<path d="${FIGURE_HEM}" fill="none" stroke="#0F0B3C" stroke-opacity=".18" stroke-width="2"/>
<path d="M188 352 L176 330 M212 352 L224 330" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
<circle cx="200" cy="334" r="11" fill="${ink}"/>
<rect x="187" y="347" width="26" height="42" rx="13" fill="${CHUTE.pink}"/>
<path d="M195 386 L189 414 M205 386 L212 413" stroke="${ink}" stroke-width="5" stroke-linecap="round"/></svg>`;

/* ── The share image, 1200 x 630 ── */
const font = (file) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(FONTS, file)).toString('base64');
const BANDS = [['#0F0B3C', 13], ['#140F4A', 13], ['#1A1760', 14], ['#212177', 14], ['#282D90', 15], ['#2F3AAA', 15], ['#3647C2', 16]];
const shareImage = () => `<!doctype html><html><head><style>
@font-face{font-family:'Funnel Display';font-weight:300 800;src:url(${font('funnel-display-latin-wght-normal.woff2')}) format('woff2')}
@font-face{font-family:'Funnel Sans';font-weight:300 800;src:url(${font('funnel-sans-latin-wght-normal.woff2')}) format('woff2')}
html,body{margin:0}
body{width:1200px;height:630px;position:relative;overflow:hidden;color:#F7F6FF;-webkit-font-smoothing:antialiased}
.sky{position:absolute;inset:0;display:flex;flex-direction:column}
.logo{position:absolute;left:73px;top:62px;display:flex;align-items:center;gap:15px;font:650 33px 'Funnel Display'}
h1{position:absolute;left:73px;top:179px;margin:0;font:700 75px/.985 'Funnel Display';letter-spacing:-0.022em}
.url{position:absolute;left:73px;top:539px;font:400 25.5px 'Funnel Sans';color:rgba(247,246,255,.84)}
.chute{position:absolute;left:734px;top:92px;width:400px}
</style></head><body>
<div class="sky">${BANDS.map(([c, f]) => `<div style="flex:${f} 1 0;background:${c}"></div>`).join('')}</div>
<div class="logo"><svg width="44" height="44" viewBox="0 0 40 40">${mark(CHUTE.paper, 'm')}</svg>Parachute</div>
<h1>Before you<br>sign anything,<br>find out what<br>you’re owed.</h1>
<div class="url">useparachute.ca</div>
<div class="chute">${figure(CHUTE.paper)}</div>
</body></html>`;

// A .ico file is a small index followed by ordinary PNG pictures.
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at); head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4); head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8); head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.data)]);
}

(async () => {
  const browser = await chromium.launch();
  const snap = async (html, width, height, transparent) => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    const data = await page.screenshot({ omitBackground: !!transparent, type: 'png' });
    await page.close();
    return data;
  };
  const asPage = (svg, size) => `<html><body style="margin:0">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`;
  const out = (name, data) => { fs.writeFileSync(path.join(PUBLIC, name), data); console.log('wrote public/' + name); };

  const rounded = tile({});
  out('favicon.svg', rounded + '\n');
  out('favicon.ico', ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await snap(asPage(rounded, size), size, size, true) })))));
  out('icon-192.png', await snap(asPage(rounded, 192), 192, 192, true));
  out('icon-512.png', await snap(asPage(rounded, 512), 512, 512, true));
  out('apple-touch-icon.png', await snap(asPage(tile({ corner: 0 }), 180), 180, 180));
  out('icon-maskable-512.png', await snap(asPage(tile({ corner: 0, scale: 0.9 }), 512), 512, 512));
  out('og-image.png', await snap(shareImage(), 1200, 630));
  await browser.close();
})();
