/* Severance calculation. Moved verbatim from the original App.jsx; only `import`/`export` were added. */
import { PROVS, ROLES } from "./data.js";

export function aMod(a) { return a < 35 ? { l: .82, m: .88, h: .92 } : a < 45 ? { l: .92, m: 1, h: 1.05 } : a < 55 ? { l: 1.05, m: 1.15, h: 1.22 } : { l: 1.18, m: 1.3, h: 1.4 }; }
export function cRisk(d) {
  if (!d.hasContract || !d.contractTerms) return { m: 1, note: "No written termination clause. The full range of court-awarded notice likely applies." };
  if (d.contractAge === "old") return { m: .8, note: "Older clause \u2014 more likely enforceable, but courts still scrutinize closely." };
  if (d.contractAge === "recent" && d.province === "ON") return { m: .9, note: "Post-Waksdale, many Ontario clauses have been invalidated. Worth reviewing." };
  return { m: .85, note: "Enforceability uncertain. Lawyer should assess." };
}
export function calc(d) {
  const p = PROVS[d.province], r = ROLES.find(x => x.id === d.role);
  const yrs = (parseFloat(d.years) || 0) + (parseFloat(d.months) || 0) / 12;
  const a = parseInt(d.age) || 30, s = parseFloat(d.salary) || 0, b = parseFloat(d.bonus) || 0, tc = s + b;
  const wk = tc / 52, tw = p.tw(yrs), sw = p.sw(yrs, d.sevElig), totW = tw + sw;
  const am = aMod(a), mo = tc / 12, ind = d.induced && yrs < 3 ? (yrs < 1 ? 1.25 : yrs < 2 ? 1.18 : 1.10) : 1, ci = cRisk(d), bf = d.badFaith ? 1.1 : 1;
  const sal_t = tc >= 400000 ? 1.12 : tc >= 300000 ? 1.06 : 1;
  const cL = Math.min(Math.max(yrs * r.mL * am.l * ind * ci.m * bf * sal_t, 1), 26);
  const cM = Math.min(Math.max(yrs * r.mM * am.m * ind * ci.m * bf * sal_t, 1), 26);
  const cH = Math.min(Math.max(yrs * r.mH * am.h * ind * bf * sal_t, 2), 26);
  let off = null;
  if (d.hasOffer) { if (d.offFmt === "amt") off = parseFloat(d.offAmt) || 0; else if (d.offFmt === "wks") off = (parseFloat(d.offWks) || 0) * wk; else off = (parseFloat(d.offMos) || 0) * mo; }
  const vd = parseFloat(d.vacDays) || 0;
  const indPct = d.induced && yrs < 3 ? Math.round((ind - 1) * 100) : 0;
  let ujd = null;
  if (d.province === "FED" && yrs >= 1) ujd = { statute: "Canada Labour Code, s. 240", threshold: "12 months", remedy: "Federally regulated employees with 12+ months of continuous service can file an unjust dismissal complaint. Remedies may include reinstatement to the position and compensation for lost wages. This is a separate avenue from the severance entitlements above and may be more favourable. Strict time limits apply. Consult a lawyer promptly." };
  if (d.province === "QC" && yrs >= 2) ujd = { statute: "Act respecting labour standards, s. 124", threshold: "2 years", remedy: "Quebec employees with 2+ years of continuous service who believe they were dismissed without good and sufficient cause can file a complaint. Remedies may include reinstatement and compensation. Note that Quebec operates under civil law, and common law reasonable notice principles may apply differently. Consult a lawyer familiar with Quebec employment law." };
  if (d.province === "NS" && yrs >= 10) { const mgmt = d.role === "mgmt" || d.role === "exec"; ujd = { statute: "Labour Standards Code, s. 71", threshold: "10 years", remedy: "Nova Scotia employees with 10+ years of continuous service have access to an unjust dismissal provision. Remedies may include reinstatement or compensation. This is in addition to your standard termination entitlements." + (mgmt ? " Note: employees in a managerial or supervisory capacity may be excluded from this provision. Consult a lawyer to confirm whether the exemption applies to your role." : " Consult a lawyer to assess whether this applies to your situation.") }; }
  return { pn: p.n, esa: p.esa, tw, sw, totW, esaAmt: Math.round(totW * wk), wk: Math.round(wk), cL: Math.round(cL * 10) / 10, cM: Math.round(cM * 10) / 10, cH: Math.round(cH * 10) / 10, cLA: Math.round(cL * mo), cMA: Math.round(cM * mo), cHA: Math.round(cH * mo), off, offMo: off !== null && mo > 0 ? Math.round(off / mo * 10) / 10 : null, mo: Math.round(mo), hs: p.hs, sn: p.sn, kc: p.kc, sal: s, bonus: b, tc, yrs: Math.round(yrs * 10) / 10, age: a, rl: r.l, ind: d.induced && yrs < 3, indPct, ci, reason: d.reason, bens: d.bens || [], jt: d.jobTitle, industry: d.industry, sr: d.signedRelease, dl: d.deadline, dlDays: d.deadlineDays, prov: d.province, vd, vp: Math.round(vd * (s / 260)), bf: d.badFaith, newJob: d.newJob, nc: d.nonCompete, hasContract: d.hasContract, contractAge: d.contractAge, tr: !!p.tr, ujd, empDocLevel: d.empDocLevel, empHR: d.empHumanRights, empGroup: d.empGroupTerm, empTermStatus: d.empTermStatus, civil: !!p.civil, salTier: sal_t > 1 };
}
export const $ = n => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);
