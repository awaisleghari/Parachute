/*
  Results (employee). Markup and inline values come from the design's reference component; every number
  comes from calc(d) through the helpers in presentation.js. Variants are described in docs/08.
*/
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import './Results.css';
import AnalyticsNote from '../components/AnalyticsNote.jsx';
import { BENS } from '../logic/data.js';
import { buildEmail, buildMemo } from '../logic/documents.js';
import { money, tenureFromD, tenureLabel, placeContext, PLACES, heroLine, verdict, chartScale, whatIfVerdict, whatIfLabel, nextSteps, liveMemo } from '../lib/presentation.js';
import { trk, copyText, savePdf, lawyerRoi } from '../lib/actions.js';
import { FEATURES } from '../lib/features.js';
import { ROLE_SHORT } from './Intake.jsx';
import { BriefDoc, reportText, BRIEF_PDF } from './Brief.jsx';
import { ParachuteMark, ParachuteMarker } from '../components/Parachute.jsx';

const DISPLAY = "'Funnel Display', system-ui, sans-serif";
// The optional-details band and the closing disclaimer are worded differently while the letter is switched off.
const EXTRAS = FEATURES.letter
  ? { title: 'Make your letter stronger', body: 'Optional. These don’t change the court estimate, but each one adds a line to what you ask for.' }
  : { title: 'Add the details', body: 'Optional. These don’t change the court estimate, but they fill in your benefits notes, the strategy memo and the brief for your lawyer.' };
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const months = (m) => (m === 1 ? '1 month' : m + ' months');

const TABS = [['breakdown', 'The breakdown'], ['strategy', 'Strategy'], ['lawyer', 'For your lawyer'], ['benefits', 'Benefits']];
const BEN_CHIPS = { health: 'Health and dental', pension: 'Pension or RRSP match', stock: 'Stock options or RSUs', life: 'Life insurance', disability: 'Disability', car: 'Car allowance' };
// DECISION D10: the benefits texts are the redesign's rewrite of BENS[].t (docs/06), not the repo's originals.
const BEN_CARDS = {
  health: ['Health and dental', 'Usually ends on your last day unless your package extends it. Call the insurer within 30 days to convert to a personal plan without a medical, and check whether a spouse’s plan can add you.'],
  pension: ['Pension and RRSP match', 'The match stops right away, but what’s vested is yours. Ask for a pension statement, then move a group RRSP or DC plan into a personal RRSP or LIRA.'],
  stock: ['Stock options and RSUs', 'Unvested equity usually lapses 30 to 90 days after your last day. Read the plan documents now, and if the equity is worth a lot, ask for vesting to speed up as part of the package.'],
  life: ['Life insurance', 'Ends on your last day. Most policies let you convert to a personal one within 30 days without a medical. Call the insurer.'],
  disability: ['Disability', 'Ends right away, and you can’t start a new long-term disability claim after your last day. If you have a condition that might need one, file before you leave, and look at private cover.'],
  car: ['Car allowance', 'Stops when the job ends. It counts as pay, so it belongs in the total your severance is worked out from.']
};

/* Text widths, for keeping chart labels from colliding. Measured with the real fonts once they have loaded. */
let canvas;
function textWidth(text, weight, size) {
  if (typeof document === 'undefined') return 0;
  canvas = canvas || document.createElement('canvas');
  const c = canvas.getContext('2d');
  c.font = `${weight} ${size}px "Funnel Sans", "Avenir Next", system-ui, sans-serif`;
  return c.measureText(text).width;
}

// The repo's notes for special cases, word for word, shown under the hero paragraph in the order of docs/08.
function heroNotes(r) {
  const notes = [];
  if (r.sr) notes.push(['You signed a release.', 'Consult a lawyer urgently. Releases can sometimes be set aside.']);
  if (r.reason === 'fc') notes.push(['Your employer claims termination for cause', 'This is an allegation, not a ruling. The burden of proof is on your employer, and Canadian courts set an extremely high bar for just cause. Most for-cause terminations do not hold up. The numbers below show what you would be owed if cause is not established, which is the most likely outcome.']);
  if (r.ujd) notes.push(['You may have an unjust dismissal claim', r.ujd.remedy]);
  if (r.civil) notes.push(['Quebec: civil law jurisdiction', 'Quebec operates under civil law (Civil Code, art. 2091), not the common law Bardal framework used in other provinces. The estimates below are based on comparable Quebec civil law jurisprudence, but the factors and precedents differ. A Quebec employment lawyer should be consulted for precise analysis.']);
  if (r.tr) notes.push(['', 'Territorial case law on reasonable notice is limited compared to provincial jurisdictions. Courts in the territories generally apply Bardal factors, but with fewer local precedents to draw from. An employment lawyer familiar with your territory can give you the sharpest estimate.']);
  return notes;
}

