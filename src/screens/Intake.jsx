/*
  The intake: "Before we start", the chapters, and the calculating screen. One component serves both
  modes (employee: five chapters, employer: six) and both layouts (container queries in Intake.css).

  Markup and inline style values come from the design's reference component (Intake.jsx in the handoff).
  Answers are read from and written to the app's `d` object, mapped per docs/07-data-mapping.md.
  Employer copy comes from docs/09-employer-mode.md.
*/
import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import './Intake.css';
import { PROVS, BENS } from '../logic/data.js';
import { PLACES, tenureFromD, tenureToD, tenureLabel, startFromTenure, tenureFromStart } from '../lib/presentation.js';

const INK = '#12103A', PAPER = '#F7F6FF', SOFT = '#ECEBFB', PINK = '#FF4FA3';
const DISPLAY = "'Funnel Display', system-ui, sans-serif";
const fmt = (n) => new Intl.NumberFormat('en-CA').format(Math.round(n));
const num = (x) => parseInt(String(x).replace(/[^0-9]/g, ''), 10) || 0;
const digits = (x, max) => String(x).replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '').slice(0, max);
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const pickStyle = (on) => (on ? { background: INK, color: PAPER } : { background: SOFT, color: INK });

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const PLACE_GROUPS = [
  ['Provinces', ['ON', 'BC', 'AB', 'QC', 'SK', 'MB', 'NS', 'NB', 'NL', 'PE']],
  ['Territories', ['YT', 'NT', 'NU']],
  ['Federal', ['FED']]
];
const PROV_HINTS = {
  ON: 'Ontario has two minimums: termination pay for everyone, and for some people, severance pay on top.',
  QC: 'Quebec runs on civil law, so courts weigh things a little differently. We’ll flag where that matters.',
  FED: 'Federal jobs come with an extra option: after 12 months, you can file an unjust dismissal complaint.',
  NS: 'After 10 years in Nova Scotia, you may have an extra claim for unjust dismissal.'
};
export const ROLE_SHORT = { ic: 'Individual contributor', exp: 'Team lead level', mgmt: 'Senior leader', exec: 'Executive' };

// The select shows friendlier labels but stores the INDS value, because buildEmail writes the value into the letter.
const INDUSTRIES = [
  ['Technology', 'Technology'], ['Finance or banking', 'Finance / Banking'], ['Legal or professional services', 'Legal / Professional'],
  ['Healthcare', 'Healthcare'], ['Energy or resources', 'Energy / Resources'], ['Manufacturing', 'Manufacturing'],
  ['Retail or consumer', 'Retail / Consumer'], ['Government', 'Government'], ['Something else', 'Other']
];
const BEN_LABELS = { health: 'Health and dental', pension: 'Pension or RRSP match', stock: 'Stock options or RSUs', life: 'Life insurance', disability: 'Disability', car: 'Car allowance' };

/* Copy that differs between the two modes. Employee strings are the design's; employer strings are docs/09. */
const COPY = {
  employee: {
    titles: ['Where you worked', 'How long, how old', 'Pay and role', 'How it ended', 'The offer'],
    count: 'Five',
    lede0: 'Being let go is hard enough. Here’s what to expect, so nothing in the next few minutes surprises you.',
    tiles: [
      ['An estimate, not legal advice.', ' It’s based on how courts have treated cases like yours, and a lawyer may read yours differently.'],
      ['What you type stays on this device.', ' There’s no account. Close the tab and it’s gone.'],
      ['Some questions are personal.', ' If you’re unsure, pick “Not sure”. The estimate leans the safe way.'],
      ['Five short chapters.', ' You can go back and change any answer before you see the result.']
    ],
    h1: 'Where did you work?', lede1: 'Each province sets its own rules. If you worked for a bank, airline, telecom or railway, pick Federal.',
    h2: 'How long were you there, and how old are you?', startq: 'When did you start? Tap the decade, the year, then the month.',
    bigq: 'Is your employer fairly large?', large: 'your employer is large', couldAdd: 'you could add',
    ageq: 'How old are you?', ageLabel: 'Your age',
    h3: 'What did the job pay, and what was it?', lede3: 'Before tax, per year. A rough number is fine.',
    roleq: 'Which sounds most like your job?', roleHelp: 'Go by responsibility, not salary. Courts ask how hard you’d be to replace.',
    roles: [
      ['ic', 'Individual contributor', 'No one reports to you. You do the work and make day-to-day calls.'],
      ['exp', 'Experienced professional or team lead', 'Trusted to work on your own, or you lead a small team.'],
      ['mgmt', 'Manager or senior leader', 'You manage people or a department and help set budgets and strategy.'],
      ['exec', 'Executive', 'You report to the CEO or the board and own a major part of the business.']
    ],
    titleLabel: 'Job title, for your letter',
    h4: 'How did it end?', lede4: 'Pick what they told you, even if you don’t agree with it. If they gave a reason in writing, go with that.',
    reasons: [
      ['wc', 'Let go without a reason', 'They didn’t say why, or said it wasn’t about you.'],
      ['re', 'My role was cut', 'Restructuring, layoffs or the position eliminated.'],
      ['pf', 'They said it was my performance', 'You were told your work wasn’t good enough.'],
      ['fc', 'They said it was for cause', 'They claim serious misconduct.'],
      ['cd', 'They changed the job until I had to leave', 'Pay, role or hours cut without your agreement.'],
      ['un', 'Not sure, or something else', 'We’ll treat it as without cause.']
    ],
    reasonNotes: {
      fc: 'Your employer has to prove this, not you, and the bar is very high. Most for-cause firings don’t hold up, so we’ll show what you’re owed if it doesn’t.',
      pf: 'Unless it was serious misconduct, a performance reason usually still means you’re owed full notice.',
      cd: 'When a job is changed this much without your agreement, courts can treat it as a firing. This is called constructive dismissal.'
    },
    inducedq: 'Did they recruit you away from another job?',
    inducedHelp: 'You were there under three years, so this matters. If they talked you out of a steady job and then let you go, courts often award more.',
    inducedYes: 'Yes, they recruited me', inducedNo: 'No',
    contractq: 'Did you sign a contract or offer letter?',
    contractHelp: 'Look for a section called Termination, Notice or Severance. Courts set these aside more often than people expect.',
    contractClause: 'Yes, and it mentions termination', contractAgeq: 'When did you sign it?',
    calc3: 'Factoring in your age and your role', calc4: 'Measuring the offer against the court range',
    last: 'See what I’m owed'
  },
  employer: {
    titles: ['Where they work', 'How long, how old', 'Pay and role', 'How it’s ending', 'Risk checks', 'The package'],
    count: 'Six',
    lede0: 'Here’s what to expect before you plan the package.',
    tiles: [
      ['An estimate, not legal advice.', ' It’s based on how courts have treated cases like this one, and a lawyer may read it differently.'],
      ['What you type stays on this device.', ' There’s no account. Close the tab and it’s gone.'],
      ['Some questions are sensitive.', ' If you’re unsure, pick “Not sure”. The estimate leans the cautious way.'],
      ['Six short chapters.', ' You can go back and change any answer before you see the result.']
    ],
    h1: 'Where does the employee work?', lede1: 'Each province sets its own rules. If the job is at a bank, airline, telecom or railway, pick Federal.',
    h2: 'How long have they worked for you, and how old are they?', startq: 'When did they start? Tap the decade, the year, then the month.',
    bigq: 'Is your organization fairly large?', large: 'your organization is large', couldAdd: 'they could add',
    ageq: 'How old are they?', ageLabel: 'Their age',
    h3: 'What do they earn, and what is the role?', lede3: 'Before tax, per year. Use their actual figures.',
    roleq: 'Which sounds most like their job?', roleHelp: 'Go by responsibility, not salary. Courts ask how hard they’d be to replace.',
    roles: [
      ['ic', 'Individual contributor', 'No one reports to them. They do the work and make day-to-day calls.'],
      ['exp', 'Experienced professional or team lead', 'Trusted to work on their own, or leads a small team.'],
      ['mgmt', 'Manager or senior leader', 'Manages people or a department and helps set budgets and strategy.'],
      ['exec', 'Executive', 'Reports to the CEO or the board and owns a major part of the business.']
    ],
    titleLabel: 'Job title',
    h4: 'How is the job ending?', lede4: 'Pick the reason you’ll give, or gave.',
    reasons: [
      ['re', 'Their role is being cut', 'Restructuring, layoffs or the position eliminated.'],
      ['wc', 'No specific reason', 'You’re ending the job without cause.'],
      ['pf', 'Performance', 'Their work hasn’t met expectations.'],
      ['fc', 'Serious misconduct', 'You believe you have cause to end it without notice.'],
      ['pr', 'End of probation', 'They’re still in their probation period.']
    ],
    reasonNotes: {
      fc: 'For-cause terminations are the most litigated and the most often overturned. Courts need proof of misconduct so serious the job can’t continue. Plan for full notice in case cause isn’t established.',
      pr: 'Most provinces allow little or no minimum notice in the first three months. After that, the minimums apply whatever the job is called, and a court may still award notice unless a valid contract rules it out.'
    },
    inducedq: 'Did you recruit them from another job?',
    inducedHelp: 'They’ve been with you under three years, so this matters. If you recruited them away from a steady job, courts award noticeably more.',
    inducedYes: 'Yes, we recruited them', inducedNo: 'No, they applied',
    contractq: 'Did they sign a contract or offer letter?',
    contractHelp: 'Look for a section called Termination, Notice or Severance. If it limits what they get, it may cap the cost, but many don’t hold up.',
    contractClause: 'Yes, and it limits termination pay', contractAgeq: 'When was it signed?',
    calc3: 'Factoring in their age and role', calc4: 'Measuring the package against the court range',
    last: 'See the exposure'
  }
};

