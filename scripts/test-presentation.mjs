// Checks src/lib/presentation.js against the app's real calc(), buildEmail() and buildLawyerReport().
// Adapted from the design handoff's tools/test-presentation.mjs to import the logic modules directly.
// Usage: node scripts/test-presentation.mjs
import { calc } from '../src/logic/calc.js';
import { buildEmail, buildLawyerReport, buildMemo } from '../src/logic/documents.js';
import { REASONS, TERMS } from '../src/logic/data.js';
import { FEATURES } from '../src/lib/features.js';
import * as P from '../src/lib/presentation.js';

let fails = 0;
const eq = (name, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) { fails++; console.log('FAIL', name, '\n  got     ', a, '\n  expected', b); } else console.log('ok  ', name); };

const base = { province: 'ON', age: '46', years: '7', months: '4', salary: '112000', bonus: '8000', role: 'exp', jobTitle: 'Senior Product Manager', sevElig: true, hasOffer: true, offFmt: 'wks', offWks: '16', reason: 're', induced: null, hasContract: false, contractTerms: false, contractAge: '', bens: ['health', 'pension'], industry: 'Technology', vacDays: '6', signedRelease: false, deadline: true, deadlineDays: '7', badFaith: false, newJob: 'looking', nonCompete: false };
const r = calc(base);
const ctx = { provinceName: 'Ontario', jobTitle: 'Senior Product Manager', tenureMonths: 88, age: 46 };

eq('sample: legal minimum', r.esaAmt, 32308);
eq('sample: court range', [r.cLA, r.cMA, r.cHA], [50050, 75900, 102887]);
eq('sample: offer', Math.round(r.off), 36923);
eq('case', P.offerCase(r), 'belowRange');
eq('hero line', P.heroLine(r, ctx), 'Ontario. Senior Product Manager, 7 years and 4 months, age 46.');
eq('verdict headline', P.verdict(r, ctx).headline, 'Their offer is $38,977 short of what a court would likely award.');
eq('verdict body', P.verdict(r, ctx).body, 'You were offered $36,923, about 3.7 months of pay. That clears the legal minimum, but it’s well under the 5 to 10.3 months a court would likely give someone in your position. You have real room to ask for more.');
const s = P.chartScale(r);
eq('chart axis', s.axisMax, 110000);
eq('chart positions', [s.minimum, s.offer, s.rangeStart, s.rangeWidth, s.midpoint, s.highEndFromRight], [29.37, 33.57, 45.5, 48.03, 69, 6.47]);
eq('slider', [s.sliderMin, s.sliderMax, s.sliderStart], [20000, 110000, 60000]);
const email = buildEmail(r);
eq('tone', email.tone, 'firm');
const paras = P.letterParagraphs(email.text);
eq('letter paragraph count', paras.length, 7);
eq('letter notes present', paras.map((p) => !!p.note), [false, true, true, true, true, true, true]);
eq('letter para 4 opens', paras[3].text.slice(0, 40), 'The offer of $36,923 (3.7 months) falls ');
eq('steps', P.nextSteps(r, email, { f: 6072 }).map((x) => x.title), ['Don’t sign this week', 'Send a counter-offer', 'Have a lawyer look before you agree']);
eq('step 2 body', P.nextSteps(r, email, {})[1].body, 'Your letter asks for 7.6 months, $75,900. The tone is firm, because the gap is wide.');
eq('tenure label', [P.tenureLabel(88), P.tenureLabel(11), P.tenureLabel(36), P.tenureLabel(0)], ['7 years, 4 months', '11 months', '3 years', 'Under a month']);

// Every tier: every paragraph gets a note except the salutation.
// With the letter switched on, the verdict keeps its original wording.
eq('verdict mentions the letter when it is on', /your letter/i.test(P.verdict(calc({ ...base, hasOffer: false }), ctx, true).body), true);

const tiers = [
  ['belowMinimum', { offFmt: 'amt', offAmt: '20000' }],
  ['belowRange', {}],
  ['belowMidpoint', { offFmt: 'amt', offAmt: '60000' }],
  ['atMidpoint', { offFmt: 'amt', offAmt: '80000' }],
  ['aboveRange', { offFmt: 'amt', offAmt: '120000' }],
  ['none', { hasOffer: false }],
  ['belowRange + bad faith + Waksdale clause', { badFaith: true, hasContract: true, contractTerms: true, contractAge: 'recent' }]
];
for (const [name, over] of tiers) {
  const rr = calc({ ...base, ...over });
  const em = buildEmail(rr);
  const ps = P.letterParagraphs(em.text);
  const missing = ps.filter((p, i) => i > 0 && !p.note).map((p) => p.text.slice(0, 50));
  eq('notes on every paragraph: ' + name, missing, []);
  if (!name.includes('+')) eq('case: ' + name, P.offerCase(rr), name);
  if (!P.letterIntro(em)) { fails++; console.log('FAIL intro', name); }
  P.verdict(rr, ctx); P.nextSteps(rr, em, null); P.chartScale(rr);
}
// The on-screen brief must say exactly what the copied text says.
const squash = (t) => t.replace(/\s+/g, ' ').toLowerCase();
for (const [name, over] of tiers) {
  const rr = calc({ ...base, ...over });
  const text = squash(buildLawyerReport(rr));
  const secs = P.briefSections(rr, { reasonLabel: (REASONS.find((x) => x.id === rr.reason) || {}).l });
  const missing = [];
  for (const sec of secs) for (const rw of sec.rows || []) if (!text.includes(squash(rw.value)) && rw.label !== 'Unjust dismissal' && rw.label !== 'Action') missing.push(sec.title + ' / ' + rw.label + ': ' + rw.value);
  eq('brief rows match the report text: ' + name, missing, []);
}

/* ── The letter switched off (src/lib/features.js) ── */
// Nothing the results screen says may point at a letter Parachute would draft.
const drafted = /your letter|the letter|negotiation letter|demand letter|letter generated/i;
const cases = [...tiers, ['signed release', { signedRelease: true }], ['no deadline', { deadline: false, deadlineDays: '' }], ['long deadline', { deadlineDays: '21' }], ['for cause', { reason: 'fc' }]];
for (const [name, over] of cases) {
  const rr = calc({ ...base, ...over });
  const v = P.verdict(rr, ctx, false);
  const steps = P.nextSteps(rr, null, null);
  const memo = P.liveMemo(buildMemo(rr), false);
  const said = [v.headline, v.body, ...steps.flatMap((x) => [x.title, x.body]), ...memo.map((b) => b.body)].filter((t) => drafted.test(t));
  eq('letter off, nothing mentions it: ' + name, said, []);
  eq('letter off, three steps: ' + name, steps.every((x) => x.title && x.body) && steps.length, 3);
  eq('letter on, memo untouched: ' + name, P.liveMemo(buildMemo(rr), true), buildMemo(rr));
}
eq('letter off, terms do not mention letters', /letter/i.test(P.liveTerms(TERMS, false)), false);
eq('letter off, terms keep all ten sections', P.liveTerms(TERMS, false).split('\n\n').length, TERMS.split('\n\n').length);
eq('letter on, terms untouched', P.liveTerms(TERMS, true), TERMS);
eq('the switch is a plain true or false', typeof FEATURES.letter, 'boolean');
console.log('letter is switched ' + (FEATURES.letter ? 'ON' : 'OFF'));
console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);
