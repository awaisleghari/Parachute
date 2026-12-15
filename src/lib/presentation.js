/*
  Parachute redesign: presentation helpers.
  Pure functions that turn the existing calc(d) result (`r`) and buildEmail(r) result into the
  numbers, positions and sentences the new screens show. They do not change any legal logic.

  Drop into src/lib/presentation.js. Tested against the sample case in docs/07-data-mapping.md
  (see tools/test-presentation.mjs).

  Money formatting matches the design: "$36,923" (en-CA, no cents).
*/

import { FEATURES } from './features.js';

export const money = (n) => '$' + new Intl.NumberFormat('en-CA').format(Math.round(n));
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const monthsWord = (m) => (m === 1 ? '1 month' : m + ' months');

/* ── Tenure and age ──────────────────────────────────────────────────── */

// The intake keeps tenure as whole months. The repo's `d` keeps years and months as strings.
export const tenureFromD = (d) => (parseInt(d.years, 10) || 0) * 12 + (parseInt(d.months, 10) || 0);
export const tenureToD = (t) => ({ years: String(Math.floor(t / 12)), months: String(t % 12) });

// "7 years, 4 months" / "11 months" / "3 years" / "Under a month"
export function tenureLabel(t) {
  const y = Math.floor(t / 12), m = t % 12;
  if (t < 1) return 'Under a month';
  if (y === 0) return plural(m, 'month');
  if (m === 0) return plural(y, 'year');
  return plural(y, 'year') + ', ' + plural(m, 'month');
}

// Start date <-> tenure, counted from today's month. today = new Date().
export const monthIndex = (date) => date.getFullYear() * 12 + date.getMonth();
export const startFromTenure = (t, today = new Date()) => {
  const i = monthIndex(today) - t;
  return { year: Math.floor(i / 12), month: i % 12 };
};
export const tenureFromStart = (year, month, today = new Date()) => Math.max(0, monthIndex(today) - (year * 12 + month));

/* ── Places ──────────────────────────────────────────────────────────── */

// UI names for the 14 jurisdictions. r.pn (the repo's PROVS[code].n) stays as it is inside the
// letter and the brief, because those are the user's own drafting. These are for the interface only.
export const PLACES = {
  ON: 'Ontario', BC: 'British Columbia', AB: 'Alberta', QC: 'Quebec', SK: 'Saskatchewan', MB: 'Manitoba',
  NS: 'Nova Scotia', NB: 'New Brunswick', NL: 'Newfoundland and Labrador', PE: 'Prince Edward Island',
  YT: 'Yukon', NT: 'Northwest Territories', NU: 'Nunavut', FED: 'Federally regulated job'
};
export function placeContext(code) {
  if (code === 'FED') return { provinceName: 'Federally regulated job', law: 'Federal law', where: 'for federally regulated jobs' };
  const n = PLACES[code] || '';
  return { provinceName: n, law: n + '’s law', where: 'in ' + n };
}

/* ── The offer: which case are we in? ────────────────────────────────── */

// Mirrors the tiers in buildEmail(r), plus a split of "at or above midpoint" at the high end.
export function offerCase(r) {
  if (r.off === null) return 'none';
  if (r.off < r.esaAmt) return 'belowMinimum';
  if (r.off < r.cLA) return 'belowRange';
  if (r.off < r.cMA) return 'belowMidpoint';
  if (r.off < r.cHA) return 'atMidpoint';
  return 'aboveRange';
}

/* ── Results hero ────────────────────────────────────────────────────── */

export function heroLine(r, ctx) {
  // ctx: { provinceName, jobTitle, tenureMonths, age }
  const t = tenureLabel(ctx.tenureMonths).replace(', ', ' and ');
  const who = [ctx.provinceName + '.', (ctx.jobTitle ? ctx.jobTitle + ', ' : '') + t + ', age ' + ctx.age + '.'];
  return who.join(' ');
}