const TILE_ICONS = [
  <path key="a" d="M12 3v18M5 7h14M7 7l-3 7a3.5 3.5 0 0 0 6 0L7 7zM17 7l-3 7a3.5 3.5 0 0 0 6 0l-3-7z"></path>,
  <React.Fragment key="b"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></React.Fragment>,
  <React.Fragment key="c"><circle cx="12" cy="12" r="9"></circle><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.5v.01"></path></React.Fragment>,
  <React.Fragment key="d"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></React.Fragment>
];

/* ── Small pieces. Each keeps the design's inline values. ─────────────────────────────── */

// A single-line choice (56px). Selected is ink on paper text; unselected is soft.
function Opt({ on, onClick, children, style }) {
  return (
    <button type="button" className="pi-btn pi-soft" onClick={onClick} aria-pressed={!!on} style={{ minHeight: '56px', border: '0', borderRadius: '16px', font: 'inherit', fontSize: '16px', cursor: 'pointer', ...pickStyle(on), ...style }}>{children}</button>
  );
}

// A two-line choice row: bold title, quieter description.
function Row2({ on, onClick, label, desc, gap = '4px', padding = '16px 18px' }) {
  return (
    <button type="button" className="pi-btn pi-soft" onClick={onClick} aria-pressed={!!on} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap, padding, border: '0', borderRadius: '18px', font: 'inherit', textAlign: 'left', cursor: 'pointer', ...pickStyle(on) }}>
      <span style={{ fontSize: '17px', fontWeight: '700' }}>{label}</span>
      <span style={{ fontSize: '14px', lineHeight: '1.4', opacity: '.85' }}>{desc}</span>
    </button>
  );
}

// A question with a helper line and whatever choices go under it.
function Question({ id, title, help, children, note }) {
  return (
    <div role="group" aria-labelledby={id} className={note ? 'pi-note' : undefined} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <p id={id} style={{ margin: '0', fontSize: '17px', fontWeight: '700' }}>{title}</p>
      {help && <p style={{ margin: '0 0 4px', fontSize: '15px', lineHeight: '1.45', color: '#3B3870' }}>{help}</p>}
      {children}
    </div>
  );
}

// A yes/no pair. `value` is true, false or null (nothing picked yet).
function Pair({ value, onPick, first, second, firstValue = true, style }) {
  return (
    <div className="pi-g2f">
      <Opt on={value === firstValue} onClick={() => onPick(firstValue)} style={style}>{first}</Opt>
      <Opt on={value === !firstValue} onClick={() => onPick(!firstValue)} style={style}>{second}</Opt>
    </div>
  );
}

function InfoNote({ children, icon }) {
  if (icon) {
    return (
      <div className="pi-note" style={{ display: 'flex', gap: '12px', padding: '16px 18px', borderRadius: '18px', background: '#CFEAFF' }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1D27B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: '0 0 auto' }}><circle cx="12" cy="12" r="9"></circle><path d="M12 11v6M12 7.5v.01"></path></svg>
        <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.5' }}>{children}</p>
      </div>
    );
  }
  return <div className="pi-note" style={{ padding: '16px 18px', borderRadius: '18px', background: '#CFEAFF', fontSize: '15px', lineHeight: '1.5' }}>{children}</div>;
}

// A money field: digits only, thousands separators, and the caret stays where the person is typing
// when the separators reflow (we count the digits to the right of the caret before and after).
function MoneyInput({ value, onChange, maxDigits = 9, ...rest }) {
  const ref = useRef(null);
  const digitsRight = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (digitsRight.current === null || !el || document.activeElement !== el) return;
    const t = el.value;
    let pos = t.length, seen = 0;
    while (pos > 0 && seen < digitsRight.current) { pos--; if (/\d/.test(t[pos])) seen++; }
    el.setSelectionRange(pos, pos);
    digitsRight.current = null;
  });
  return (
    <input
      ref={ref} type="text" inputMode="numeric" autoComplete="off"
      value={value === '' || value === undefined ? '' : fmt(num(value))}
      onChange={(e) => {
        const el = e.target;
        digitsRight.current = el.value.slice(el.selectionStart ?? el.value.length).replace(/\D/g, '').length;
        onChange(digits(el.value, maxDigits));
      }}
      {...rest}
    />
  );
}

function Check() {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: '0 0 auto' }}><circle cx="12" cy="12" r="11" fill="#FF4FA3"></circle><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#12103A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"></path></svg>;
}

/* ── Validation: when Continue is enabled (docs/07 for employees, docs/09 for employers) ─ */

export function chapterOk(step, d, mode, agreed) {
  const E = mode === 'employer';
  const tenure = tenureFromD(d);
  const age = parseInt(d.age, 10) || 0;
  const amount = d.offFmt === 'amt' ? d.offAmt : d.offFmt === 'wks' ? d.offWks : d.offMos;
  const offerOk = d.hasOffer !== null && (d.hasOffer === false || !!amount);
  switch (step) {
    case 0: return !!agreed;
    case 1: return !!PROVS[d.province];
    case 2: return tenure > 0 && age >= 15 && age <= 90;
    case 3: return num(d.salary) > 0 && !!d.role;
    case 4:
      if (!d.reason || (tenure < 36 && d.induced === null) || d.hasContract === null) return false;
      if (E) return !!d.empTermStatus && (d.empTermStatus !== 'completed' || d.badFaith !== null);
      // DECISION D11: "handled badly" and the contract age (when there is a clause) are required.
      return d.badFaith !== null && (!d.contractTerms || !!d.contractAge);
    case 5:
      if (E) return true;
      // DECISION D11: the deadline, signed-anything and new-job questions are required.
      return offerOk && d.deadline !== null && (d.deadline === false || !!d.deadlineDays) && d.signedRelease !== null && !!d.newJob;
    case 6: return E ? offerOk : true;
    default: return true;
  }
}

