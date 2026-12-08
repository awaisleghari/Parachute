/*
  Employer results. Markup and inline values come from the design's reference component; the numbers come
  from the same calc(d) the employee view uses. Wording for each case is docs/09-employer-mode.md (DECISION D15).
*/
import React, { useState } from 'react';
import './EmployerResults.css';
import { money, tenureFromD, tenureLabel, placeContext, heroLine, offerCase } from '../lib/presentation.js';

const DISPLAY = "'Funnel Display', system-ui, sans-serif";
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const months = (m) => (m === 1 ? '1 month' : m + ' months');
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const REASON_SHORT = { re: 'Role eliminated', wc: 'No specific reason', pf: 'Performance', fc: 'Serious misconduct', pr: 'End of probation' };
const BEN_WORDS = { health: ['health', 'dental'], pension: ['pension'], stock: ['stock'], life: ['life insurance'], disability: ['disability'], car: ['car allowance'] };
const BEN_ORDER = ['health', 'pension', 'stock', 'life', 'disability', 'car'];

function Tick() {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: '0 0 auto', marginTop: '1px' }}><circle cx="12" cy="12" r="11" fill="#C6F432"></circle><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#12103A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"></path></svg>;
}
function Dot() {
  return <span aria-hidden="true" style={{ flex: '0 0 auto', width: '10px', height: '10px', marginTop: '8px', borderRadius: '50%', background: '#FF4FA3' }}></span>;
}

// The headline and paragraph for each case (docs/09, "Employer verdicts").
export function employerVerdict(r, d) {
  const fed = d.province === 'FED';
  const place = placeContext(d.province);
  const minimum = fed ? 'the federal minimum' : place.provinceName + '’s legal minimum';
  const Minimum = fed ? 'The federal minimum' : place.provinceName + '’s legal minimum';
  const n = parseInt(d.offFmt === 'wks' ? d.offWks : d.offMos, 10) || 0;
  const offer = r.off === null ? '' : d.offFmt === 'wks' ? plural(n, 'week') : d.offFmt === 'mos' ? plural(n, 'month') : money(r.off);
  const range = r.cL + ' to ' + r.cH + ' months';
  switch (offerCase(r)) {
    case 'belowMinimum': return ['At ' + offer + ', this package is below the legal minimum.', place.law + ' requires at least ' + money(r.esaAmt) + ', ' + plural(r.totW, 'week') + '. Presenting less exposes you to an employment standards complaint, and a court would likely award ' + range + '.'];
    case 'belowRange': return ['At ' + offer + ', this package is likely too low to hold up.', 'It clears ' + minimum + ' of ' + money(r.esaAmt) + ', but a court would likely award this employee ' + range + '. Packages near the midpoint, about ' + money(r.cMA) + ', usually resolve without a lawsuit.'];
    case 'belowMidpoint': return ['At ' + offer + ', this package is in range but under the midpoint.', 'A court would likely award ' + range + '. Moving closer to ' + months(r.cM) + ', about ' + money(r.cMA) + ', lowers the chance of a claim.'];
    case 'atMidpoint': return ['At ' + offer + ', this package should hold up.', 'It sits at or above the midpoint of the ' + range + ' a court would likely award. Most employees would accept a package in this range.'];
    case 'aboveRange': return ['At ' + offer + ', this package is above what a court would likely award.', 'Courts would likely award ' + range + '. The risk of a claim is very low.'];
    default: return ['A package near ' + money(r.cMA) + ' should hold up.', 'That’s ' + months(r.cM) + ', the midpoint of the ' + range + ' a court would likely award this employee. ' + Minimum + ' is ' + money(r.esaAmt) + '.'];
  }
}

