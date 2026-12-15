/*
  The parachute, drawn in one place so every screen shows the same one.

    ParachuteMark    the small logo beside the word "Parachute"
    ParachuteFigure  the large parachute carrying a person (home page, calculating screen),
                     and its simplified "rider" form on the intake progress bar
    ParachuteMarker  the small parachute that marks an offer on a chart

  The canopy colours live in CHUTE below and are the same everywhere. Only the "ink" (strings,
  outline and the person's head and limbs) changes, so it shows on both dark and light skies:
  pass ink="#F7F6FF" on dark backgrounds and ink="#12103A" on light ones, or leave it out to
  follow the surrounding text colour.

  public/favicon.svg and the images made by scripts/make-brand-images.mjs repeat this drawing,
  because files in public/ cannot import it. If the drawing changes here, change it there too.
*/
import React, { useId } from 'react';

export const CHUTE = { pink: '#FF4FA3', paper: '#F7F6FF', lilac: '#B9A6FF', ice: '#8FE3FF', lime: '#C6F432' };
// The logo has four gores (panels); the large parachute has eight.
export const MARK_GORES = [CHUTE.pink, CHUTE.paper, CHUTE.lime, CHUTE.lilac];
export const FIGURE_GORES = [CHUTE.pink, CHUTE.paper, CHUTE.lilac, CHUTE.ice, CHUTE.lime, CHUTE.pink, CHUTE.paper, CHUTE.lilac];

/*
  Gores fan out from a point above the canopy to evenly spaced points along its hem. The two outer
  gores also run out past the canopy's sides, so the colour fills the whole outline (the outline
  clips them). Without that, the canopy's shoulders are empty and the outer strings hang from nothing.
*/
function gores(colours, { apexX, apexY, hemY, stops }) {
  // stops: where each seam meets the hem, left to right (one more than there are gores).
  const n = colours.length, left = stops[0], right = stops[n], far = (right - left) * 0.25;
  return colours.map((fill, i) => {
    const a = stops[i], b = stops[i + 1];
    let points = `${apexX},${apexY} ${a},${hemY} ${b},${hemY}`;
    if (i === 0) points = `${apexX},${apexY} ${left - far},${apexY} ${left - far},${hemY} ${b},${hemY}`;
    if (i === n - 1) points = `${apexX},${apexY} ${right + far},${apexY} ${right + far},${hemY} ${a},${hemY}`;
    return <polygon key={i} points={points} fill={fill}></polygon>;
  });
}

// React's generated ids contain colons, which are awkward inside url(#...).
const useClipId = () => 'chute' + useId().replace(/[^a-zA-Z0-9]/g, '');

/* ── The logo ────────────────────────────────────────────────────────── */

const MARK_DOME = 'M2 18 C2 8 10 2 20 2 C30 2 38 8 38 18 Q33.5 15 29 18 Q24.5 15 20 18 Q15.5 15 11 18 Q6.5 15 2 18Z';

export function ParachuteMark({ size = 28, ink = 'currentColor' }) {
  const id = useClipId();
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs><clipPath id={id}><path d={MARK_DOME}></path></clipPath></defs>
      <g clipPath={`url(#${id})`}>{gores(MARK_GORES, { apexX: 20, apexY: -12, hemY: 20, stops: [0, 11, 20, 29, 40] })}</g>
      <path d="M2 18 L20 33 L38 18 M11 18 L20 33 L29 18" stroke={ink} strokeWidth="1.2" fill="none" opacity=".6"></path>
      <circle cx="20" cy="35" r="3" fill={ink}></circle>
    </svg>
  );
}

/* ── The large parachute and its person ──────────────────────────────── */

const FIGURE_DOME = 'M0 130 C0 52 88 0 200 0 C312 0 400 52 400 130 Q375 112 350 130 Q325 112 300 130 Q275 112 250 130 Q225 112 200 130 Q175 112 150 130 Q125 112 100 130 Q75 112 50 130 Q25 112 0 130Z';
const FIGURE_HEM = 'M0 130 Q25 112 50 130 Q75 112 100 130 Q125 112 150 130 Q175 112 200 130 Q225 112 250 130 Q275 112 300 130 Q325 112 350 130 Q375 112 400 130';
/*
  The eight strings run from the hem to the person's shoulders, four a side, and tuck in behind the
  raised arms. (They used to meet behind the head, which read as strings tied at the neck.)
  Each entry: where the string leaves the hem (x), then where it ends (x, y).
*/
const STRINGS = [[0, 187, 353], [50, 188, 353], [100, 188, 352], [150, 189, 352], [250, 211, 352], [300, 212, 352], [350, 212, 353], [400, 213, 353]];