// `letter`: whether the letter is offered (src/lib/features.js). Two of the paragraphs mention it.
export function verdict(r, ctx, letter = FEATURES.letter) {
  const c = offerCase(r);
  const gap = r.off !== null ? r.cMA - r.off : 0;
  const off = r.off !== null ? 'You were offered ' + money(r.off) + ', about ' + r.offMo + ' months of pay.' : '';
  const range = r.cL + ' to ' + r.cH + ' months';
  switch (c) {
    case 'belowMinimum':
      return {
        headline: 'Their offer is below the legal minimum.',
        body: off + ' ' + (ctx.law || ctx.provinceName + '’s law') + ' guarantees at least ' + money(r.esaAmt) + ', ' + plural(r.totW, 'week') + ' of pay, and that can’t be signed away. A court would likely give someone in your position ' + range + '.'
      };
    case 'belowRange':
      return {
        headline: 'Their offer is ' + money(gap) + ' short of what a court would likely award.',
        body: off + ' That clears the legal minimum, but it’s well under the ' + range + ' a court would likely give someone in your position. You have real room to ask for more.'
      };
    case 'belowMidpoint':
      return {
        headline: 'Their offer is in range, ' + money(gap) + ' under the middle of it.',
        body: off + ' That’s inside the ' + range + ' a court would likely award, but below the midpoint of ' + monthsWord(r.cM) + '. It’s worth asking for more.'
      };
    case 'atMidpoint':
      return {
        headline: 'Their offer is close to what a court would likely award.',
        body: off + ' A court would likely give ' + range + ', with ' + monthsWord(r.cM) + ' in the middle. ' + (letter ? 'The number holds up, so your letter asks for the extras instead: benefits, bonus, a reference.' : 'The number holds up, so the room left is in the extras: benefits, bonus, a reference.')
      };
    case 'aboveRange':
      return {
        headline: 'Their offer is above the usual court range.',
        body: off + ' Courts would likely award ' + range + ', so this is a good outcome. Have a lawyer check the release before you sign.'
      };
    default:
      return {
        headline: 'A court would likely award you ' + money(r.cLA) + ' to ' + money(r.cHA) + '.',
        body: 'That’s ' + range + ' of pay. The legal minimum in ' + ctx.provinceName + ' is ' + money(r.esaAmt) + '. ' + (letter ? 'Your letter sets out this range before they name a number, so their first offer is measured against it.' : 'Knowing this range before they name a number gives you something to measure their first offer against.')
      };
  }
}

/* ── Range chart ─────────────────────────────────────────────────────── */

// All horizontal positions on the chart and the ground strip are percentages of one axis.
// For the sample case this gives axisMax 110,000 and the exact positions used in the design:
// minimum 29.37%, offer 33.57%, range starts 45.5% and spans 48.03%, midpoint 69%, high end 93.53%.
export function chartScale(r) {
  const top = Math.max(r.cHA, r.off || 0, r.esaAmt);
  const axisMax = Math.ceil((top * 1.069) / 1000) * 1000;
  const pct = (v) => Math.round((v / axisMax) * 10000) / 100;
  return {
    axisMax,
    minimum: pct(r.esaAmt),
    offer: r.off !== null ? pct(r.off) : null,
    rangeStart: pct(r.cLA),
    rangeWidth: Math.round(((r.cHA - r.cLA) / axisMax) * 10000) / 100,
    midpoint: pct(r.cMA),
    highEndFromRight: Math.round((100 - pct(r.cHA)) * 100) / 100,
    // The gap bracket runs from the offer marker's right edge to the midpoint (only when off < cMA).
    gap: r.off !== null && r.off < r.cMA ? { left: pct(r.off), width: Math.round((pct(r.cMA) - pct(r.off)) * 100) / 100 } : null,
    // The what-if slider spans the same axis.
    sliderMin: Math.round((axisMax * 0.18) / 1000) * 1000,
    sliderMax: axisMax,
    sliderStart: Math.round((r.cLA * 1.2) / 5000) * 5000
  };
}

export function whatIfVerdict(x, r) {
  if (x < r.esaAmt) return 'That would be below the legal minimum. They can’t lawfully offer less than ' + money(r.esaAmt) + '.';
  if (x < r.cLA) return 'Better, but still under what a court would likely award. Keep pushing toward ' + money(r.cMA) + '.';
  if (x < r.cMA) return 'That’s inside the court range, ' + money(r.cMA - x) + ' below the midpoint. Worth one more round, and a call to a lawyer.';
  if (x < r.cHA) return 'That’s at or above the midpoint. A strong result. Now negotiate the extras: benefits, bonus, a reference.';
  return 'That’s above the typical range. Very likely a good outcome; have a lawyer check the release before you sign.';
}
export const whatIfLabel = (r) => (r.off === null ? 'If they offer you ' : 'If they come back with ');

/* ── What to do next (three steps) ───────────────────────────────────── */