export default function Results({ r, d, patch, ui, onLogo, onReset, onPdf, onLetter, onBrief }) {
  const [whatIfRaw, setWhatIf] = useState(null);
  const [tab, setTab] = useState('breakdown');
  const [memo, setMemo] = useState(false);
  const [copied, setCopied] = useState(null);
  const [busy, setBusy] = useState(false);
  const [fb, setFb] = useState(null);
  const [chartW, setChartW] = useState(0);
  const [, setFontsReady] = useState(false);
  const chartRef = useRef(null);
  const tabsRef = useRef(null);
  const pdfRef = useRef(null);
  const timer = useRef(null);

  // The letter is only drafted while it is offered. Without it, nextSteps() words step 2 on its own.
  const email = useMemo(() => (FEATURES.letter ? buildEmail(r) : null), [r]);
  const roi = useMemo(() => lawyerRoi(r), [r]);
  const tenure = tenureFromD(d);
  const ctx = { ...placeContext(d.province), jobTitle: d.jobTitle, tenureMonths: tenure, age: r.age };
  const v = verdict(r, ctx);
  const cs = chartScale(r);
  const steps = nextSteps(r, email, roi);
  const notes = heroNotes(r);
  const hasOffer = r.off !== null;
  const gapAmount = hasOffer ? r.cMA - r.off : 0;

  useLayoutEffect(() => {
    const el = chartRef.current;
    if (!el) return undefined;
    setChartW(el.clientWidth);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setChartW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    let live = true;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (live) setFontsReady(true); });
    return () => { live = false; clearTimeout(timer.current); };
  }, []);

  /* ── Chart labels. With the sample case nothing moves: these rules only act when labels would collide
        or leave the chart (a very low offer, an offer near the midpoint, a narrow range). ── */
  const W = chartW;
  const offerText = hasOffer ? 'Their offer ' + money(r.off) : '';
  const midText = 'Court midpoint ' + money(r.cMA);
  const gapText = money(gapAmount) + ' gap';
  const ox = hasOffer ? (W * cs.offer) / 100 : 0;
  const mx = (W * cs.midpoint) / 100;
  let offerShift = 0, midShift = 0, midRaised = false, showPill = !!cs.gap, showBracket = !!cs.gap;
  const minLine = money(r.esaAmt) + ', ' + plural(r.totW, 'week');
  const loLine = money(r.cLA) + ', ' + months(r.cL);
  const hiLine = money(r.cHA) + ', ' + months(r.cH);
  const ground = { min: { shift: 0, row: 0 }, lo: { shift: 0, row: 0 }, hi: { shift: 0, row: 0 } };
  let groundRows = 1;
  if (W > 0) {
    if (hasOffer) {
      const lw = textWidth(offerText, 700, 15);
      // docs/08: near the left edge the label starts at the marker; near the right edge it ends there.
      if (cs.offer < 6) offerShift = lw / 2; else if (cs.offer > 94) offerShift = -lw / 2;
      const left = ox - lw / 2 + offerShift;
      if (left < 0) offerShift -= left; else if (left + lw > W) offerShift -= left + lw - W;
    }
    const mw = textWidth(midText, 650, 15);
    if (mx - mw / 2 < 0) midShift = mw / 2 - mx; else if (mx + mw / 2 > W) midShift = W - mx - mw / 2;
    if (cs.gap) {
      const bracket = mx - ox - 18;
      const pw = textWidth(gapText, 700, 14) + 16;
      showBracket = bracket > 6;
      showPill = bracket >= pw + 12;
      if (showPill && bracket / 2 < pw / 2 + mw / 2 + 8) midRaised = true;
    }
    if (hasOffer && Math.abs(ox - (mx + midShift)) < 32 + mw / 2 + 8) midRaised = true;

    // The three labels under the ground strip: keep each inside the chart, and drop one to a second line if two would touch.
    const wMin = Math.max(textWidth('Legal minimum', 700, 15), textWidth(minLine, 400, 14));
    const wLo = Math.max(textWidth('Court range starts', 700, 15), textWidth(loLine, 400, 14));
    const wHi = Math.max(textWidth('High end', 700, 15), textWidth(hiLine, 400, 14));
    const minX = (W * cs.minimum) / 100, loX = (W * cs.rangeStart) / 100, hiX = (W * (100 - cs.highEndFromRight)) / 100;
    if (minX - wMin / 2 < 0) ground.min.shift = wMin / 2 - minX; else if (minX + wMin / 2 > W) ground.min.shift = W - minX - wMin / 2;
    if (loX + wLo > W) ground.lo.shift = W - loX - wLo;
    if (hiX - wHi < 0) ground.hi.shift = wHi - hiX;
    const spans = [
      ['min', minX - wMin / 2 + ground.min.shift, wMin],
      ['lo', loX + ground.lo.shift, wLo],
      ['hi', hiX - wHi + ground.hi.shift, wHi]
    ].sort((a, b) => a[1] - b[1]);
    const placed = [];
    for (const [id, start, width] of spans) {
      let row = 0;
      while (placed.some((p) => p.row === row && start < p.end + 14 && p.start < start + width + 14)) row++;
      placed.push({ row, start, end: start + width });
      ground[id].row = row;
      groundRows = Math.max(groundRows, row + 1);
    }
  }
  const groundTop = (row) => 22 + row * 48 + 'px';
  const shift = (px) => (px ? { transform: `translateX(${Math.round(px)}px)` } : null);

  /* ── The what-if slider ── */
  const whatIf = Math.max(cs.sliderMin, Math.min(cs.sliderMax, whatIfRaw === null ? cs.sliderStart : whatIfRaw));
  const whatIfText = money(whatIf);
  const ghostLeft = Math.min(100, (whatIf / cs.axisMax) * 100).toFixed(2);

  /* ── Actions ── */
  const flash = (key) => { setCopied(key); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(null), 1600); };
  const report = () => reportText(r, ui.briefName, ui.briefEmployer);
  const copyReport = async () => { if (await copyText(report(), 'lawyer_report')) flash('report'); };
  const memoBlocks = useMemo(() => (memo ? liveMemo(buildMemo(r)) : []), [memo, r]);
  const copyMemo = async () => {
    // The same plain-text layout the old results page copied.
    const text = liveMemo(buildMemo(r)).map((b) => b.t.toUpperCase() + '\n\n' + b.body).join('\n\n' + '─'.repeat(40) + '\n\n');
    if (await copyText(text, 'strategy_memo')) flash('memo');
  };
  const toggleMemo = () => { if (!memo) trk('memo_viewed', { mode: 'employee' }); setMemo(!memo); };
  const briefPdf = async () => { if (busy) return; setBusy(true); await savePdf(pdfRef.current, 'parachute-lawyer-brief.pdf', BRIEF_PDF); setBusy(false); };
  const feedback = (value) => { setFb(value); trk('feedback', { value }); };

  // Step 2's button while the letter is off: open the Strategy tab and bring it into view.
  const showStrategy = () => {
    setTab('strategy');
    const el = tabsRef.current;
    if (!el) return;
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    const btn = el.querySelector('#tab-strategy');
    if (btn) btn.focus({ preventScroll: true });
  };

  const onTabKey = (e) => {
    const i = TABS.findIndex((t) => t[0] === tab);
    let j = -1;
    if (e.key === 'ArrowRight') j = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') j = (i + TABS.length - 1) % TABS.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = TABS.length - 1;
    if (j < 0) return;
    e.preventDefault();
    setTab(TABS[j][0]);
    const btn = tabsRef.current && tabsRef.current.querySelectorAll('[role="tab"]')[j];
    if (btn) btn.focus();
  };

  /* The optional-details band ("Make your letter stronger", or "Add the details" while the letter is off)
     edits the same answers the intake holds; calc(d) re-runs on every change. */
  const bens = d.bens || [];
  const toggleBen = (id) => patch({ bens: BENS.map((b) => b.id).filter((b) => (b === id ? !bens.includes(id) : bens.includes(b))) });
  const vac = parseInt(d.vacDays, 10) || 0;
  const setVac = (n) => patch({ vacDays: n > 0 ? String(Math.min(365, n)) : '' });

  /* ── The breakdown ── */
  // DECISION D4: these rows use unrounded weekly pay so they add up to the total (the brief keeps the report's own numbers).
  const weeksPay = (w) => money(Math.round((w * r.tc) / 52));
  const showSev = r.hs && r.sw > 0;
  const statute = (d.province === 'FED' ? '' : (PLACES[d.province] || r.pn) + '’s ') + r.esa + '. Your employer can’t offer less than this.';
  const clause = r.ci.m < 1;
  const pills = [tenureLabel(tenure) + ' of service', 'Age ' + r.age, ROLE_SHORT[d.role], clause ? 'Termination clause, may not hold' : 'No termination clause'];
  if (r.ind) pills.push('Recruited away');
  if (r.bf) pills.push('Handled badly');
  if (r.salTier) pills.push('Pay over $300,000');
  const chartLabel = 'Range chart. Legal minimum ' + money(r.esaAmt) + '.' + (hasOffer ? ' Their offer ' + money(r.off) + '.' : '') + ' Court range ' + money(r.cLA) + ' to ' + money(r.cHA) + ', midpoint ' + money(r.cMA) + '.' + (cs.gap ? ' Gap to midpoint ' + money(gapAmount) + '.' : '');
  const selBens = BENS.map((b) => b.id).filter((id) => bens.includes(id));

  return (
    <div className="pr-wrap" style={{ fontFamily: "'Funnel Sans', 'Avenir Next', system-ui, sans-serif", color: '#12103A', background: '#F7F6FF', WebkitFontSmoothing: 'antialiased' }}>

      <section className="pr-sky" style={{ background: '#CFEAFF' }}>
        <header style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
          <a href="#home" onClick={(e) => { e.preventDefault(); onLogo(); }} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', margin: '-8px 0', textDecoration: 'none' }}>
            <ParachuteMark size={28} />
            <span style={{ fontFamily: DISPLAY, fontSize: '21px', fontWeight: '650' }}>Parachute</span>
          </a>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <a href="#start" onClick={(e) => { e.preventDefault(); onReset(); }} className="pr-btn pr-ghost" style={{ display: 'inline-flex', alignItems: 'center', minHeight: '44px', padding: '0 18px', borderRadius: '999px', fontSize: '16px', textDecoration: 'none' }}>Start over</a>
            <button type="button" className="pr-btn pr-ink" onClick={onPdf} style={{ minHeight: '44px', padding: '0 20px', border: '0', borderRadius: '999px', background: '#12103A', color: '#F7F6FF', font: 'inherit', fontSize: '16px', fontWeight: '650', cursor: 'pointer' }}>Save as PDF</button>
          </div>
        </header>

        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '40px 32px 0', display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <p className="pr-fade" style={{ margin: '0', fontSize: '16px', color: '#3B3870' }}>{heroLine(r, ctx)}</p>
          <h1 className="pr-rise" style={{ '--rise': '16px', margin: '0', maxWidth: '15em', fontFamily: DISPLAY, fontSize: 'clamp(40px, 5.2vw, 76px)', fontWeight: '700', lineHeight: '1.0', letterSpacing: '-0.025em', textWrap: 'balance' }}>{v.headline}</h1>
          <p className="pr-rise" style={{ '--d': '90ms', '--rise': '8px', margin: '0', maxWidth: '40em', fontSize: '20px', lineHeight: '1.55', color: '#26235A' }}>{v.body}</p>
          {notes.length > 0 && (
            <div className="pr-rise" style={{ '--d': '160ms', '--rise': '8px', display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '800px' }}>
              {notes.map(([bold, text], i) => (
                <p key={i} style={{ margin: '0', padding: '16px 18px', borderRadius: '18px', background: '#F7F6FF', fontSize: '15px', lineHeight: '1.5' }}>{bold && <strong style={{ display: 'block', fontWeight: '700' }}>{bold}</strong>}{text}</p>
              ))}
            </div>
          )}
        </div>

        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '56px 32px 0' }}>
          <div ref={chartRef} className="pr-chart" role="img" aria-label={chartLabel} style={{ position: 'relative', height: '200px' }}>
            {hasOffer && (
              <div className="pr-drop" style={{ position: 'absolute', left: cs.offer + '%', bottom: '0', width: '160px', marginLeft: '-80px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '15px', fontWeight: '700', color: '#B0125E', whiteSpace: 'nowrap', ...shift(offerShift) }}>{offerText}</span>
                <ParachuteMarker width={64} />
              </div>
            )}
            <div className="pr-fade pr-wide" style={{ '--d': '300ms', position: 'absolute', left: cs.midpoint + '%', bottom: midRaised ? '112px' : '44px', width: '180px', marginLeft: '-90px', textAlign: 'center', fontSize: '15px', fontWeight: '650', color: '#1D27B8', whiteSpace: 'nowrap', ...shift(midShift) }}>{midText}</div>
            {cs.gap && showBracket && (
              <div className="pr-wipe" style={{ position: 'absolute', left: `calc(${cs.gap.left}% + 18px)`, width: `calc(${cs.gap.width}% - 18px)`, bottom: '14px', height: '22px', borderLeft: '2px solid #B0125E', borderRight: '2px solid #B0125E', borderTop: '2px dashed #B0125E', boxSizing: 'border-box', display: 'flex', justifyContent: 'center' }}>
                {showPill && <span className="pr-wide" style={{ marginTop: '-32px', padding: '0 8px', height: '26px', lineHeight: '26px', borderRadius: '999px', background: '#B0125E', color: '#FFFFFF', fontSize: '14px', fontWeight: '700', whiteSpace: 'nowrap' }}>{gapText}</span>}
              </div>
            )}
          </div>
        </div>
      </section>

      <section style={{ background: '#C6F432', padding: '0 0 64px' }}>
        <div style={{ height: '14px', background: '#12103A', opacity: '.12' }}></div>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 32px' }}>
          <div style={{ position: 'relative', height: '0' }}>
            <div style={{ position: 'absolute', left: '0', right: '0', top: '-14px', height: '14px', overflow: 'hidden' }}>
              <div className="pr-grow" style={{ position: 'absolute', left: cs.rangeStart + '%', width: cs.rangeWidth + '%', top: '0', height: '14px', background: '#2E3BFF' }}></div>
              <div className="pr-ghostmark" style={{ position: 'absolute', top: '0', width: '14px', height: '14px', marginLeft: '-7px', borderRadius: '50%', border: '3px solid #12103A', background: '#C6F432', boxSizing: 'border-box', left: `${ghostLeft}%` }}></div>
            </div>
            <div style={{ position: 'absolute', left: cs.minimum + '%', top: '-24px', width: '3px', height: '34px', background: '#12103A' }}></div>
            <div style={{ position: 'absolute', left: cs.midpoint + '%', top: '-20px', width: '3px', height: '26px', background: '#F7F6FF' }}></div>
          </div>
          <div className="pr-wide" style={{ position: 'relative', height: 104 + (groundRows - 1) * 48 + 'px', fontVariantNumeric: 'tabular-nums' }}>
            <div style={{ position: 'absolute', left: cs.minimum + '%', top: groundTop(ground.min.row), width: '170px', marginLeft: '-85px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '2px', whiteSpace: 'nowrap', ...shift(ground.min.shift) }}>
              <span style={{ fontSize: '15px', fontWeight: '700' }}>Legal minimum</span><span style={{ fontSize: '14px' }}>{minLine}</span>
            </div>
            <div style={{ position: 'absolute', left: cs.rangeStart + '%', top: groundTop(ground.lo.row), display: 'flex', flexDirection: 'column', gap: '2px', whiteSpace: 'nowrap', ...shift(ground.lo.shift) }}>
              <span style={{ fontSize: '15px', fontWeight: '700' }}>Court range starts</span><span style={{ fontSize: '14px' }}>{loLine}</span>
            </div>
            <div style={{ position: 'absolute', right: cs.highEndFromRight + '%', top: groundTop(ground.hi.row), textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '2px', whiteSpace: 'nowrap', ...shift(ground.hi.shift) }}>
              <span style={{ fontSize: '15px', fontWeight: '700' }}>High end</span><span style={{ fontSize: '14px' }}>{hiLine}</span>
            </div>
          </div>

          <div className="pr-narrow" style={{ flexDirection: 'column', gap: '10px', padding: '24px 0 28px', fontSize: '16px', fontVariantNumeric: 'tabular-nums' }}>
            {hasOffer && <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><span aria-hidden="true" style={{ flex: '0 0 auto', width: '14px', height: '14px', borderRadius: '50%', background: '#FF4FA3', boxShadow: 'inset 0 0 0 2px #12103A' }}></span><span style={{ flex: '1 1 auto' }}>Their offer</span><strong>{money(r.off)}</strong></div>}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><span aria-hidden="true" style={{ flex: '0 0 auto', width: '4px', height: '18px', margin: '0 5px', background: '#12103A' }}></span><span style={{ flex: '1 1 auto' }}>Legal minimum</span><strong>{money(r.esaAmt)}</strong></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><span aria-hidden="true" style={{ flex: '0 0 auto', width: '14px', height: '14px', borderRadius: '4px', background: '#2E3BFF' }}></span><span style={{ flex: '1 1 auto' }}>Court range</span><strong>{money(r.cLA) + ' to ' + money(r.cHA)}</strong></div>
            {cs.gap && <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><span aria-hidden="true" style={{ flex: '0 0 auto', width: '14px', height: '14px', borderRadius: '4px', background: '#B0125E' }}></span><span style={{ flex: '1 1 auto' }}>Gap to the midpoint</span><strong>{money(gapAmount)}</strong></div>}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '20px 40px', padding: '24px 28px', borderRadius: '28px', background: '#F7F6FF' }}>
            <div style={{ flex: '1 1 360px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label htmlFor="whatif" style={{ fontFamily: DISPLAY, fontSize: '22px', fontWeight: '650' }}>{whatIfLabel(r)}{whatIfText}</label>
              <input id="whatif" className="pr-range" type="range" min={cs.sliderMin} max={cs.sliderMax} step="500" value={whatIf} onChange={(e) => setWhatIf(parseInt(e.target.value, 10))} aria-valuetext={whatIfText} />
            </div>
            <p aria-live="polite" style={{ flex: '1 1 360px', minWidth: '0', margin: '0', fontSize: '17px', lineHeight: '1.5', color: '#26235A' }}>{whatIfVerdict(whatIf, r)}</p>
          </div>
        </div>
      </section>

      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '96px 32px 24px', display: 'flex', flexDirection: 'column', gap: '40px' }}>
        <h2 style={{ margin: '0', fontFamily: DISPLAY, fontSize: 'clamp(32px, 3.6vw, 52px)', fontWeight: '700', letterSpacing: '-0.02em', lineHeight: '1.04' }}>What to do next</h2>
        <ol style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '32px' }}>
          {steps.map((s, i) => (
            <li key={i} style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '20px', borderTop: '2px solid #12103A' }}>
              <span style={{ fontFamily: DISPLAY, fontSize: '56px', fontWeight: '300', lineHeight: '1' }}>{i + 1}</span>
              <h3 style={{ margin: '0', fontSize: '22px', fontWeight: '700' }}>{s.title}</h3>
              {/* DECISION D2: "Many offer a free first call" stays in step 3 (the sentence comes from nextSteps). */}
              <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.55', color: '#26235A' }}>{s.body}</p>
              {i === 1 && !FEATURES.letter && <a href="#strategy" onClick={(e) => { e.preventDefault(); showStrategy(); }} className="pr-btn pr-ghost" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', minHeight: '48px', padding: '0 22px', borderRadius: '999px', background: '#ECEBFB', color: '#12103A', fontSize: '16px', fontWeight: '650', textDecoration: 'none' }}>See the strategy notes</a>}
              {i === 1 && FEATURES.letter && <a href="#letter" onClick={(e) => { e.preventDefault(); onLetter(); }} className="pr-btn pr-ink" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', minHeight: '48px', padding: '0 22px', borderRadius: '999px', background: '#12103A', color: '#F7F6FF', fontSize: '16px', fontWeight: '650', textDecoration: 'none' }}>Read your letter</a>}
              {/* With the letter off, the brief is the main thing to do next, so it takes the solid button. */}
              {i === 2 && <a href="#brief" onClick={(e) => { e.preventDefault(); onBrief(); }} className={FEATURES.letter ? 'pr-btn pr-ghost' : 'pr-btn pr-ink'} style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', minHeight: '48px', padding: '0 22px', borderRadius: '999px', background: FEATURES.letter ? '#ECEBFB' : '#12103A', color: FEATURES.letter ? '#12103A' : '#F7F6FF', fontSize: '16px', fontWeight: '650', textDecoration: 'none' }}>Open the lawyer brief</a>}
            </li>
          ))}
        </ol>
        {/* DECISION D12 and D13: no lawyer cost table, action-plan timeline or tax notes; the design does not show them. */}
      </section>

      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '72px 32px 24px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
        <div ref={tabsRef} role="tablist" aria-label="Details" onKeyDown={onTabKey} style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '6px', borderRadius: '999px', background: '#ECEBFB', alignSelf: 'flex-start', maxWidth: '100%' }}>
          {TABS.map(([id, label]) => {
            const on = id === tab;
            return <button key={id} type="button" role="tab" id={'tab-' + id} aria-selected={on} aria-controls="tabpanel" tabIndex={on ? 0 : -1} className="pr-btn" onClick={() => setTab(id)} style={{ minHeight: '44px', padding: '0 20px', border: '0', borderRadius: '999px', font: 'inherit', fontSize: '16px', cursor: 'pointer', background: on ? '#12103A' : 'transparent', color: on ? '#F7F6FF' : '#12103A', fontWeight: on ? 650 : 400 }}>{label}</button>;
          })}
        </div>

        {tab === 'breakdown' && (
          <div key="breakdown" id="tabpanel" role="tabpanel" aria-labelledby="tab-breakdown" className="pr-tabpanel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))', gap: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '28px', borderRadius: '28px', background: '#FFFFFF' }}>
              <h3 style={{ margin: '0', fontFamily: DISPLAY, fontSize: '26px', fontWeight: '650' }}>What the law guarantees</h3>
              <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.5', color: '#3B3870' }}>{statute}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '12px 24px', fontSize: '17px', fontVariantNumeric: 'tabular-nums' }}>
                <span>Termination pay</span><span style={{ color: '#3B3870' }}>{plural(r.tw, 'week')}</span><span style={{ textAlign: 'right' }}>{weeksPay(r.tw)}</span>
                {showSev && <><span>Severance pay</span><span style={{ color: '#3B3870' }}>{plural(r.sw, 'week')}</span><span style={{ textAlign: 'right' }}>{weeksPay(r.sw)}</span></>}
                <span style={{ fontWeight: '700', paddingTop: '12px', borderTop: '2px solid #12103A' }}>Total</span><span style={{ fontWeight: '700', paddingTop: '12px', borderTop: '2px solid #12103A' }}>{plural(r.totW, 'week')}</span><span style={{ fontWeight: '700', textAlign: 'right', paddingTop: '12px', borderTop: '2px solid #12103A' }}>{money(r.esaAmt)}</span>
              </div>
              {r.sn && r.sw > 0 && <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.5', color: '#3B3870' }}>{r.sn}</p>}
              {r.vd > 0 && <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.5', color: '#3B3870' }}>Separately, your {plural(r.vd, 'unused vacation day')} ({money(r.vp)}) must be paid out whatever you agree.</p>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '28px', borderRadius: '28px', background: '#2E3BFF', color: '#F7F6FF' }}>
              <h3 style={{ margin: '0', fontFamily: DISPLAY, fontSize: '26px', fontWeight: '650' }}>What a court would likely award</h3>
              <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.5', color: 'rgba(247,246,255,.86)' }}>Called reasonable notice. It replaces the legal minimum when it’s higher, which it almost always is.{clause ? ' ' + r.ci.note : ''}{r.salTier ? ' High compensation adjustment applied. At your compensation level ($300,000+), courts recognize that comparable roles are significantly harder to find, which pushes the notice period higher.' : ''}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '12px 24px', fontSize: '17px', fontVariantNumeric: 'tabular-nums' }}>
                <span>Low end</span><span style={{ color: 'rgba(247,246,255,.86)' }}>{months(r.cL)}</span><span style={{ textAlign: 'right' }}>{money(r.cLA)}</span>
                <span style={{ fontWeight: '700' }}>Midpoint</span><span style={{ fontWeight: '700' }}>{months(r.cM)}</span><span style={{ textAlign: 'right', fontWeight: '700' }}>{money(r.cMA)}</span>
                <span>High end</span><span style={{ color: 'rgba(247,246,255,.86)' }}>{months(r.cH)}</span><span style={{ textAlign: 'right' }}>{money(r.cHA)}</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '6px' }}>
                {pills.map((p) => <span key={p} style={{ padding: '8px 14px', borderRadius: '999px', background: 'rgba(247,246,255,.14)', fontSize: '14px' }}>{p}</span>)}
              </div>
            </div>
          </div>
        )}

        {tab === 'strategy' && (
          <div key="strategy" id="tabpanel" role="tabpanel" aria-labelledby="tab-strategy" className="pr-tabpanel" style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '28px', borderRadius: '28px', background: '#FFFFFF' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '16px', fontVariantNumeric: 'tabular-nums' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '20px', borderRadius: '20px', background: '#F2F1FF' }}><span style={{ fontSize: '15px', color: '#3B3870' }}>Open with</span><span style={{ fontFamily: DISPLAY, fontSize: '30px', fontWeight: '650' }}>{money(r.cHA)}</span><span style={{ fontSize: '14px', color: '#3B3870' }}>{months(r.cH)}, the high end</span></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '20px', borderRadius: '20px', background: '#12103A', color: '#F7F6FF' }}><span style={{ fontSize: '15px', color: 'rgba(247,246,255,.8)' }}>Aim for</span><span style={{ fontFamily: DISPLAY, fontSize: '30px', fontWeight: '650' }}>{money(r.cMA)}</span><span style={{ fontSize: '14px', color: 'rgba(247,246,255,.8)' }}>{months(r.cM)}, the midpoint</span></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '20px', borderRadius: '20px', background: '#F2F1FF' }}><span style={{ fontSize: '15px', color: '#3B3870' }}>Think hard below</span><span style={{ fontFamily: DISPLAY, fontSize: '30px', fontWeight: '650' }}>{money(r.cLA)}</span><span style={{ fontSize: '14px', color: '#3B3870' }}>{months(r.cL)}, the low end</span></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: '24px 40px', fontSize: '17px', lineHeight: '1.55' }}>
              <p style={{ margin: '0' }}>Keep everything in writing. If they call, listen, thank them, and say you’ll reply by email.</p>
              <p style={{ margin: '0' }}>Don’t tell them the offer is fair, even if a revised one gets close. Ask for the extras instead: benefits, bonus, a reference.</p>
              <p style={{ margin: '0' }}>Once you name a number, it becomes the starting point. If a lawyer is going to negotiate for you, let them name it.</p>
              <p style={{ margin: '0' }}>If they won’t move on money, ask for benefits to continue through the notice period. It costs them less and is worth a lot to you.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginLeft: '-18px' }}>
              <button type="button" className="pr-btn pr-ghost" onClick={toggleMemo} aria-expanded={memo} aria-controls="memo" style={{ minHeight: '48px', padding: '0 18px', border: '0', borderRadius: '999px', background: 'transparent', color: '#12103A', font: 'inherit', fontSize: '16px', fontWeight: '650', cursor: 'pointer' }}>{memo ? 'Hide the memo' : 'Read the full strategy memo'}</button>
              {memo && <button type="button" className="pr-btn pr-ghost" onClick={copyMemo} aria-live="polite" style={{ minHeight: '48px', padding: '0 22px', border: '0', borderRadius: '999px', background: '#ECEBFB', color: '#12103A', font: 'inherit', fontSize: '16px', fontWeight: '650', cursor: 'pointer' }}>{copied === 'memo' ? 'Copied' : 'Copy memo'}</button>}
            </div>
            {memo && (
              <div id="memo" className="pr-tabpanel" style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingTop: '24px', borderTop: '1px solid rgba(18,16,58,.1)' }}>
                {memoBlocks.map((b) => (
                  <div key={b.t} style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '46em' }}>
                    <h4 style={{ margin: '0', fontSize: '18px', fontWeight: '700' }}>{b.t}</h4>
                    <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6', color: '#26235A', whiteSpace: 'pre-line' }}>{b.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'lawyer' && (
          <div key="lawyer" id="tabpanel" role="tabpanel" aria-labelledby="tab-lawyer" className="pr-tabpanel" style={{ display: 'flex', flexWrap: 'wrap', gap: '32px', padding: '28px', borderRadius: '28px', background: '#FFFFFF' }}>
            <div style={{ flex: '1 1 420px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h3 style={{ margin: '0', fontFamily: DISPLAY, fontSize: '26px', fontWeight: '650' }}>Brief for your lawyer</h3>
              <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.55', color: '#3B3870' }}>Send it before your first call. It covers your job, how it ended, the offer, and the range, so the meeting can start with strategy.</p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <a href="#brief" onClick={(e) => { e.preventDefault(); onBrief(); }} className="pr-btn pr-ink" style={{ display: 'inline-flex', alignItems: 'center', minHeight: '48px', padding: '0 22px', borderRadius: '999px', background: '#12103A', color: '#F7F6FF', fontSize: '16px', fontWeight: '650', textDecoration: 'none' }}>Read the brief</a>
                <button type="button" className="pr-btn pr-ghost" onClick={briefPdf} disabled={busy} aria-busy={busy} style={{ minHeight: '48px', padding: '0 22px', border: '0', borderRadius: '999px', background: '#ECEBFB', color: '#12103A', font: 'inherit', fontSize: '16px', fontWeight: '650', cursor: busy ? 'wait' : 'pointer' }}>Download PDF</button>
                <button type="button" className="pr-btn pr-ghost" onClick={copyReport} aria-live="polite" style={{ minHeight: '48px', padding: '0 22px', border: '0', borderRadius: '999px', background: '#ECEBFB', color: '#12103A', font: 'inherit', fontSize: '16px', fontWeight: '650', cursor: 'pointer' }}>{copied === 'report' ? 'Copied' : 'Copy as text'}</button>
              </div>
            </div>
            <div style={{ flex: '1 1 420px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '16px' }}>
              <span style={{ fontWeight: '700' }}>Documents to gather</span>
              <span>Employment contract, every version</span><span>Termination letter, offer and release</span><span>Last three pay stubs and two years of T4s</span><span>Benefits booklet and pension statement</span><span>Performance reviews from the last two years</span><span>Record of Employment</span>
            </div>
          </div>
        )}

        {tab === 'benefits' && (
          <div key="benefits" id="tabpanel" role="tabpanel" aria-labelledby="tab-benefits" className="pr-tabpanel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))', gap: '24px' }}>
            {selBens.map((id) => (
              <div key={id} style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '28px', borderRadius: '28px', background: '#FFFFFF' }}>
                <h3 style={{ margin: '0', fontSize: '20px', fontWeight: '700' }}>{BEN_CARDS[id][0]}</h3>
                <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.55', color: '#26235A' }}>{BEN_CARDS[id][1]}</p>
              </div>
            ))}
            {selBens.length === 0 && (
              <div style={{ padding: '28px', borderRadius: '28px', background: '#FFFFFF' }}>
                <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.55', color: '#3B3870' }}>Pick the benefits you had under “{EXTRAS.title}” and they’ll show here.</p>
              </div>
            )}
          </div>
        )}
      </section>

      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '72px 32px 24px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '32px 56px', padding: '36px', borderRadius: '32px', background: '#ECEBFB' }}>
          <div style={{ flex: '1 1 360px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ margin: '0', fontFamily: DISPLAY, fontSize: '34px', fontWeight: '700', letterSpacing: '-0.02em', lineHeight: '1.05' }}>{EXTRAS.title}</h2>
            <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.55', color: '#26235A' }}>{EXTRAS.body}</p>
          </div>
          <div style={{ flex: '2 1 520px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div role="group" aria-labelledby="benq" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span id="benq" style={{ fontSize: '16px', fontWeight: '700' }}>Benefits you had</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {BENS.map((b) => {
                  const on = bens.includes(b.id);
                  return <button key={b.id} type="button" className="pr-btn" onClick={() => toggleBen(b.id)} aria-pressed={on} style={{ minHeight: '44px', padding: '0 18px', border: '0', borderRadius: '999px', font: 'inherit', fontSize: '15px', cursor: 'pointer', background: on ? '#12103A' : '#FFFFFF', color: on ? '#F7F6FF' : '#12103A' }}>{BEN_CHIPS[b.id]}</button>;
                })}
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 40px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}><span id="vacl" style={{ fontSize: '16px', fontWeight: '700' }}>Unused vacation days</span>
                <div role="group" aria-labelledby="vacl" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><button type="button" className="pr-btn" onClick={() => setVac(vac - 1)} aria-label="Fewer days" style={{ width: '44px', height: '44px', border: '0', borderRadius: '999px', background: '#12103A', color: '#F7F6FF', font: 'inherit', fontSize: '20px', cursor: 'pointer' }}>−</button><span aria-live="polite" style={{ minWidth: '28px', textAlign: 'center', fontFamily: DISPLAY, fontSize: '24px', fontWeight: '650' }}>{vac}</span><button type="button" className="pr-btn" onClick={() => setVac(vac + 1)} aria-label="More days" style={{ width: '44px', height: '44px', border: '0', borderRadius: '999px', background: '#12103A', color: '#F7F6FF', font: 'inherit', fontSize: '20px', cursor: 'pointer' }}>+</button></div></div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '16px', fontWeight: '700', cursor: 'pointer' }}><input type="checkbox" checked={d.nonCompete === true} onChange={() => patch({ nonCompete: d.nonCompete !== true })} style={{ width: '22px', height: '22px', margin: '0', accentColor: '#12103A' }} />I have a non-compete or non-solicit</label>
            </div>
          </div>
        </div>
      </section>

      <footer style={{ maxWidth: '1280px', margin: '0 auto', padding: '72px 32px 72px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '32px' }}>
        <div style={{ flex: '1 1 420px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <span style={{ fontSize: '17px', fontWeight: '700' }}>Was this useful?</span>
          {fb === null
            ? <div style={{ display: 'flex', gap: '8px' }}><button type="button" className="pr-btn pr-ghost" onClick={() => feedback('yes')} style={{ minHeight: '44px', padding: '0 18px', border: '0', borderRadius: '999px', background: '#ECEBFB', font: 'inherit', fontSize: '15px', cursor: 'pointer' }}>Yes, it helped</button><button type="button" className="pr-btn pr-ghost" onClick={() => feedback('no')} style={{ minHeight: '44px', padding: '0 18px', border: '0', borderRadius: '999px', background: '#ECEBFB', font: 'inherit', fontSize: '15px', cursor: 'pointer' }}>Not really</button></div>
            : <p role="status" style={{ display: 'flex', alignItems: 'center', minHeight: '44px', margin: '0', fontSize: '15px', color: '#3B3870' }}>Thanks for the feedback.</p>}
        </div>
        {/* DECISION D9: the repo's full results disclaimer, word for word (it drops the word "letters" while the letter is switched off). DECISION D14: no "Copy summary". */}
        <div style={{ flex: '1 1 420px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px', lineHeight: '1.6', color: '#3B3870' }}>
          <p style={{ margin: '0' }}>This analysis is for informational purposes only. It does not constitute legal advice, a legal opinion, or a recommendation, and does not create a solicitor-client relationship. All estimates, calculations, {FEATURES.letter ? 'letters, ' : ''}and reports are provided "as is" without warranty of any kind. Information may be inaccurate, incomplete, or not current. You accepted the full Terms of Use before using this tool. Consult a qualified employment lawyer licensed in your jurisdiction before making any decisions.</p>
          <AnalyticsNote />
        </div>
      </footer>

      <div className="pdf-src" aria-hidden="true" inert=""><BriefDoc pdf innerRef={pdfRef} r={r} name={ui.briefName} employer={ui.briefEmployer} have={ui.briefHave} /></div>
    </div>
  );
}
