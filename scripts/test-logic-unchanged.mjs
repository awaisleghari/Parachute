// Proves the legal logic in src/logic/ behaves exactly like the original single-file App.jsx.
// Usage: git show <original-commit>:src/App.jsx > /tmp/App.old.jsx && node scripts/test-logic-unchanged.mjs /tmp/App.old.jsx
// It evaluates the original functions straight out of the old file and compares every output,
// character for character, with the new modules across a few thousand generated cases.
import fs from 'fs';
import { calc, $ } from '../src/logic/calc.js';
import { buildEmail, buildLawyerReport, buildMemo } from '../src/logic/documents.js';
import * as D from '../src/logic/data.js';

const lines = fs.readFileSync(process.argv[2], 'utf8').split('\n');
const at = (p, from = 0) => lines.findIndex((l, i) => i >= from && l.startsWith(p));
const block = (startPrefix) => { const a = at(startPrefix); const b = at('/* ═══', a); return lines.slice(a, b).join('\n'); };
const guide = (() => { const a = at('const GUIDE_DATA = ['); const b = at('];', a); return lines.slice(a, b + 1).join('\n'); })();
const terms = lines.find((l) => l.trim().startsWith('const TERMS = ')).trim();
const empty = lines.find((l) => l.startsWith('const EMPTY = '));
const code = lines.slice(at('const PROVS = {'), at('const $ = n =>') + 1).join('\n') + '\n' + block('function buildEmail(r)') + '\n' + block('function buildLawyerReport(r)') + '\n' + block('function buildMemo(r)') + '\n' + guide + '\n' + terms + '\n' + empty +
  '\nreturn { calc, buildEmail, buildLawyerReport, buildMemo, PROVS, ROLES, REASONS, EMP_REASONS, INDS, BENS, GUIDE_DATA, TERMS, EMPTY, $ };';
const O = new Function(code)();

let fails = 0, n = 0;
const same = (name, a, b) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { fails++; if (fails < 10) console.log('FAIL', name); } };
const fnStr = (o) => JSON.stringify(o, (k, v) => (typeof v === 'function' ? v.toString() : v));
same('PROVS', fnStr(O.PROVS), fnStr(D.PROVS));
for (const k of ['ROLES', 'REASONS', 'EMP_REASONS', 'INDS', 'BENS', 'GUIDE_DATA', 'TERMS', 'EMPTY']) same(k, O[k], D[k]);
same('$', O.$(123456.7), $(123456.7));

// A seeded generator so the run is repeatable.
let seed = 20261208; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const pick = (a) => a[Math.floor(rnd() * a.length)];
for (let i = 0; i < 4000; i++) {
  const hasContract = pick([null, true, false]);
  const d = { ...D.EMPTY,
    province: pick(Object.keys(D.PROVS)), age: String(pick([22, 34, 35, 44, 45, 46, 54, 55, 63])), years: String(pick([0, 0, 1, 2, 3, 4, 5, 7, 9, 10, 12, 15, 22, 31])), months: String(pick([0, 2, 3, 4, 6, 11])),
    salary: String(pick([38000, 61000, 112000, 180000, 295000, 320000, 450000])), bonus: pick(['', '0', '8000', '40000']), role: pick(D.ROLES).id, jobTitle: pick(['', 'Senior Product Manager', 'analyst', 'Engineer']),
    sevElig: pick([true, false]), hasOffer: pick([true, true, false]), offFmt: pick(['amt', 'wks', 'mos']), offAmt: String(pick([5000, 20000, 36923, 60000, 80000, 120000, 400000])), offWks: String(pick([2, 8, 16, 40])), offMos: String(pick([1, 4, 9, 20])),
    reason: pick(['wc', 're', 'pf', 'fc', 'cd', 'un', 'pr', '']), induced: pick([null, true, false]), hasContract, contractTerms: hasContract ? pick([true, false]) : false, contractAge: pick(['', 'recent', 'old', 'unsure']),
    bens: D.BENS.filter(() => rnd() < 0.35).map((b) => b.id), industry: pick(['', ...D.INDS]), vacDays: pick(['', '0', '6', '12.5']), signedRelease: pick([null, true, false]),
    deadline: pick([null, true, false]), deadlineDays: pick(['', '3', '7', '10', '14', '30']), badFaith: pick([null, true, false]), newJob: pick(['', 'no', 'looking', 'yes']), nonCompete: pick([null, true, false]),
    empTermStatus: pick(['', 'planned', 'completed']), empDocLevel: pick(['', 'pip', 'written', 'verbal', 'none']), empHumanRights: pick([null, true, false]), empGroupTerm: pick([null, true, false]) };
  const a = O.calc(d), b = calc(d);
  same('calc ' + i, a, b);
  same('email ' + i, O.buildEmail(a), buildEmail(b));
  same('report ' + i, O.buildLawyerReport(a), buildLawyerReport(b));
  same('memo ' + i, O.buildMemo(a), buildMemo(b));
}
console.log(fails ? fails + ' of ' + n + ' comparisons FAILED' : 'all ' + n + ' comparisons identical');
process.exit(fails ? 1 : 0);