const TONE = {
  aggressive: { chip: 'Assertive tone', word: 'assertive' },
  firm: { chip: 'Firm tone', word: 'firm' },
  measured: { chip: 'Measured tone', word: 'measured' },
  strategic: { chip: 'Strategic tone', word: 'strategic' },
  preemptive: { chip: 'Opening position', word: 'opening' }
};
export const toneChip = (email) => TONE[email.tone].chip;

// `email` is buildEmail(r) when the letter is offered, and null when it is not (src/lib/features.js).
// Without it, steps 1 and 2 make the same points without pointing at a letter.
export function nextSteps(r, email, roi) {
  const days = parseInt(r.dlDays, 10) || 0;
  let one;
  if (r.sr) one = { title: 'Call a lawyer this week', body: 'You’ve signed a release. That can sometimes be undone, but timing matters. Take the brief to a lawyer as soon as you can.' };
  else if (r.dl && days && days <= 7) one = { title: 'Don’t sign this week', body: 'They gave you ' + plural(days, 'day') + '. That’s very little for a decision this size. ' + (email ? 'Ask for more time in writing; your letter already does.' : 'You can ask for more time, and it’s best to ask in writing.') };
  else if (r.dl) one = { title: 'Don’t sign yet', body: (days ? 'You have ' + plural(days, 'day') + '. ' : '') + 'Use the time. Nothing needs signing until you’ve sent your reply and heard back.' };
  else one = { title: 'Don’t sign yet', body: 'There’s no deadline, so take the time. ' + (email ? 'Nothing needs signing until you’ve had an answer to your letter.' : 'Nothing needs signing until you’re sure what the offer is worth.') };

  let two;
  if (email) {
    switch (email.tone) {
      case 'aggressive': two = { title: 'Send a counter-offer', body: 'Your letter points out the offer is below the law and asks for ' + r.cH + ' months, ' + money(r.cHA) + '. The tone is assertive, because the offer breaks the minimum.' }; break;
      case 'firm': two = { title: 'Send a counter-offer', body: 'Your letter asks for ' + r.cM + ' months, ' + money(r.cMA) + '. The tone is firm, because the gap is wide.' }; break;
      case 'measured': two = { title: 'Send a counter-offer', body: 'Your letter asks for ' + r.cM + ' months, ' + money(r.cMA) + '. The tone is measured, because you’re close.' }; break;
      case 'strategic': two = { title: 'Ask for the extras', body: 'The number holds up, so your letter doesn’t argue it. It asks for benefits, bonus, vacation pay and a reference instead.' }; break;
      default: two = { title: 'Set your number first', body: 'Your letter tells them what a fair package looks like before they make an offer: ' + r.cM + ' months, ' + money(r.cMA) + '.' };
    }
  } else {
    const gap = r.off !== null ? money(r.cMA - r.off) : '';
    switch (offerCase(r)) {
      case 'belowMinimum': two = { title: 'Know where the floor is', body: 'The offer is below the legal minimum of ' + money(r.esaAmt) + ', and that minimum can’t be signed away. The strategy notes below set out where a reply can start.' }; break;
      case 'belowRange': two = { title: 'Plan your reply', body: 'The gap to the court midpoint is ' + gap + '. The strategy notes below set out where to open, what to aim for, and the point to think hard below.' }; break;
      case 'belowMidpoint': two = { title: 'Plan your reply', body: 'You’re inside the court range, ' + gap + ' under its midpoint. The strategy notes below set out what to aim for and which extras to raise.' }; break;
      case 'none': two = { title: 'Know your range first', body: 'They haven’t named a number yet. A court would likely award ' + r.cL + ' to ' + r.cH + ' months, with ' + monthsWord(r.cM) + ', ' + money(r.cMA) + ', in the middle. Have that range in mind before they do.' }; break;
      default: two = { title: 'Look at the extras', body: 'The number holds up, so the room left is in the extras: benefits, bonus, vacation pay and a reference. The strategy notes below go through them.' };
    }
  }

  const three = roi
    ? { title: 'Have a lawyer look before you agree', body: 'On a gap this size, a lawyer can often recover more than their fee. Many offer a free first call. Send them the brief so you don’t pay for intake.' }
    : { title: 'Have a lawyer look before you agree', body: 'A lawyer can check the release and the details before you sign. Send them the brief so the first call starts with your case.' };
  return [one, two, three];
}

/* ── Wording that changes while the letter is switched off ───────────── */