export function ParachuteFigure({ ink = 'currentColor', shade = false, outline = false, rider = false, label, className, style, width, height }) {
  const id = useClipId();
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <svg className={className} viewBox="-20 -20 440 460" width={width} height={height} style={{ overflow: 'visible', ...style }} {...a11y}>
      <defs>
        <clipPath id={id}><path d={FIGURE_DOME}></path></clipPath>
        {shade && <radialGradient id={id + 's'} cx="34%" cy="18%" r="85%"><stop offset="0" stopColor="#FFFFFF" stopOpacity=".38"></stop><stop offset=".55" stopColor="#FFFFFF" stopOpacity="0"></stop><stop offset="1" stopColor="#0F0B3C" stopOpacity=".32"></stop></radialGradient>}
      </defs>
      {rider
        ? <g stroke={ink} strokeWidth="10" opacity=".6"><line x1="0" y1="130" x2="192" y2="338"></line><line x1="400" y1="130" x2="208" y2="338"></line></g>
        : <g stroke={ink} strokeWidth="1.6" opacity=".6">{STRINGS.map(([x, x2, y2]) => <line key={x} x1={x} y1="130" x2={x2} y2={y2}></line>)}</g>}
      <g clipPath={`url(#${id})`}>
        {gores(FIGURE_GORES, { apexX: 200, apexY: -90, hemY: 140, stops: [0, 50, 100, 150, 200, 250, 300, 350, 400] })}
        {shade && <rect x="-10" y="-10" width="420" height="160" fill={`url(#${id}s)`}></rect>}
      </g>
      {/* On a light sky the pale gores need an edge, or they melt into the background. */}
      {outline
        ? <path d={FIGURE_DOME} fill="none" stroke={ink} strokeWidth={rider ? 8 : 1.6} strokeLinejoin="round" opacity={rider ? '.45' : '.5'}></path>
        : <path d={FIGURE_HEM} fill="none" stroke="#0F0B3C" strokeOpacity=".18" strokeWidth="2"></path>}
      {rider
        ? <circle cx="200" cy="350" r="34" fill={ink}></circle>
        : (
          <>
            <path d="M188 352 L176 330 M212 352 L224 330" stroke={ink} strokeWidth="5" strokeLinecap="round"></path>
            <circle cx="200" cy="334" r="11" fill={ink}></circle>
            <rect x="187" y="347" width="26" height="42" rx="13" fill={CHUTE.pink}></rect>
            <path d="M195 386 L189 414 M205 386 L212 413" stroke={ink} strokeWidth="5" strokeLinecap="round"></path>
          </>
        )}
    </svg>
  );
}

/* ── The chart marker ────────────────────────────────────────────────── */

const MARKER_DOME = 'M2 26 C2 10 15 2 32 2 C49 2 62 10 62 26 Q54.5 22 47 26 Q39.5 22 32 26 Q24.5 22 17 26 Q9.5 22 2 26Z';

// The same four-gore canopy as the logo, carrying a pink dot: pink is the colour of "their offer" on the charts.
export function ParachuteMarker({ width = 64, ink = '#12103A' }) {
  const id = useClipId();
  return (
    <svg width={width} height={(width * 76) / 64} viewBox="0 0 64 76" aria-hidden="true">
      <defs><clipPath id={id}><path d={MARKER_DOME}></path></clipPath></defs>
      <g clipPath={`url(#${id})`}>{gores(MARK_GORES, { apexX: 32, apexY: -20, hemY: 30, stops: [2, 17, 32, 47, 62] })}</g>
      <path d={MARKER_DOME} fill="none" stroke={ink} strokeWidth="1.2" strokeLinejoin="round" opacity=".5"></path>
      <path d="M2 26 L31 62 M17 26 L31 62 M47 26 L33 62 M62 26 L33 62" stroke={ink} strokeWidth="1.2" opacity=".6"></path>
      <circle cx="32" cy="68" r="7" fill={CHUTE.pink} stroke={ink} strokeWidth="2"></circle>
    </svg>
  );
}