/* ── The component ──────────────────────────────────────────────────────────────────── */

export default function Intake({ mode, step, dir, d, patch, ui, patchUi, calculating, onNext, onBack, onJump, onLogo, onTerms, onSeeResults }) {
  const E = mode === 'employer';
  const C = COPY[E ? 'employer' : 'employee'];
  const N = C.titles.length;
  const [q, setQ] = useState('');
  const [decadeView, setDecadeView] = useState(null);
  const [ageDecView, setAgeDecView] = useState(null);
  const lastAgeDec = useRef(null);
  const today = useMemo(() => new Date(), []);

  const prov = d.province;
  const provName = PLACES[prov] || '';

  /* Tenure, kept in whole months from the current month. */
  const tenure = tenureFromD(d);
  const tenureTouched = d.years !== '' || d.months !== '';
  const tLabel = tenureLabel(tenure);
  const ty = Math.floor(tenure / 12), tm = tenure % 12;
  const { year: sy, month: sm } = startFromTenure(tenure, today);
  const curYear = today.getFullYear();
  const curDecade = Math.floor(curYear / 10) * 10;
  const decade = decadeView ?? Math.floor(sy / 10) * 10;
  const setTenure = (t) => { patch(tenureToD(Math.max(0, Math.min(t, 60 * 12 + 11)))); setDecadeView(null); };
  const setStart = (y, m) => setTenure(tenureFromStart(y, m, today));

  /* Age. */
  const age = parseInt(d.age, 10) || 0;
  const ageValid = age >= 15 && age <= 90;
  if (ageValid) lastAgeDec.current = Math.floor(age / 10) * 10;
  const ageDec = ageDecView ?? lastAgeDec.current;

  /* Pay. */
  const salary = num(d.salary), bonus = num(d.bonus), tc = salary + bonus, wk = tc / 52, mo = tc / 12;

  /* The legal minimum so far. It uses the same PROVS functions as calc(), so it always equals r.esaAmt. */
  const y = tenure / 12, yi = Math.floor(y);
  const P = PROVS[prov];
  const tw = P ? P.tw(y) : 0;
  const sw = P ? P.sw(y, d.sevElig) : 0;
  const totW = tw + sw;
  let floorHeadline, floorBody;
  if (prov !== 'ON') {
    floorHeadline = prov === 'FED' ? 'We’ll work out the federal minimum' : 'We’ll work out ' + provName + '’s minimum';
    floorBody = 'You’ll see it, and what a court would likely award, at the end.';
  } else if (totW === 0) {
    // DECISION D3: calc() is unchanged, so under one year in Ontario this reads as no minimum yet.
    floorHeadline = 'No minimum by law yet';
    floorBody = 'A court can still award notice, so keep going.';
  } else {
    floorHeadline = 'At least ' + plural(totW, 'week') + '’ pay by law';
    floorBody = sw > 0
      ? plural(tw, 'week') + ' of termination pay, plus ' + plural(sw, 'week') + ' of severance pay because ' + C.large + '. Courts usually award well above this.'
      : (y >= 5 ? 'If ' + C.large + ', ' + C.couldAdd + ' up to ' + plural(Math.min(yi, 26), 'week') + ' of severance pay. ' : '') + 'This is the floor. Courts usually award well above it.';
  }
  const showBig = prov === 'ON' && y >= 5;

  /* The offer (employee) or the package (employer). */
  const unit = d.offFmt || 'amt';
  const amountKey = unit === 'amt' ? 'offAmt' : unit === 'wks' ? 'offWks' : 'offMos';
  const amountRaw = d[amountKey];
  const amt = num(amountRaw);
  const off = unit === 'amt' ? amt : unit === 'wks' ? amt * wk : amt * mo;
  const offMonths = mo > 0 ? Math.round((off / mo) * 10) / 10 : 0;
  const offerLine = !amountRaw || mo <= 0 ? '' : unit === 'amt'
    ? 'That’s about ' + offMonths + ' months of ' + (E ? 'their' : 'your') + ' pay.'
    : 'That’s about $' + fmt(off) + (unit === 'wks' ? ', or ' + offMonths + ' months of ' + (E ? 'their' : 'your') + ' pay.' : '.');
  const days = num(d.deadlineDays);

  /* The sky band, the rail and the rider. */
  const SKY = E
    ? ['#0F0B3C', '#17124F', '#2430D8', '#5A3FE0', '#8FA2FF', '#CFEAFF', '#CFEAFF', '#E6F8B8']
    : ['#0F0B3C', '#17124F', '#2430D8', '#5A3FE0', '#8FA2FF', '#CFEAFF', '#E6F8B8'];
  const cur = Math.min(step, N);
  const light = step >= 4;
  const fg = light ? INK : PAPER;
  const reasonLabel = (C.reasons.find((r) => r[0] === d.reason) || ['', ''])[1];
  const offerSummary = d.hasOffer
    ? (unit === 'amt' ? '$' + fmt(amt) : plural(amt, unit === 'wks' ? 'week' : 'month')) + (d.deadline && days ? ', ' + plural(days, 'day') + ' to decide' : '')
    : (E ? 'No package yet' : 'No offer yet');
  const flagged = [d.empHumanRights === true, d.empGroupTerm === true, d.nonCompete === true].filter(Boolean).length;
  const summaries = [
    provName,
    tLabel + ', age ' + d.age,
    '$' + fmt(tc) + ' a year, ' + (ROLE_SHORT[d.role] || '').toLowerCase(),
    reasonLabel
  ].concat(E ? [flagged ? flagged + ' flagged' : 'Nothing flagged', offerSummary] : [offerSummary]);
  const rail = C.titles.map((title, i) => {
    const c = i + 1, done = step > c, current = step === c, sum = summaries[i];
    return {
      title, c, done, current,
      sum: done ? sum : current ? 'You’re here' : '',
      aria: title + (done ? ': ' + sum + '. Go back to change it.' : current ? ': current chapter' : ': not started'),
      op: done || current ? 1 : 0.62,
      dot: done ? PINK : current ? fg : (light ? '#CFEAFF' : SKY[step]),
      ring: done ? PINK : (light ? 'rgba(18,16,58,.4)' : 'rgba(247,246,255,.5)')
    };
  });
  const inset = 50 / N + '%';
  const fill = step <= 1 ? 0 : (cur - 1) / (N - 1);
  const riderX = 50 / N + (100 / N) * Math.max(0, cur - 1);
  const riderY = step === 0 ? -6 : (cur - 1) * 2;
  const showSoFar = step >= 2 && prov === 'ON' && totW > 0;
  const soFar = step >= 3 && tc > 0 ? '$' + fmt(totW * wk) : plural(totW, 'week');
  const nowLine = step === 0 ? C.count + ' short chapters' : 'Chapter ' + cur + ' of ' + N + ': ' + C.titles[cur - 1];

  const ok = chapterOk(step, d, mode, ui.agreed);
  const nextLabel = step === 0 ? (ok ? 'Let’s start' : 'Tick the box to start') : step === N ? C.last : 'Continue';
  const stepAnim = dir < 0 ? 'pi-bwd' : 'pi-fwd';

  /* The contract options map to two keys in `d`. */
  const contract = d.hasContract === null ? '' : d.hasContract ? (d.contractTerms ? 'clause' : 'silent') : 'none';
  const pickContract = (id) => patch(id === 'clause' ? { hasContract: true, contractTerms: true } : id === 'silent' ? { hasContract: true, contractTerms: false, contractAge: '' } : { hasContract: false, contractTerms: false, contractAge: '' });
  const contracts = [['clause', C.contractClause], ['silent', 'Yes, but nothing about termination'], ['none', 'No written contract, or not sure']];

  const toggleBen = (id) => { const has = (d.bens || []).includes(id); patch({ bens: BENS.map((b) => b.id).filter((b) => (b === id ? !has : (d.bens || []).includes(b))) }); };
  const vac = num(d.vacDays);

  /* ── Blocks shared by both modes ── */

  const heading = (h1, lede) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <h1 className="pi-h1">{h1}</h1>
      {lede && <p style={{ margin: '0', fontSize: '18px', lineHeight: '1.5', color: '#3B3870' }}>{lede}</p>}
    </div>
  );

  const inducedBlock = tenure < 36 && (
    <Question id="indq" title={C.inducedq} help={C.inducedHelp} note>
      <Pair value={d.induced} onPick={(v) => patch({ induced: v })} first={C.inducedYes} second={C.inducedNo} style={{ padding: '0 16px' }} />
    </Question>
  );

  const contractBlock = (
    <Question id="contractq" title={C.contractq} help={C.contractHelp}>
      {contracts.map(([id, label]) => (
        <Opt key={id} on={id === contract} onClick={() => pickContract(id)} style={{ padding: '0 16px', textAlign: 'left' }}>{label}</Opt>
      ))}
      {contract === 'clause' && (
        <div role="group" aria-labelledby="ageofq" className="pi-note" style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px', borderRadius: '18px', background: '#FFFFFF' }}>
          <p id="ageofq" style={{ margin: '0', fontSize: '16px', fontWeight: '700' }}>{C.contractAgeq}</p>
          <p style={{ margin: '0 0 4px', fontSize: '15px', lineHeight: '1.45', color: '#3B3870' }}>Older contracts are more likely to hold. Newer ones, especially in Ontario since a 2020 court decision, are often set aside.</p>
          {[['recent', 'In the last 3 years'], ['old', 'More than 3 years ago'], ['unsure', 'Not sure']].map(([id, label]) => (
            <Opt key={id} on={d.contractAge === id} onClick={() => patch({ contractAge: id })} style={{ minHeight: '48px', padding: '0 16px', textAlign: 'left' }}>{label}</Opt>
          ))}
        </div>
      )}
    </Question>
  );

  const amountCard = d.hasOffer === true && (
    <div className="pi-note" style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '20px', borderRadius: '24px', background: '#FFFFFF' }}>
      <div role="group" aria-label={E ? 'How the package is written' : 'How the offer is written'} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '4px', padding: '4px', borderRadius: '14px', background: '#ECEBFB' }}>
        {[['amt', 'Dollars'], ['wks', 'Weeks'], ['mos', 'Months']].map(([id, label]) => (
          <button key={id} type="button" className="pi-btn" onClick={() => patch({ offFmt: id })} aria-pressed={id === unit} style={{ height: '44px', border: '0', borderRadius: '11px', font: 'inherit', fontSize: '15px', cursor: 'pointer', background: id === unit ? '#FFFFFF' : 'transparent', color: '#12103A', fontWeight: id === unit ? 700 : 400 }}>{label}</button>
        ))}
      </div>
      <label className="pi-field" style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '64px', padding: '0 18px', borderRadius: '16px', background: '#ECEBFB' }}>
        {unit === 'amt' && <span aria-hidden="true" style={{ color: '#3B3870', fontSize: '20px' }}>$</span>}
        <MoneyInput aria-label={E ? 'Package amount' : 'Offer amount'} value={amountRaw} onChange={(v) => patch({ [amountKey]: v })} maxDigits={unit === 'amt' ? 9 : 3} className="pi-big" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', color: '#12103A', fontSize: '30px' }} />
        <span style={{ fontSize: '16px', color: '#3B3870' }}>{unit === 'amt' ? 'CAD' : unit === 'wks' ? 'weeks' : 'months'}</span>
      </label>
      <p aria-live="polite" style={{ margin: '0', fontSize: '15px', lineHeight: '1.45', color: '#3B3870' }}>{offerLine}</p>
    </div>
  );

  const deadlineBlock = (
    <Question id="dlq" title="Is there a deadline to accept?">
      <Pair value={d.deadline} firstValue={false} onPick={(v) => patch(v ? { deadline: true } : { deadline: false, deadlineDays: '' })} first="No deadline" second="Yes, there is" />
      {d.deadline === true && (
        <>
          <div className="pi-note" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '8px 8px 8px 16px', borderRadius: '16px', background: '#FFFFFF' }}>
            <span style={{ fontSize: '16px' }}>Days left to decide</span>
            <label className="pi-field" style={{ display: 'flex', alignItems: 'center', height: '44px', padding: '0 12px', borderRadius: '12px', background: '#ECEBFB' }}>
              <input className="pi-num" type="number" inputMode="numeric" min="1" max="90" aria-label="Days left to decide" value={d.deadlineDays} onChange={(e) => { const n = num(e.target.value); patch({ deadlineDays: n ? String(Math.min(90, n)) : '' }); }} style={{ width: '48px', border: '0', outline: '0', background: 'transparent', font: 'inherit', fontSize: '20px', fontWeight: '650', color: '#12103A', textAlign: 'center' }} />
            </label>
          </div>
          {!E && days > 0 && days <= 14 && <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.45', color: '#3B3870' }}>{days <= 7 ? 'That’s very little time for a decision this size. Your letter will ask for more.' : 'That’s tight. Your letter will ask for more time.'}</p>}
        </>
      )}
    </Question>
  );

  /* ── The calculating screen ── */

  if (calculating) {
    const calc1 = prov === 'FED' ? 'Reading the Canada Labour Code' : 'Reading ' + provName + '’s employment standards law';
    const lines = [calc1, 'Weighing ' + tLabel + ' of service', C.calc3, d.hasOffer ? C.calc4 : 'Setting out the court range'];
    return (
      <div className="pi-wrap" style={{ fontFamily: "'Funnel Sans', 'Avenir Next', system-ui, sans-serif", WebkitFontSmoothing: 'antialiased' }}>
        <div className="pc-calc">
          <div className="pc-sky" aria-hidden="true">
            <div style={{ flex: '0 0 300px', background: '#2430D8' }}></div>
            <div style={{ flex: '0 0 70px', background: '#3E38DC' }}></div>
            <div style={{ flex: '0 0 300px', background: '#5A3FE0' }}></div>
            <div style={{ flex: '0 0 70px', background: '#7671F0' }}></div>
            <div style={{ flex: '0 0 300px', background: '#8FA2FF' }}></div>
            <div style={{ flex: '0 0 70px', background: '#AEC6FF' }}></div>
            <div style={{ flex: '1 1 auto', background: '#CFEAFF' }}></div>
            <div style={{ flex: '0 0 70px', background: '#DDF2E4' }}></div>
            <div style={{ flex: '0 0 60px', background: '#E6F8B8' }}></div>
            <div style={{ flex: '0 0 12px', background: '#D6F37A' }}></div>
            <div style={{ flex: '0 0 260px', background: '#C6F432' }}></div>
          </div>
          <div className="pc-text"><div className="pc-text-in">
            <h1 style={{ margin: '0', fontFamily: DISPLAY, fontSize: '32px', fontWeight: '700', lineHeight: '1.04', letterSpacing: '-0.02em' }}>Working out your numbers</h1>
            <ul aria-live="polite" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '15px', lineHeight: '1.35' }}>
              {lines.map((line, i) => (
                <li key={i} className="pc-line" style={{ '--d': 300 + i * 550 + 'ms', display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: '0 0 auto' }}><circle cx="12" cy="12" r="11" fill="#FF4FA3"></circle><path className="pc-check" style={{ '--c': 650 + i * 550 + 'ms' }} d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#12103A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                  {line}
                </li>
              ))}
            </ul>
          </div></div>
          <div className="pc-chute">
            <div className="pc-touch">
              <svg className="pc-swing" viewBox="-20 -20 440 460" style={{ display: 'block', width: '100%', height: 'auto', overflow: 'visible' }} aria-hidden="true">
                <defs><clipPath id="domeC"><path d="M0 130 C0 52 88 0 200 0 C312 0 400 52 400 130 Q375 112 350 130 Q325 112 300 130 Q275 112 250 130 Q225 112 200 130 Q175 112 150 130 Q125 112 100 130 Q75 112 50 130 Q25 112 0 130Z"></path></clipPath></defs>
                <g stroke="#12103A" strokeWidth="1.6" opacity=".55"><line x1="0" y1="130" x2="191" y2="338"></line><line x1="50" y1="130" x2="191" y2="338"></line><line x1="100" y1="130" x2="192" y2="338"></line><line x1="150" y1="130" x2="193" y2="338"></line><line x1="250" y1="130" x2="207" y2="338"></line><line x1="300" y1="130" x2="208" y2="338"></line><line x1="350" y1="130" x2="209" y2="338"></line><line x1="400" y1="130" x2="209" y2="338"></line></g>
                <g clipPath="url(#domeC)"><polygon points="200,-90 0,140 50,140" fill="#FF4FA3"></polygon><polygon points="200,-90 50,140 100,140" fill="#F7F6FF"></polygon><polygon points="200,-90 100,140 150,140" fill="#B9A6FF"></polygon><polygon points="200,-90 150,140 200,140" fill="#8FE3FF"></polygon><polygon points="200,-90 200,140 250,140" fill="#C6F432"></polygon><polygon points="200,-90 250,140 300,140" fill="#FF4FA3"></polygon><polygon points="200,-90 300,140 350,140" fill="#F7F6FF"></polygon><polygon points="200,-90 350,140 400,140" fill="#B9A6FF"></polygon></g>
                <path d="M188 352 L176 330 M212 352 L224 330" stroke="#12103A" strokeWidth="5" strokeLinecap="round"></path>
                <circle cx="200" cy="334" r="11" fill="#12103A"></circle>
                <rect x="187" y="347" width="26" height="42" rx="13" fill="#FF4FA3"></rect>
                <path d="M195 386 L189 414 M205 386 L212 413" stroke="#12103A" strokeWidth="5" strokeLinecap="round"></path>
              </svg>
            </div>
            <div className="pc-shadow" aria-hidden="true" style={{ width: '80px', height: '10px', margin: '-14px auto 0', borderRadius: '50%', background: 'rgba(18,16,58,.22)' }}></div>
          </div>
          <div className="pc-cta">
            <a href="#results" className="pi-btn pc-go" onClick={(e) => { e.preventDefault(); onSeeResults(); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '58px', borderRadius: '999px', background: '#12103A', color: '#F7F6FF', fontSize: '18px', fontWeight: '650', textDecoration: 'none' }}>See your results</a>
          </div>
        </div>
      </div>
    );
  }

  /* ── The chapters ── */

  return (
    <div className="pi-wrap" style={{ fontFamily: "'Funnel Sans', 'Avenir Next', system-ui, sans-serif", WebkitFontSmoothing: 'antialiased' }}>
      <div className="pi">
        <header className="pi-band" style={{ background: SKY[step], color: fg }}>
          <div className="pi-band-in">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', minHeight: '44px' }}>
              <a href="#home" onClick={(e) => { e.preventDefault(); onLogo(); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: '44px', textDecoration: 'none' }}>
                <svg width="26" height="26" viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="lgI"><path d="M2 18 C2 8 10 2 20 2 C30 2 38 8 38 18 Q33.5 15 29 18 Q24.5 15 20 18 Q15.5 15 11 18 Q6.5 15 2 18Z"></path></clipPath></defs><g clipPath="url(#lgI)"><polygon points="20,-12 0,20 11,20" fill="#FF4FA3"></polygon><polygon points="20,-12 11,20 20,20" fill="#F7F6FF"></polygon><polygon points="20,-12 20,20 29,20" fill="#C6F432"></polygon><polygon points="20,-12 29,20 40,20" fill="#B9A6FF"></polygon></g><path d="M2 18 L20 33 L38 18 M11 18 L20 33 L29 18" stroke="currentColor" strokeWidth="1.2" fill="none" opacity=".6"></path><circle cx="20" cy="35" r="3" fill="currentColor"></circle></svg>
                <span style={{ fontFamily: DISPLAY, fontSize: '19px', fontWeight: '650' }}>Parachute</span>
              </a>
              {showSoFar && (
                <div className="pi-sofar" aria-live="polite" style={{ alignItems: 'baseline', gap: '10px', padding: '8px 16px', borderRadius: '999px', background: light ? 'rgba(18,16,58,.07)' : 'rgba(247,246,255,.1)', fontSize: '14px' }}>
                  <span style={{ opacity: '.85' }}>Legal minimum so far</span>
                  <strong style={{ fontFamily: DISPLAY, fontSize: '18px', fontVariantNumeric: 'tabular-nums' }}>{soFar}</strong>
                </div>
              )}
            </div>

            <nav className="pi-track" aria-label={E ? 'Progress' : 'Your progress'}>
              <div className="pi-line" style={{ left: inset, right: inset, background: light ? 'rgba(18,16,58,.18)' : 'rgba(247,246,255,.24)' }}></div>
              <div className="pi-fill" style={{ left: inset, right: inset, transform: `scaleX(${fill})` }}></div>
              <div className="pi-rider" style={{ transform: `translate(${riderX}%, ${riderY}px)` }}>
                <svg className="pi-sway" width="56" height="64" viewBox="-20 -20 440 460" aria-hidden="true" style={{ position: 'absolute', left: '-28px', top: '2px', overflow: 'visible' }}>
                  <defs><clipPath id="domeI"><path d="M0 130 C0 52 88 0 200 0 C312 0 400 52 400 130 Q375 112 350 130 Q325 112 300 130 Q275 112 250 130 Q225 112 200 130 Q175 112 150 130 Q125 112 100 130 Q75 112 50 130 Q25 112 0 130Z"></path></clipPath></defs>
                  <g stroke="currentColor" strokeWidth="10" opacity=".6"><line x1="0" y1="130" x2="192" y2="338"></line><line x1="400" y1="130" x2="208" y2="338"></line></g>
                  <g clipPath="url(#domeI)"><polygon points="200,-90 0,140 50,140" fill="#FF4FA3"></polygon><polygon points="200,-90 50,140 100,140" fill="#F7F6FF"></polygon><polygon points="200,-90 100,140 150,140" fill="#B9A6FF"></polygon><polygon points="200,-90 150,140 200,140" fill="#8FE3FF"></polygon><polygon points="200,-90 200,140 250,140" fill="#C6F432"></polygon><polygon points="200,-90 250,140 300,140" fill="#FF4FA3"></polygon><polygon points="200,-90 300,140 350,140" fill="#F7F6FF"></polygon><polygon points="200,-90 350,140 400,140" fill="#B9A6FF"></polygon></g>
                  <circle cx="200" cy="350" r="34" fill="currentColor"></circle>
                </svg>
              </div>
              <ol className="pi-stops" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
                {rail.map((r) => (
                  <li key={r.c}>
                    <button type="button" className="pi-stop" disabled={!r.done} onClick={() => onJump(r.c)} aria-current={r.current ? 'step' : undefined} aria-label={r.aria}>
                      <span className="pi-dot" aria-hidden="true" style={{ background: r.dot, boxShadow: `inset 0 0 0 2px ${r.ring}` }}></span>
                      <span className="pi-label" style={{ opacity: r.op }}>{r.title}</span>
                      <span className="pi-sum">{r.sum}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
            <p className="pi-now" style={{ margin: '0' }}>{nowLine}</p>
          </div>
          <div aria-hidden="true" style={{ height: '8px', background: SKY[step + 1], transition: 'background-color 600ms cubic-bezier(.77,0,.175,1)' }}></div>
        </header>

        <main className="pi-main"><div className="pi-inner">

          {step === 0 && (
            <div key={0} className={`pi-step ${stepAnim}`}>
              {heading('Before we start', C.lede0)}
              <div className="pi-g2" style={{ gap: '14px' }}>
                {C.tiles.map(([bold, rest], i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '20px', borderRadius: '20px', background: '#ECEBFB' }}>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#5A3FE0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{TILE_ICONS[i]}</svg>
                    <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.5' }}><strong style={{ fontWeight: '700' }}>{bold}</strong>{rest}</p>
                  </div>
                ))}
              </div>
              {/* DECISION D7: agreement lives here; the full terms open in a dialog. */}
              <label style={{ display: 'flex', gap: '14px', alignItems: 'center', padding: '18px 20px', borderRadius: '20px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 2px #12103A', cursor: 'pointer' }}>
                <input type="checkbox" checked={!!ui.agreed} onChange={() => patchUi({ agreed: !ui.agreed })} style={{ width: '24px', height: '24px', margin: '0', flex: '0 0 auto', accentColor: '#12103A' }} />
                <span style={{ fontSize: '16px', lineHeight: '1.45' }}>I understand, and I agree to the <a href="#terms" onClick={(e) => { e.preventDefault(); onTerms(); }} style={{ color: '#2E3BFF', textUnderlineOffset: '4px' }}>terms of use</a>.</span>
              </label>
            </div>
          )}

          {step === 1 && (
            <div key={1} className={`pi-step ${stepAnim}`}>
              {heading(C.h1, C.lede1)}
              <label className="pi-field" style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '56px', padding: '0 18px', borderRadius: '18px', background: '#ECEBFB' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#12103A" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-4-4"></path></svg>
                <input type="text" aria-label="Search provinces and territories" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. Nova Scotia" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', color: '#12103A', font: 'inherit', fontSize: '17px' }} />
              </label>
              {PROV_HINTS[prov] && <InfoNote key={prov} icon>{PROV_HINTS[prov]}</InfoNote>}
              {PLACE_GROUPS.map(([name, codes]) => {
                const items = codes.filter((c) => !q.trim() || PLACES[c].toLowerCase().includes(q.trim().toLowerCase()));
                if (!items.length) return null;
                return (
                  <div key={name} role="group" aria-label={name} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <span style={{ fontSize: '14px', color: '#3B3870' }}>{name}</span>
                    <div className="pi-g2">
                      {items.map((c) => (
                        <Opt key={c} on={c === prov} onClick={() => patch({ province: c })} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '0 18px', fontSize: '17px', textAlign: 'left' }}>
                          <span>{PLACES[c]}</span>
                          {c === prov && <Check />}
                        </Opt>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div key={2} className={`pi-step ${stepAnim}`}>
              <h1 className="pi-h1">{C.h2}</h1>

              <div className="pi-card">
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '4px 16px' }}>
                  <span className="pi-big" aria-live="polite">{tLabel}</span>
                  {tenureTouched && <span style={{ fontSize: '15px', color: '#3B3870' }}>{'Started ' + MONTHS_FULL[sm] + ' ' + sy}</span>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <span id="startq" style={{ fontSize: '16px', fontWeight: '700' }}>{C.startq}</span>
                  <div role="group" aria-label={E ? 'Decade they started' : 'Decade you started'} className="pi-dec">
                    {Array.from({ length: 6 }, (_, i) => curDecade - 50 + i * 10).map((dc) => (
                      <Opt key={dc} on={dc === decade} onClick={() => setDecadeView(dc)} style={{ minHeight: '44px', padding: '0 6px', borderRadius: '999px', fontSize: '15px' }}>{dc + 's'}</Opt>
                    ))}
                  </div>
                  <div role="group" aria-label={E ? 'Year they started' : 'Year you started'} className="pi-yrs">
                    {Array.from({ length: 10 }, (_, i) => decade + i).filter((x) => x <= curYear).map((x) => {
                      const on = tenureTouched && x === sy;
                      return <Opt key={x} on={on} onClick={() => setStart(x, sm)} style={{ minHeight: '44px', padding: '0', borderRadius: '12px', fontSize: '15px', fontVariantNumeric: 'tabular-nums', background: on ? PINK : SOFT, color: INK }}>{String(x)}</Opt>;
                    })}
                  </div>
                  <div role="group" aria-label={E ? 'Month they started' : 'Month you started'} className="pi-months">
                    {MONTHS.map((m, i) => {
                      const on = tenureTouched && i === sm;
                      return <Opt key={m} on={on} onClick={() => setStart(tenureTouched ? sy : curYear, i)} style={{ minHeight: '44px', padding: '0', borderRadius: '12px', fontSize: '15px', background: on ? PINK : SOFT, color: INK }}>{m}</Opt>;
                    })}
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', paddingTop: '14px', borderTop: '1px solid rgba(18,16,58,.1)', fontSize: '16px' }}>
                  <span style={{ color: '#3B3870' }}>Or type it:</span>
                  <label className="pi-field" style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '44px', padding: '0 12px', borderRadius: '12px', background: '#ECEBFB' }}><input className="pi-num" type="number" inputMode="numeric" min="0" max="60" aria-label="Years" value={tenureTouched ? ty : ''} onChange={(e) => setTenure(Math.min(60, num(e.target.value)) * 12 + tm)} style={{ width: '44px', border: '0', outline: '0', background: 'transparent', font: 'inherit', fontSize: '18px', fontWeight: '650', color: '#12103A', textAlign: 'right' }} /><span>years</span></label>
                  <label className="pi-field" style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '44px', padding: '0 12px', borderRadius: '12px', background: '#ECEBFB' }}><input className="pi-num" type="number" inputMode="numeric" min="0" max="11" aria-label="Months" value={tenureTouched ? tm : ''} onChange={(e) => setTenure(ty * 12 + Math.min(11, num(e.target.value)))} style={{ width: '32px', border: '0', outline: '0', background: 'transparent', font: 'inherit', fontSize: '18px', fontWeight: '650', color: '#12103A', textAlign: 'right' }} /><span>months</span></label>
                </div>
              </div>

              {tenureTouched && (
                <div className="pi-note" style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '18px 20px', borderRadius: '20px', background: '#12103A', color: '#F7F6FF' }}>
                  <span style={{ fontFamily: DISPLAY, fontSize: '22px', fontWeight: '650' }}>{floorHeadline}</span>
                  <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.5', color: 'rgba(247,246,255,.86)' }}>{floorBody}</p>
                </div>
              )}

              {showBig && (
                <Question id="bigq" title={C.bigq} help="Payroll over $2.5 million a year, or 50 or more people let go in the last six months.">
                  <Pair value={ui.sevAsked ? !!d.sevElig : null} onPick={(v) => { patch({ sevElig: v }); patchUi({ sevAsked: true }); }} first="Yes, or I think so" second="No, or not sure" style={{ padding: '0 16px' }} />
                </Question>
              )}

              <div className="pi-card" style={{ gap: '14px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: '1 1 220px', minWidth: '0' }}>
                    <span style={{ fontSize: '16px', fontWeight: '700' }}>{C.ageq}</span>
                    <span style={{ fontSize: '15px', lineHeight: '1.45', color: '#3B3870' }}>Courts give more notice later in a career, because the next job tends to take longer to find.</span>
                  </div>
                  <label className="pi-field" style={{ display: 'flex', alignItems: 'center', height: '64px', padding: '0 16px', borderRadius: '16px', background: '#ECEBFB' }}><input className="pi-num pi-big" type="number" inputMode="numeric" min="15" max="90" aria-label={C.ageLabel} value={d.age} onChange={(e) => { patch({ age: digits(e.target.value, 2) }); setAgeDecView(null); }} style={{ width: '72px', border: '0', outline: '0', background: 'transparent', color: '#12103A', textAlign: 'center' }} /></label>
                </div>
                <div role="group" aria-label="Age, by decade" className="pi-dec">
                  {[20, 30, 40, 50, 60, 70].map((dc) => (
                    <Opt key={dc} on={dc === ageDec} onClick={() => { setAgeDecView(dc); if (ageValid) patch({ age: String(Math.max(15, Math.min(90, dc + (age % 10)))) }); }} style={{ minHeight: '44px', padding: '0 6px', borderRadius: '999px', fontSize: '15px' }}>{dc + 's'}</Opt>
                  ))}
                </div>
                {ageDec !== null && (
                  <div role="group" aria-label="Exact age" className="pi-yrs">
                    {Array.from({ length: 10 }, (_, i) => ageDec + i).filter((a) => a >= 15 && a <= 90).map((a) => {
                      const on = ageValid && a === age;
                      return <Opt key={a} on={on} onClick={() => { patch({ age: String(a) }); setAgeDecView(null); }} style={{ minHeight: '44px', padding: '0', borderRadius: '12px', fontSize: '15px', fontVariantNumeric: 'tabular-nums', background: on ? PINK : SOFT, color: INK }}>{String(a)}</Opt>;
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div key={3} className={`pi-step ${stepAnim}`}>
              {heading(C.h3, C.lede3)}
              <div className="pi-g2" style={{ gap: '14px' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span style={{ fontSize: '15px', fontWeight: '700' }}>Base salary</span>
                  <span className="pi-field" style={{ display: 'flex', alignItems: 'center', gap: '4px', height: '58px', padding: '0 16px', borderRadius: '16px', background: '#ECEBFB' }}><span aria-hidden="true" style={{ color: '#3B3870' }}>$</span><MoneyInput value={d.salary} onChange={(v) => patch({ salary: v })} style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', font: 'inherit', fontSize: '19px', color: '#12103A', fontVariantNumeric: 'tabular-nums' }} /></span>
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span style={{ fontSize: '15px', fontWeight: '700' }}>Bonus or commission, per year</span>
                  <span className="pi-field" style={{ display: 'flex', alignItems: 'center', gap: '4px', height: '58px', padding: '0 16px', borderRadius: '16px', background: '#ECEBFB' }}><span aria-hidden="true" style={{ color: '#3B3870' }}>$</span><MoneyInput value={d.bonus} onChange={(v) => patch({ bonus: v })} style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', font: 'inherit', fontSize: '19px', color: '#12103A', fontVariantNumeric: 'tabular-nums' }} /></span>
                </label>
              </div>
              {tc > 0 && <p aria-live="polite" style={{ margin: '-10px 0 0', fontSize: '15px', lineHeight: '1.45', color: '#3B3870' }}>That’s <strong style={{ fontWeight: '700', color: '#12103A' }}>{'$' + fmt(mo)} a month</strong> in total. Courts work from total pay, bonus included.</p>}
              <Question id="roleq" title={C.roleq} help={C.roleHelp}>
                <div className="pi-g2">
                  {C.roles.map(([id, label, desc]) => <Row2 key={id} on={id === d.role} onClick={() => patch({ role: id })} label={label} desc={desc} />)}
                </div>
              </Question>
              <div className="pi-g2" style={{ gap: '14px' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span style={{ fontSize: '15px', fontWeight: '700' }}>{C.titleLabel}</span>
                  <span className="pi-field" style={{ display: 'flex', alignItems: 'center', height: '58px', padding: '0 16px', borderRadius: '16px', background: '#ECEBFB' }}><input type="text" autoComplete="organization-title" value={d.jobTitle} onChange={(e) => patch({ jobTitle: e.target.value })} style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', font: 'inherit', fontSize: '18px', color: '#12103A' }} /></span>
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span style={{ fontSize: '15px', fontWeight: '700' }}>Industry</span>
                  <span className="pi-field" style={{ display: 'flex', alignItems: 'center', height: '58px', padding: '0 16px', borderRadius: '16px', background: '#ECEBFB' }}><select value={d.industry} onChange={(e) => patch({ industry: e.target.value })} style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', font: 'inherit', fontSize: '18px', color: '#12103A' }}><option value="">Choose one</option>{INDUSTRIES.map(([shown, stored]) => <option key={stored} value={stored}>{shown}</option>)}</select></span>
                </label>
              </div>
            </div>
          )}

          {step === 4 && (
            <div key={4} className={`pi-step ${stepAnim}`}>
              {heading(C.h4, C.lede4)}
              <div role="group" aria-label="Reason" className="pi-g2">
                {C.reasons.map(([id, label, desc]) => <Row2 key={id} on={id === d.reason} onClick={() => patch({ reason: id })} label={label} desc={desc} gap="3px" padding="15px 18px" />)}
              </div>
              {C.reasonNotes[d.reason] && <InfoNote key={d.reason}>{C.reasonNotes[d.reason]}</InfoNote>}
              {inducedBlock}
              {!E && (
                <div className="pi-gwide">
                  <Question id="badq" title="Was it handled badly?" help="Walked out in front of people, told after others knew, or misled about why. Courts can add damages for how a firing is done.">
                    <Pair value={d.badFaith} onPick={(v) => patch({ badFaith: v })} first="Yes, it was" second="No, it was decent" />
                  </Question>
                  {contractBlock}
                </div>
              )}
              {E && (
                <div className="pi-gwide">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <Question id="statusq" title="Has it happened yet?">
                      <Opt on={d.empTermStatus === 'planned'} onClick={() => patch({ empTermStatus: 'planned', badFaith: null })} style={{ padding: '0 16px', textAlign: 'left' }}>Not yet, it’s planned</Opt>
                      <Opt on={d.empTermStatus === 'completed'} onClick={() => patch({ empTermStatus: 'completed' })} style={{ padding: '0 16px', textAlign: 'left' }}>Yes, it’s done</Opt>
                      {d.empTermStatus === 'planned' && <InfoNote>Good. Your results include how to handle the meeting, which matters as much as the number.</InfoNote>}
                    </Question>
                    {d.empTermStatus === 'completed' && (
                      <Question id="badq" title="Was anything about it handled badly?" help="A public walk-out, others told first, or a misleading reason. Be candid: this changes the risk." note>
                        <Pair value={d.badFaith} onPick={(v) => patch({ badFaith: v })} first="Possibly" second="No, it was handled well" style={{ padding: '0 10px' }} />
                      </Question>
                    )}
                  </div>
                  {contractBlock}
                </div>
              )}
            </div>
          )}

          {step === 5 && !E && (
            <div key={5} className={`pi-step ${stepAnim}`}>
              {heading('Did they offer you anything?', 'If there’s an offer on the table, we’ll measure it against what you’re owed and draft your reply.')}
              <Pair value={d.hasOffer} onPick={(v) => patch({ hasOffer: v })} first="Yes, I have one" second="Not yet" />
              {amountCard}
              <div className="pi-gwide">
                {deadlineBlock}
                <Question id="relq" title="Have you signed anything yet?">
                  <Pair value={d.signedRelease} firstValue={false} onPick={(v) => patch({ signedRelease: v })} first="Not yet" second="Yes, I signed" />
                  {d.signedRelease === true && <InfoNote>That isn’t always the end. A release signed under pressure, without time for advice, or for less than the legal minimum can sometimes be set aside. Speak to a lawyer soon.</InfoNote>}
                </Question>
              </div>
              <Question id="jobq" title="Have you started a new job?">
                <div className="pi-g3">
                  {[['no', 'Not yet'], ['looking', 'Looking'], ['yes', 'Yes, started']].map(([id, label]) => <Opt key={id} on={id === d.newJob} onClick={() => patch({ newJob: id })} style={{ padding: '0 10px' }}>{label}</Opt>)}
                </div>
              </Question>
            </div>
          )}

          {step === 5 && E && (
            <div key={5} className={`pi-step ${stepAnim}`}>
              {heading('Anything that raises the risk?', 'These don’t change the notice range, but they change how careful the package needs to be.')}
              {(d.reason === 'pf' || d.reason === 'fc') && (
                <Question id="docq" title="What’s on file about the problem?">
                  <div className="pi-g2">
                    {[['pip', 'A formal improvement plan', 'With written results.'], ['written', 'Written warnings', 'Helpful, but may not be enough for cause.'], ['verbal', 'Verbal warnings only', 'Hard to prove in court.'], ['none', 'Nothing formal', 'Very high risk if you claim cause.']].map(([id, label, desc]) => <Row2 key={id} on={id === d.empDocLevel} onClick={() => patch({ empDocLevel: id })} label={label} desc={desc} gap="3px" padding="15px 18px" />)}
                  </div>
                </Question>
              )}
              <Question id="hrq" title="Are there any human rights factors?" help="For example pregnancy, disability or leave, a recent complaint, or age. These raise the risk a lot.">
                <Pair value={d.empHumanRights} onPick={(v) => patch({ empHumanRights: v })} first="Yes, possibly" second="No" />
                {d.empHumanRights === true && <InfoNote><strong style={{ fontWeight: '700' }}>This is a high-risk termination.</strong> Human rights claims can add damages with no cap, on top of a wrongful dismissal claim. Speak to employment counsel before you go ahead.</InfoNote>}
              </Question>
              <div className="pi-gwide">
                <Question id="groupq" title="Is this part of a group termination?" help="In Ontario, 50 or more people in four weeks triggers longer notice rules. Other provinces have similar thresholds.">
                  <Pair value={d.empGroupTerm} onPick={(v) => patch({ empGroupTerm: v })} first="Yes, several people" second="No, just this person" style={{ padding: '0 10px' }} />
                </Question>
                <Question id="ncq" title="Do they have a non-compete or non-solicit?" help="Many aren’t enforceable in Canada, but they can still help shape a clean exit.">
                  <Pair value={d.nonCompete} onPick={(v) => patch({ nonCompete: v })} first="Yes" second="No" />
                </Question>
              </div>
              <Question id="benq" title="Which benefits do they have?">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {BENS.map((b) => {
                    const on = (d.bens || []).includes(b.id);
                    return <button key={b.id} type="button" className="pi-btn pi-soft" onClick={() => toggleBen(b.id)} aria-pressed={on} style={{ minHeight: '44px', padding: '0 18px', border: '0', borderRadius: '999px', font: 'inherit', fontSize: '15px', cursor: 'pointer', ...pickStyle(on) }}>{BEN_LABELS[b.id]}</button>;
                  })}
                </div>
              </Question>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 14px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: '1 1 220px', minWidth: '0' }}>
                  <span id="vacl" style={{ fontSize: '17px', fontWeight: '700' }}>Unused vacation days</span>
                  <span style={{ fontSize: '15px', lineHeight: '1.45', color: '#3B3870' }}>It is owed separately.</span>
                </div>
                <div role="group" aria-labelledby="vacl" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button type="button" className="pi-btn" onClick={() => patch({ vacDays: vac > 1 ? String(vac - 1) : '' })} aria-label="Fewer days" style={{ width: '44px', height: '44px', border: '0', borderRadius: '999px', background: '#12103A', color: '#F7F6FF', font: 'inherit', fontSize: '20px', cursor: 'pointer' }}>−</button>
                  <span aria-live="polite" style={{ minWidth: '28px', textAlign: 'center', fontFamily: DISPLAY, fontSize: '24px', fontWeight: '650' }}>{vac}</span>
                  <button type="button" className="pi-btn" onClick={() => patch({ vacDays: String(Math.min(365, vac + 1)) })} aria-label="More days" style={{ width: '44px', height: '44px', border: '0', borderRadius: '999px', background: '#12103A', color: '#F7F6FF', font: 'inherit', fontSize: '20px', cursor: 'pointer' }}>+</button>
                </div>
              </div>
            </div>
          )}

          {step === 6 && E && (
            <div key={6} className={`pi-step ${stepAnim}`}>
              {heading('Have you planned a package?', 'If you have a number in mind, we’ll measure it against the exposure.')}
              <Pair value={d.hasOffer} onPick={(v) => patch({ hasOffer: v })} first="Yes, we have a number" second="Not yet" />
              {amountCard}
              {deadlineBlock}
            </div>
          )}

        </div></main>

        <div className="pi-foot"><div className="pi-foot-in">
          <button type="button" className="pi-btn pi-back" onClick={onBack} style={{ minHeight: '56px', padding: '0 16px', border: '0', borderRadius: '999px', background: 'transparent', color: '#12103A', font: 'inherit', fontSize: '16px', cursor: 'pointer' }}>Back</button>
          <span style={{ flex: '1 1 auto' }}></span>
          <button type="button" className="pi-btn pi-next" disabled={!ok} onClick={onNext} style={{ height: '56px', padding: '0 28px', border: '0', borderRadius: '999px', background: ok ? INK : 'rgba(18,16,58,.14)', color: ok ? PAPER : 'rgba(18,16,58,.55)', font: 'inherit', fontSize: '18px', fontWeight: '650', cursor: ok ? 'pointer' : 'not-allowed' }}>{nextLabel}</button>
        </div></div>
      </div>
    </div>
  );
}