/*
  The strategy memo (buildMemo) and the Terms of Use (TERMS) are the owner's drafting and live in
  src/logic, which is never edited. Both mention the letter in a few places. While the letter is
  switched off, these two functions take those mentions out of the copy that is shown and copied;
  the originals stay as written and come back on their own when the switch is turned on.
  Each entry is [the original wording, what is shown instead].
*/
const MEMO_WITHOUT_LETTER = [
  ['Send your counter-offer in writing. Use the negotiation letter generated by this tool as a starting point, edited in your own voice. Send it by email so there is a paper trail.', 'Send your counter-offer in writing, in your own voice. Send it by email so there is a paper trail.'],
  ['using the letter and guidance above', 'using the guidance above']
];
const TERMS_WITHOUT_LETTER = [
  ['severance estimates, negotiation letters, lawyer reports,', 'severance estimates, lawyer reports,'],
  ['Any negotiation letters, demand letters, lawyer reports, or other documents generated by this tool', 'Any lawyer reports or other documents generated by this tool']
];
const swap = (text, pairs) => pairs.reduce((t, [from, to]) => t.split(from).join(to), text);

// blocks: buildMemo(r), a list of { t, body }.
export function liveMemo(blocks, letter = FEATURES.letter) {
  return letter ? blocks : blocks.map((b) => ({ ...b, body: swap(b.body, MEMO_WITHOUT_LETTER) }));
}
export function liveTerms(terms, letter = FEATURES.letter) {
  return letter ? terms : swap(terms, TERMS_WITHOUT_LETTER);
}

/* ── The letter: paragraphs and plain-English notes ─────────────────── */

export function letterIntro(email) {
  return {
    aggressive: 'Their offer is below the legal minimum, so the letter leads with that and asks for the high end of the court range.',
    firm: 'Their offer is below what a court would likely award, so the letter says so plainly and asks for the midpoint. Had the offer been closer, the tone would be softer.',
    measured: 'Their offer is in the range but under the midpoint, so the letter makes a calm case for more and asks for the midpoint.',
    strategic: 'Their offer holds up. The letter doesn’t argue the number; it asks for the extras: benefits, bonus, vacation pay and a reference.',
    preemptive: 'There’s no offer yet, so the letter sets out what a fair package looks like before they name a number.'
  }[email.tone];
}

const REQUESTS = 'What you’re asking for. Each item is something you can trade during the back and forth.';
const CLOSE = 'Sets a clear date to reply. Remove the cc line if you haven’t hired anyone.';
const NOTES = [
  [/^Dear \[Name\],$/, ''],
  [/^I write in response .*independent advice\.$/s, 'If you haven’t spoken to anyone yet, change the last sentence to “I have reviewed the terms carefully.”'],
  [/^I write following our conversation/, 'Put in the date you were told. Keep this part to the facts.'],
  [/^I will be direct:/, 'Says you won’t sign away your claims at this price, without closing the door to a deal.'],
  [/^I must be direct:/, 'Points out the offer is below what the law requires. The minimum can’t be signed away, so a release for less won’t hold.'],
  [/^I cannot execute a release on these terms, and I will not be negotiating/, 'Says you won’t bargain from a number that breaks the law.'],
  [/^The offer of /, 'The heart of the letter. It names the four things courts weigh, your range, and the size of the gap.'],
  [/^For context, as /, 'Shows where a court would likely land, so they can see how far off the offer is.'],
  [/^After careful analysis/, 'Says the offer falls short without calling it unfair.'],
  [/^As .*the case law in /s, 'Sets out the four things courts weigh and the range they point to.'],
  [/^As /, 'The heart of the letter. It names the four things courts weigh, your range, and the size of the gap.'],
  [/^The manner of my dismissal/, 'Courts can add damages when a firing is handled badly. Wallace and Honda Canada v. Keays are the Supreme Court of Canada decisions on this.'],
  [/^Regarding the termination provision/, 'Waksdale is a 2020 Ontario Court of Appeal decision that has voided many termination clauses. This tells them you won’t be held to yours.'],
  [/deadline.*Wallace; Honda Canada v\. Keays/s, 'Wallace and Honda Canada v. Keays are Supreme Court of Canada decisions about an employer’s duty to act in good faith when ending a job.'],
  [/^I am prepared to work toward a resolution/, 'Doesn’t accept or praise the number. It moves straight to what else you want.'],
  [/^Specifically, I require/, REQUESTS],
  [/^I am prepared to resolve/, REQUESTS],
  [/^I would like to resolve this constructively/, REQUESTS],
  [/^I have not yet received a formal separation proposal/, 'Explains why you’re writing first. Naming a range early anchors their offer to it.'],
  [/^A proposal in the range of/, REQUESTS],
  [/^I would also ask that the acceptance deadline/, 'Asks for more time without making it a fight.'],
  [/^I expect a (response|revised proposal) within/, CLOSE],
  [/^I am available to discuss/, 'Sets a date to reply and keeps the door open.'],
  [/^I would welcome the opportunity/, 'Sets a date to reply and keeps the door open.'],
  [/^I am hopeful we can reach/, 'Sets a date to reply and keeps the door open.']
];