export default function EmployerResults({ r, d, onLogo, onReset, onPdf }) {
  const [pick, setPick] = useState('rec');
  const tenure = tenureFromD(d);
  const ctx = { ...placeContext(d.province), jobTitle: d.jobTitle, tenureMonths: tenure, age: r.age };
  const [headline, body] = employerVerdict(r, d);
  const status = d.empTermStatus === 'completed' ? 'already told' : 'not yet told';
  const meta = heroLine(r, ctx) + ' ' + (REASON_SHORT[r.reason] || 'No specific reason') + ', ' + status + '.';

  const years = Math.floor(tenure / 12);
  const served = years >= 1 ? (WORDS[years] || years) + (years === 1 ? ' year' : ' years') : tenureLabel(tenure).toLowerCase();
  const packs = [
    ['min', 'The legal minimum', money(r.esaAmt), plural(r.totW, 'week'), plural(r.totW, 'week'), 'This meets the law and nothing more. Expect pushback: an employee with ' + served + ' and a lawyer will likely ask for ' + (r.cMA >= 2 * r.esaAmt ? 'more than double' : 'more') + ', and a court would probably agree.'],
    ['rec', 'Recommended', money(r.cMA), months(r.cM) + ', the court midpoint', months(r.cM), 'Close to what a court would likely award. Packages near this level usually settle without a claim, which spares you the cost of defending one.'],
    ['max', 'Full exposure', money(r.cHA), months(r.cH) + ', the high end', months(r.cH), 'Roughly the worst case if this went to court and the judge saw it the employee’s way, before legal costs.']
  ];
  const cur = packs.find((p) => p[0] === pick);

  const benWords = BEN_ORDER.filter((id) => (r.bens || []).includes(id)).flatMap((id) => BEN_WORDS[id]);
  const benLine = benWords.length ? (benWords.length > 1 ? benWords.slice(0, -1).join(', ') + ' and ' + benWords[benWords.length - 1] : benWords[0]) : '';
  const includes = ['A lump sum or salary continuation of ' + cur[4] + ' of total pay (' + cur[2] + ')'];
  if (benLine) includes.push(benLine.charAt(0).toUpperCase() + benLine.slice(1) + ' benefits for the same period, or their cash value');
  if (r.bonus > 0) includes.push('This year’s bonus, pro-rated');
  if (r.vd > 0) includes.push(plural(r.vd, 'unused vacation day') + ', ' + money(r.vp) + '. This is owed whatever else you agree.');
  includes.push('A full and final release, signed in exchange for the above', 'A positive or neutral reference letter');

  // Risk checks: [flagged, clear wording, flagged wording]. A factor with no clear wording only shows when flagged.
  const clause = !!(d.hasContract && d.contractTerms);
  const checks = [
    [r.empHR === true, 'No human rights factors', 'Human rights factors'],
    [r.empGroup === true, 'Not a group termination', 'Part of a group termination'],
    [r.reason === 'fc', 'Not claiming cause', 'Claiming cause'],
    [clause, 'No termination clause', 'Termination clause to review'],
    [r.reason === 'pr', '', 'End of probation'],
    [d.empTermStatus === 'completed' && r.bf === true, '', 'May have been handled badly']
  ].filter(([flag, clear]) => flag || clear);
  const flagged = checks.filter(([flag]) => flag).length;

  return (
    <div style={{ fontFamily: "'Funnel Sans', 'Avenir Next', system-ui, sans-serif", color: '#12103A', background: '#F7F6FF', WebkitFontSmoothing: 'antialiased' }}>

      <section style={{ background: '#2E3BFF', color: '#F7F6FF' }}>
        <header style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <a href="#home" onClick={(e) => { e.preventDefault(); onLogo(); }} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', margin: '-8px 0', textDecoration: 'none', color: '#F7F6FF' }}>
              <svg width="28" height="28" viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="lgE"><path d="M2 18 C2 8 10 2 20 2 C30 2 38 8 38 18 Q33.5 15 29 18 Q24.5 15 20 18 Q15.5 15 11 18 Q6.5 15 2 18Z"></path></clipPath></defs><g clipPath="url(#lgE)"><polygon points="20,-12 0,20 11,20" fill="#FF4FA3"></polygon><polygon points="20,-12 11,20 20,20" fill="#F7F6FF"></polygon><polygon points="20,-12 20,20 29,20" fill="#C6F432"></polygon><polygon points="20,-12 29,20 40,20" fill="#B9A6FF"></polygon></g><path d="M2 18 L20 33 L38 18 M11 18 L20 33 L29 18" stroke="#F7F6FF" strokeWidth="1.2" fill="none" opacity=".65"></path><circle cx="20" cy="35" r="3" fill="#F7F6FF"></circle></svg>
              <span style={{ fontFamily: DISPLAY, fontSize: '21px', fontWeight: '650' }}>Parachute</span>
            </a>
            <span style={{ padding: '6px 12px', borderRadius: '999px', background: 'rgba(247,246,255,.16)', fontSize: '14px' }}>Employer view</span>
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <a href="#start" onClick={(e) => { e.preventDefault(); onReset(); }} className="pe-btn" style={{ display: 'inline-flex', alignItems: 'center', minHeight: '44px', padding: '0 18px', borderRadius: '999px', fontSize: '16px', textDecoration: 'none', color: '#F7F6FF' }}>Start over</a>
            <button type="button" className="pe-btn pe-paper" onClick={onPdf} style={{ minHeight: '44px', padding: '0 20px', border: '0', borderRadius: '999px', background: '#F7F6FF', color: '#12103A', font: 'inherit', fontSize: '16px', fontWeight: '650', cursor: 'pointer' }}>Save as PDF</button>
          </div>
        </header>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '40px 32px 88px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <p style={{ margin: '0', fontSize: '16px', color: 'rgba(247,246,255,.86)' }}>{meta}</p>
          <h1 className="pe-rise" style={{ '--rise': '16px', margin: '0', maxWidth: '15em', fontFamily: DISPLAY, fontSize: 'clamp(40px, 5.2vw, 76px)', fontWeight: '700', lineHeight: '1', letterSpacing: '-0.025em', textWrap: 'balance' }}>{headline}</h1>
          <p className="pe-rise" style={{ '--d': '90ms', '--rise': '8px', margin: '0', maxWidth: '40em', fontSize: '20px', lineHeight: '1.55', color: 'rgba(247,246,255,.9)' }}>{body}</p>
        </div>
      </section>

      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '72px 32px 24px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
        <h2 style={{ margin: '0', fontFamily: DISPLAY, fontSize: 'clamp(30px, 3.4vw, 48px)', fontWeight: '700', letterSpacing: '-0.02em', lineHeight: '1.05' }}>Pick a package to see the trade-off</h2>
        <div role="radiogroup" aria-label="Package size" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '16px' }}>
          {packs.map(([id, label, amount, term]) => {
            const on = id === pick;
            return (
              <button key={id} type="button" role="radio" aria-checked={on} className="pe-btn" onClick={() => setPick(id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '6px', padding: '24px', border: '0', borderRadius: '28px', font: 'inherit', textAlign: 'left', cursor: 'pointer', background: on ? '#2E3BFF' : '#FFFFFF', color: on ? '#F7F6FF' : '#12103A' }}>
                <span style={{ fontSize: '16px' }}>{label}</span>
                <span style={{ fontFamily: DISPLAY, fontSize: '40px', fontWeight: '700', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>{amount}</span>
                <span style={{ fontSize: '15px', opacity: '.86' }}>{term}</span>
              </button>
            );
          })}
        </div>
        <p key={pick} className="pe-swap" aria-live="polite" style={{ margin: '0', maxWidth: '46em', fontSize: '19px', lineHeight: '1.55' }}>{cur[5]}</p>
      </section>

      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '56px 32px 24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(460px, 100%), 1fr))', gap: '32px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '32px', borderRadius: '28px', background: '#FFFFFF' }}>
          <h2 style={{ margin: '0', fontFamily: DISPLAY, fontSize: '28px', fontWeight: '700' }}>What the package should include</h2>
          <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '17px', lineHeight: '1.5' }}>
            {includes.map((text, i) => <li key={i} style={{ display: 'flex', gap: '12px' }}><Tick /><span>{text}</span></li>)}
          </ul>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '32px', borderRadius: '28px', background: '#12103A', color: '#F7F6FF' }}>
          <h2 style={{ margin: '0', fontFamily: DISPLAY, fontSize: '28px', fontWeight: '700' }}>How you tell them matters too</h2>
          {d.empTermStatus === 'completed' ? (
            <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.55', color: 'rgba(247,246,255,.84)' }}>Courts can add damages for a termination handled in bad faith. If anything went wrong, speak to employment counsel before you present the package.</p>
          ) : (
            <>
              <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.55', color: 'rgba(247,246,255,.84)' }}>Courts can add damages for a termination handled in bad faith, on top of the notice period.</p>
              <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '17px', lineHeight: '1.5' }}>
                <li style={{ display: 'flex', gap: '12px' }}><Dot /><span>Tell them privately, before anyone else knows.</span></li>
                <li style={{ display: 'flex', gap: '12px' }}><Dot /><span>Give the real reason, or none. A reason invented later will be tested.</span></li>
                <li style={{ display: 'flex', gap: '12px' }}><Dot /><span>Let them collect their things without a public walk-out.</span></li>
                <li style={{ display: 'flex', gap: '12px' }}><Dot /><span>Put the offer in writing and give real time to get advice. A few days isn’t enough.</span></li>
                <li style={{ display: 'flex', gap: '12px' }}><Dot /><span>Issue the Record of Employment within five days.</span></li>
              </ul>
            </>
          )}
          {/* DECISION D13: the repo's before/during/after timeline and tax notes are not in the design, so they are left out. */}
        </div>
      </section>

      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '56px 32px 24px', display: 'flex', flexWrap: 'wrap', gap: '32px 64px' }}>
        <div style={{ flex: '1 1 380px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h2 style={{ margin: '0', fontFamily: DISPLAY, fontSize: '28px', fontWeight: '700' }}>Risk checks</h2>
          <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.55', color: '#26235A' }}>{flagged === 0 ? 'Nothing you told us raises the risk further. If any of these change, run it again.' : flagged + ' of these raise the risk. Have employment counsel look at the package before you present it.'}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {checks.map(([flag, clear, raised]) => (
              <span key={raised} style={{ padding: '10px 16px', borderRadius: '999px', background: flag ? '#FFE3F1' : '#ECEBFB', color: flag ? '#B0125E' : undefined, fontSize: '15px' }}>{flag ? raised : clear}</span>
            ))}
          </div>
        </div>
        <div style={{ flex: '1 1 520px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h2 style={{ margin: '0', fontFamily: DISPLAY, fontSize: '28px', fontWeight: '700' }}>Documents to prepare</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '10px 32px', fontSize: '16px' }}>
            <span>Termination letter</span><span>Severance offer letter</span><span>Full and final release</span><span>The employee’s contract</span><span>Final pay calculation</span><span>Benefits continuation details</span><span>Equity or RSU treatment</span><span>Company property list</span><span>Plan for ending system access</span><span>Reference letter, if offered</span>
          </div>
        </div>
      </section>

      <footer style={{ maxWidth: '1280px', margin: '0 auto', padding: '56px 32px 72px' }}>
        <p style={{ margin: '0', maxWidth: '52em', fontSize: '14px', lineHeight: '1.6', color: '#3B3870' }}>General information, not legal advice. Have employment counsel review the package and the release before you present them.</p>
      </footer>
    </div>
  );
}