// Splits buildEmail(r).text into the paragraphs the letter page shows, each with its note.
// Numbered lists stay with the paragraph that introduces them; the sign-off stays with the last paragraph.
export function letterParagraphs(text) {
  const blocks = text.split(/\n{2,}/).map((b) => b.replace(/^\n+|\n+$/g, '')).filter(Boolean);
  const out = [];
  for (const b of blocks) {
    const attach = /^\d+\. /.test(b) || /^Yours truly,/.test(b) || /^cc: /.test(b);
    if (attach && out.length) out[out.length - 1].text += '\n\n' + b;
    else out.push({ text: b });
  }
  return out.map((p, i) => {
    const hit = NOTES.find(([re]) => re.test(p.text));
    return { text: p.text, note: hit ? hit[1] : '', first: i === 0, last: i === out.length - 1 };
  });
}

/* ── Lawyer brief: on-screen rows ────────────────────────────────────── */

// The on-screen brief shows the same facts as buildLawyerReport(r), in the same words, as rows.
// "Copy text", "Email" and the PDF use buildLawyerReport(r) itself, unchanged.
// reasonLabel: the REASONS / EMP_REASONS label for r.reason (pass it in from App.jsx).
// name / employer: the two blanks the person can fill on the brief page ('' shows the placeholder).
export function briefSummary(r) {
  const days = parseInt(r.dlDays, 10) || 0;
  return [
    r.off !== null ? { label: 'Offer', value: money(r.off), sub: r.offMo + ' months' } : { label: 'Offer', value: 'None yet', sub: 'No number on the table' },
    { label: 'Common law midpoint', value: money(r.cMA), sub: r.cM + ' months' },
    r.dl ? { label: 'Signing deadline', value: days ? plural(days, 'day') : 'Yes', sub: 'Extension advisable' } : { label: 'Signing deadline', value: 'None', sub: 'No time pressure' },
    r.sr ? { label: 'Release', value: 'Signed', sub: 'Assess enforceability now' } : { label: 'Release', value: 'Not signed', sub: 'Full options open' }
  ];
}

export function briefSections(r, { reasonLabel, name = '', employer = '' }) {
  const row = (label, value) => ({ label, value });
  const s1 = [
    row('Name', name || '[Client Name]'), row('Age', String(r.age)), row('Title', r.jt || r.rl),
    row('Employer', employer || '[Employer Name]'), row('Industry', r.industry || 'Not specified'),
    row('Tenure', r.yrs + ' years'), row('Base salary', money(r.sal))
  ];
  if (r.bonus > 0) s1.push(row('Variable compensation', money(r.bonus)));
  s1.push(row('Total compensation', money(r.tc)), row('Role level', r.rl));
  if (r.vd > 0) s1.push(row('Accrued vacation', r.vd + ' days (' + money(r.vp) + ')'));

  const s2 = [
    row('Jurisdiction', r.pn + ' (' + r.esa + ')'), row('Reason', reasonLabel || 'Not specified'),
    row('Inducement', r.ind ? 'Yes — client reports being recruited from prior position' : 'No'),
    row('Bad faith in manner', r.bf ? 'Yes — client reports improper conduct in termination process' : 'No / not reported'),
    row('Release signed', r.sr ? 'YES — ASSESS ENFORCEABILITY IMMEDIATELY' : 'No'),
    row('New employment', r.newJob === 'yes' ? 'Secured' : r.newJob === 'looking' ? 'Actively searching' : 'Not yet'),
    row('Non-compete/non-solicit', r.nc ? 'Yes — review for enforceability' : 'No / not reported')
  ];

  const s3 = !r.hasContract || r.ci.m === 1
    ? { text: 'No written termination clause identified. Common law reasonable notice applies in full.' }
    : { rows: [row('Written contract', 'Yes'), row('Termination clause', 'Present'), row('Age of contract', r.contractAge || 'Unknown'), row('Preliminary assessment', r.ci.note), row('Action', 'Review clause for Waksdale compliance and ESA floor issues.')] };

  const s4 = [row('Termination pay (ESA)', r.tw + ' weeks (' + money(r.tw * r.wk) + ')')];
  if (r.hs) s4.push(row('Severance pay (ESA)', r.sw + ' weeks (' + money(r.sw * r.wk) + ')'));
  s4.push(row('Total statutory', r.totW + ' weeks (' + money(r.esaAmt) + ')'),
    row('Conservative', r.cL + ' months (' + money(r.cLA) + ')'), row('Midpoint', r.cM + ' months (' + money(r.cMA) + ')'), row('Aggressive', r.cH + ' months (' + money(r.cHA) + ')'),
    row('Age modifier', r.age >= 55 ? 'High' : r.age >= 45 ? 'Moderate-high' : r.age >= 35 ? 'Moderate' : 'Low'), row('Role modifier', r.rl));
  if (r.ind) s4.push(row('Inducement uplift', '+' + r.indPct + '%'));
  if (r.bf) s4.push(row('Bad faith uplift', '+10%'));
  if (r.ci.m < 1) s4.push(row('Contract discount', Math.round((1 - r.ci.m) * 100) + '% (subject to enforceability review)'));
  if (r.salTier) s4.push(row('Compensation band uplift', '+6-12% (TC exceeds $300,000)'));
  if (r.civil) s4.push(row('Note', 'Quebec civil law jurisdiction. Art. 2091 C.c.Q. applies.'));

  const sections = [
    { n: 1, title: 'Client profile', rows: s1 },
    { n: 2, title: 'Termination details', rows: s2 },
    { n: 3, title: 'Contract analysis', ...s3 },
    { n: 4, title: 'Quantum assessment', rows: s4 }
  ];
  let n = 5;
  if (r.off !== null || r.ujd) {
    const s5 = [];
    if (r.off !== null) {
      s5.push(row('Offer', money(r.off) + ' (' + r.offMo + ' months equivalent)'),
        row('vs. statutory floor', r.off >= r.esaAmt ? 'Above' : 'BELOW — NON-COMPLIANT'),
        row('vs. CL midpoint', r.off >= r.cMA ? 'at or above' : money(r.cMA - r.off) + ' below'),
        row('Assessment', r.off < r.esaAmt ? 'Below statutory minimum. Strong position.' : r.off < r.cLA ? 'Below common law range. Strong negotiation position.' : r.off < r.cMA ? 'Below midpoint. Room to negotiate.' : 'At or above midpoint.'));
    }
    if (r.ujd) s5.push(row('Unjust dismissal', r.ujd.statute + '. Client meets the ' + r.ujd.threshold + ' threshold. Unjust dismissal complaint may be available. Remedies may include reinstatement and back pay. Assess as alternative or parallel track.'));
    sections.push({ n: n++, title: r.off !== null ? 'Offer analysis' : 'Unjust dismissal', rows: s5 });
  }
  const s6 = [];
  if (r.sr) s6.push(row('Priority', 'Assess release enforceability. Consider: duress, independent legal advice, adequacy of consideration, compliance with ESA floor.'));
  s6.push(row('Target', r.cM + ' months (' + money(r.cMA) + ')'), row('Opening position', r.cH + ' months (' + money(r.cHA) + ')'), row('Floor (do not accept below)', r.cL + ' months (' + money(r.cLA) + ')'));
  if ((r.bens || []).length > 0) s6.push(row('Include', 'Benefits continuation, pro-rated bonus, vacation payout, reference'));
  if (r.dl) s6.push(row('Note', 'Client reports a signing deadline' + (r.dlDays ? ' of ' + r.dlDays + ' days' : '') + '. Consider requesting extension.'));
  sections.push({ n: n++, title: 'Recommended strategy', rows: s6 });
  sections.push({ n: n++, title: 'Documents to request from client', docs: BRIEF_DOCS });
  return sections;
}

export const BRIEF_DOCS = ['Employment contract (all versions)', 'Termination letter', 'Severance offer and any release', 'Last 3 pay stubs', 'T4 for last 2 years', 'Benefits booklet', 'Stock option/RSU plan documents', 'Performance reviews (last 2 years)', 'ROE (Record of Employment)', 'Any correspondence re: termination', 'Non-compete / non-solicitation agreements'];
