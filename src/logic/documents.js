/* The letter, the lawyer report and the strategy memo. Moved verbatim from the original App.jsx; only `import`/`export` were added. */
import { BENS, REASONS, EMP_REASONS } from "./data.js";
import { $ } from "./calc.js";

export function buildEmail(r) {
  const title = r.jt || r.rl;
  const bens = (r.bens || []).length > 0 ? r.bens.map(id => (BENS.find(b => b.id === id) || {}).l || id).join(", ").toLowerCase() : null;
  const profile = title + " with " + r.yrs + " years of service" + (r.ind ? ", having been induced to leave secure employment" : "") + ", considering my age (" + r.age + "), seniority, total compensation of " + $(r.tc) + (r.bonus > 0 ? " (inclusive of variable pay)" : "") + ", and availability of comparable roles in the " + (r.industry || "") + " market";
  const waksdale = r.ci && r.ci.m < 1 && r.prov === "ON" ? "\nRegarding the termination provision in my contract: in light of Waksdale v. Swegon North America Inc., 2020 ONCA 391, its enforceability is in serious doubt. I proceed on common law entitlements.\n" : "";
  const dlNote = r.dl ? "\nThe " + ((parseInt(r.dlDays) || 0) <= 7 ? "extremely short" : (parseInt(r.dlDays) || 0) <= 14 ? "very limited" : "") + " deadline" + (r.dlDays ? " of " + r.dlDays + " days" : "") + " is inconsistent with the duty of good faith (Wallace; Honda Canada v. Keays). I expect it to be withdrawn.\n" : "";
  const bfNote = r.bf ? "\nThe manner of my dismissal fell below the standard of good faith and fair dealing (Wallace; Honda Canada v. Keays), which may give rise to additional damages.\n" : "";

  function demands(tgt, tgtA) {
    let d = "", n = 1;
    d += n + ". Lump-sum payment of " + tgt + " months' total compensation (" + $(tgtA) + "), less statutory deductions.\n"; n++;
    if (bens) { d += n + ". Benefits continuation (" + bens + ") for " + tgt + " months, or a lump-sum equivalent.\n"; n++; }
    if (r.bonus > 0) { d += n + ". Pro-rated bonus for the current year.\n"; n++; }
    if (r.vd > 0) { d += n + ". Vacation payout: " + r.vd + " days (" + $(r.vp) + ").\n"; n++; }
    d += n + ". Positive or neutral reference.\n";
    return d;
  }

  /* ── TIER 1: Below statutory minimum ── */
  if (r.off !== null && r.off < r.esaAmt) {
    let e = "Dear [Name],\n\nI write in response to the separation package presented on [date]. I have reviewed the terms carefully and obtained independent advice.\n\n";
    e += "I must be direct: the proposed " + $(r.off) + " falls below the statutory minimum under the " + r.esa + ". The legislated floor for my " + r.yrs + " years of service is " + r.totW + " weeks (" + $(r.esaAmt) + "). This amount is non-waivable. Any release executed on inadequate consideration is unenforceable, and presenting an offer below the statutory minimum raises serious concerns about the good faith of this process.\n\n";
    e += "I cannot execute a release on these terms, and I will not be negotiating against an offer that does not meet the legal floor.\n\n";
    e += "For context, as " + profile + ", the case law supports " + r.cL + " to " + r.cH + " months' notice, with a midpoint of " + r.cM + " months. The current offer of " + $(r.off) + " (" + r.offMo + " months) is " + $(r.cMA - r.off) + " below that midpoint.\n";
    e += bfNote + waksdale + dlNote;
    e += "\nI am prepared to resolve this matter without litigation, and trust the company shares that preference. To that end, I require:\n\n";
    e += demands(r.cH, r.cHA);
    e += "\nI expect a revised proposal within seven (7) business days. Absent a good-faith response, I will pursue all available legal channels without further notice.\n\nYours truly,\n[Your Name]\n\ncc: [Your Lawyer]";
    return { text: e, tone: "aggressive", label: "Below the legal minimum", desc: "This letter takes a firm, assertive tone. The offer does not meet the statutory floor, so the letter leads with that non-compliance and demands a significant correction. It opens high." };
  }

  /* ── TIER 2: Below court range ── */
  if (r.off !== null && r.off < r.cLA) {
    let e = "Dear [Name],\n\nI write in response to the separation package presented on [date]. I have reviewed the terms and obtained independent advice.\n\n";
    e += "I will be direct: the current proposal does not reflect my common law entitlements, and I cannot execute a release on these terms.\n\n";
    e += "The offer of " + $(r.off) + " (" + r.offMo + " months) falls well below what courts in " + r.pn + " routinely award in comparable circumstances. As " + profile + ", the case law supports " + r.cL + " to " + r.cH + " months' reasonable notice, with a midpoint of " + r.cM + " months (" + $(r.cMA) + "). The current offer is " + $(r.cMA - r.off) + " below that midpoint.\n";
    e += bfNote + waksdale + dlNote;
    e += "\nI am prepared to resolve this without litigation, and trust the company prefers to avoid the cost of proceedings. I require:\n\n";
    e += demands(r.cM, r.cMA);
    e += "\nI expect a response within ten (10) business days. Failing resolution, I will pursue all available legal channels.\n\nYours truly,\n[Your Name]\n\ncc: [Your Lawyer]";
    return { text: e, tone: "firm", label: "Below the court range", desc: "This letter is firm and direct. The offer falls short of what courts would award. It states the gap plainly and targets the midpoint." };
  }

  /* ── TIER 3: Below midpoint ── */
  if (r.off !== null && r.off < r.cMA) {
    let e = "Dear [Name],\n\nI write in response to the separation package presented on [date]. I have reviewed the terms and had the opportunity to obtain independent advice.\n\n";
    e += "After careful analysis, the proposal of " + $(r.off) + " (" + r.offMo + " months) falls below what I believe reflects the full scope of my entitlements.\n\n";
    e += "As " + profile + ", the case law supports " + r.cL + " to " + r.cH + " months' reasonable notice, with a midpoint of " + r.cM + " months (" + $(r.cMA) + "). The current offer sits " + $(r.cMA - r.off) + " below that midpoint.\n";
    e += bfNote + waksdale + dlNote;
    e += "\nI would like to resolve this constructively, and I am confident we can reach a fair outcome without the expense and disruption of litigation. I am seeking:\n\n";
    e += demands(r.cM, r.cMA);
    e += "\nI am available to discuss this at your convenience and would appreciate a response within ten (10) business days.\n\nYours truly,\n[Your Name]";
    return { text: e, tone: "measured", label: "In the range, but below midpoint", desc: "This letter is professional and measured. The offer is in the ballpark but falls short, and the letter makes a clear, reasoned case for more. It targets the midpoint without threatening litigation upfront." };
  }

  /* ── TIER 4: At or above midpoint ── */
  if (r.off !== null && r.off >= r.cMA) {
    const extras = [];
    if (bens) extras.push("continuation of benefits (" + bens + ") for the full notice period, or a lump-sum equivalent");
    if (r.bonus > 0) extras.push("a pro-rated bonus for the current year");
    if (r.vd > 0) extras.push("vacation payout of " + r.vd + " days (" + $(r.vp) + ")");
    extras.push("a positive or neutral reference");
    if (r.nc) extras.push("mutual release of any non-compete or non-solicitation obligations");
    let e = "Dear [Name],\n\nI write in response to the separation terms presented on [date]. I have reviewed the proposal and obtained independent advice.\n\n";
    e += "I am prepared to work toward a resolution, subject to the inclusion of several items that are important to me and that I would expect in a package of this nature.\n\n";
    e += "Specifically, I require the following:\n\n";
    extras.forEach((x, i) => { e += (i + 1) + ". " + x.charAt(0).toUpperCase() + x.slice(1) + ".\n"; });
    e += waksdale;
    if (r.dl) e += "\nI would also ask that the acceptance deadline be extended to allow adequate time to finalize these details.\n";
    e += "\nI would welcome the opportunity to discuss these points at your convenience. I am available to connect within the next week.\n\nYours truly,\n[Your Name]";
    return { text: e, tone: "strategic", label: "Solid offer", desc: "This letter takes a strategic tone. Rather than validating the number, it pivots directly to negotiating the extras: benefits, bonus, vacation, reference, and restrictive covenants. Never tell the other side their offer is good." };
  }

  /* ── TIER 5: No offer yet ── */
  let e = "Dear [Name],\n\nI write following our conversation on [date] regarding the end of my employment. I would like to address next steps.\n\n";
  e += "I have not yet received a formal separation proposal. Before one is presented, I want to share my perspective on what a fair package would look like, so that we can work toward a resolution efficiently.\n\n";
  e += "As " + profile + ", the case law in " + r.pn + " supports " + r.cL + " to " + r.cH + " months' reasonable notice. I would expect a proposal that reflects those factors.\n";
  e += bfNote + waksdale;
  e += "\nA proposal in the range of " + r.cM + " months' total compensation (" + $(r.cMA) + ") would allow us to resolve this promptly. I would also expect:\n\n";
  let n = 1;
  if (bens) { e += n + ". Benefits continuation (" + bens + ") for the notice period.\n"; n++; }
  if (r.bonus > 0) { e += n + ". Pro-rated bonus for the current year.\n"; n++; }
  if (r.vd > 0) { e += n + ". Vacation payout: " + r.vd + " days (" + $(r.vp) + ").\n"; n++; }
  e += n + ". Positive or neutral reference.\n";
  e += "\nI am hopeful we can reach an agreement without the need for formal proceedings. I would appreciate receiving a written proposal within ten (10) business days.\n\nYours truly,\n[Your Name]";
  return { text: e, tone: "preemptive", label: "No offer yet", desc: "This letter sets expectations before a number is on the table. It establishes your range early so the employer's first offer is anchored against your position, not the other way around." };
}

export function buildLawyerReport(r) {
  let rpt = "PRIVILEGED & CONFIDENTIAL\nPREPARED FOR COUNSEL\n" + "=".repeat(50) + "\n\n";
  rpt += "CLIENT INTAKE SUMMARY\nGenerated by Parachute Severance Analyzer\n\n";
  rpt += "1. CLIENT PROFILE\n";
  rpt += "   Name: [Client Name]\n";
  rpt += "   Age: " + r.age + "\n";
  rpt += "   Title: " + (r.jt || r.rl) + "\n";
  rpt += "   Employer: [Employer Name]\n";
  rpt += "   Industry: " + (r.industry || "Not specified") + "\n";
  rpt += "   Tenure: " + r.yrs + " years\n";
  rpt += "   Base salary: " + $(r.sal) + "\n";
  if (r.bonus > 0) rpt += "   Variable compensation: " + $(r.bonus) + "\n";
  rpt += "   Total compensation: " + $(r.tc) + "\n";
  rpt += "   Role level: " + r.rl + "\n";
  if (r.vd > 0) rpt += "   Accrued vacation: " + r.vd + " days (" + $(r.vp) + ")\n";
  rpt += "\n2. TERMINATION DETAILS\n";
  rpt += "   Jurisdiction: " + r.pn + " (" + r.esa + ")\n";
  rpt += "   Reason: " + ((REASONS.find(x => x.id === r.reason) || EMP_REASONS.find(x => x.id === r.reason) || {}).l || "Not specified") + "\n";
  rpt += "   Inducement: " + (r.ind ? "Yes \u2014 client reports being recruited from prior position" : "No") + "\n";
  rpt += "   Bad faith in manner: " + (r.bf ? "Yes \u2014 client reports improper conduct in termination process" : "No / not reported") + "\n";
  rpt += "   Release signed: " + (r.sr ? "YES \u2014 ASSESS ENFORCEABILITY IMMEDIATELY" : "No") + "\n";
  rpt += "   New employment: " + (r.newJob === "yes" ? "Secured" : r.newJob === "looking" ? "Actively searching" : "Not yet") + "\n";
  rpt += "   Non-compete/non-solicit: " + (r.nc ? "Yes \u2014 review for enforceability" : "No / not reported") + "\n";
  rpt += "\n3. CONTRACT ANALYSIS\n";
  if (!r.hasContract || r.ci.m === 1) { rpt += "   No written termination clause identified.\n   Common law reasonable notice applies in full.\n"; }
  else { rpt += "   Written contract: Yes\n   Termination clause: Present\n   Age of contract: " + (r.contractAge || "Unknown") + "\n   Preliminary assessment: " + r.ci.note + "\n   ACTION: Review clause for Waksdale compliance and ESA floor issues.\n"; }
  rpt += "\n4. QUANTUM ASSESSMENT\n";
  rpt += "   Statutory minimum (ESA):\n";
  rpt += "     Termination pay: " + r.tw + " weeks (" + $(r.tw * r.wk) + ")\n";
  if (r.hs) rpt += "     Severance pay: " + r.sw + " weeks (" + $(r.sw * r.wk) + ")\n";
  rpt += "     Total statutory: " + r.totW + " weeks (" + $(r.esaAmt) + ")\n\n";
  rpt += "   Common law reasonable notice (Bardal factors):\n";
  rpt += "     Conservative: " + r.cL + " months (" + $(r.cLA) + ")\n";
  rpt += "     Midpoint:     " + r.cM + " months (" + $(r.cMA) + ")\n";
  rpt += "     Aggressive:   " + r.cH + " months (" + $(r.cHA) + ")\n\n";
  rpt += "   Factors applied:\n";
  rpt += "     Age modifier: " + (r.age >= 55 ? "High" : r.age >= 45 ? "Moderate-high" : r.age >= 35 ? "Moderate" : "Low") + "\n";
  rpt += "     Role modifier: " + r.rl + "\n";
  if (r.ind) rpt += "     Inducement uplift: +" + r.indPct + "%\n";
  if (r.bf) rpt += "     Bad faith uplift: +10%\n";
  if (r.ci.m < 1) rpt += "     Contract discount: " + Math.round((1 - r.ci.m) * 100) + "% (subject to enforceability review)\n";
  if (r.salTier) rpt += "     Compensation band uplift: +6-12% (TC exceeds $300,000)\n";
  if (r.civil) rpt += "     NOTE: Quebec civil law jurisdiction. Art. 2091 C.c.Q. applies.\n";
  if (r.off !== null) {
    rpt += "\n5. OFFER ANALYSIS\n";
    rpt += "   Offer: " + $(r.off) + " (" + r.offMo + " months equivalent)\n";
    rpt += "   vs. statutory floor: " + (r.off >= r.esaAmt ? "ABOVE" : "BELOW \u2014 NON-COMPLIANT") + "\n";
    rpt += "   vs. CL midpoint: " + (r.off >= r.cMA ? "at or above" : $(r.cMA - r.off) + " below") + "\n";
    rpt += "   Assessment: " + (r.off < r.esaAmt ? "Below statutory minimum. Strong position." : r.off < r.cLA ? "Below common law range. Strong negotiation position." : r.off < r.cMA ? "Below midpoint. Room to negotiate." : "At or above midpoint.") + "\n";
  }
  if (r.ujd) { rpt += "\n   UNJUST DISMISSAL\n"; rpt += "   " + r.ujd.statute + "\n"; rpt += "   Client meets the " + r.ujd.threshold + " threshold. Unjust dismissal complaint may be available.\n"; rpt += "   Remedies may include reinstatement and back pay. Assess as alternative or parallel track.\n"; }
  rpt += "\n6. RECOMMENDED STRATEGY\n";
  if (r.sr) rpt += "   PRIORITY: Assess release enforceability. Consider: duress, independent legal advice, adequacy of consideration, compliance with ESA floor.\n";
  rpt += "   Target: " + r.cM + " months (" + $(r.cMA) + ")\n";
  rpt += "   Opening position: " + r.cH + " months (" + $(r.cHA) + ")\n";
  rpt += "   Floor (do not accept below): " + r.cL + " months (" + $(r.cLA) + ")\n";
  if ((r.bens || []).length > 0) rpt += "   Include: benefits continuation, pro-rated bonus, vacation payout, reference\n";
  if (r.dl) rpt += "   NOTE: Client reports a signing deadline" + (r.dlDays ? " of " + r.dlDays + " days" : "") + ". Consider requesting extension.\n";
  rpt += "\n7. DOCUMENTS TO REQUEST FROM CLIENT\n";
  rpt += "   \u2610 Employment contract (all versions)\n";
  rpt += "   \u2610 Termination letter\n";
  rpt += "   \u2610 Severance offer and any release\n";
  rpt += "   \u2610 Last 3 pay stubs\n";
  rpt += "   \u2610 T4 for last 2 years\n";
  rpt += "   \u2610 Benefits booklet\n";
  rpt += "   \u2610 Stock option/RSU plan documents\n";
  rpt += "   \u2610 Performance reviews (last 2 years)\n";
  rpt += "   \u2610 ROE (Record of Employment)\n";
  rpt += "   \u2610 Any correspondence re: termination\n";
  rpt += "   \u2610 Non-compete / non-solicitation agreements\n";
  rpt += "\n" + "=".repeat(50) + "\nDISCLAIMER: Generated by Parachute for informational purposes.\nNot a substitute for independent legal analysis.\n";
  return rpt;
}

export function buildMemo(r) {
  const m = [];
  const title = r.jt || r.rl;
  const hasOffer = r.off !== null;
  const offerMo = r.offMo || 0;
  const gap = hasOffer ? r.cMA - r.off : 0;

  // Block 1: Position summary
  let pos = "You are " + ((/^[aeiou]/i.test(title) ? "an " : "a ") + title) + ", age " + r.age + ", with " + r.yrs + " years of service in " + (r.industry || "your industry") + " under " + r.pn + " jurisdiction. Your total annual compensation is " + $(r.tc) + (r.bonus > 0 ? " (including " + $(r.bonus) + " in variable pay)" : "") + ".";
  if (hasOffer) pos += " Your employer has offered " + $(r.off) + ", which represents approximately " + offerMo + " months of compensation.";
  else pos += " You have not yet received a severance offer, which means you have the advantage of setting the anchor.";
  pos += " Based on the statutory framework and common law factors, a court would likely award between " + r.cL + " and " + r.cH + " months, with a midpoint of " + r.cM + " months (" + $(r.cMA) + ").";
  if (r.reason === "fc") pos += " These figures assume cause is not established, which is the most common outcome when for-cause terminations are challenged.";
  m.push({ t: "Your position", body: pos });

  // Block 1B: For-cause specific guidance
  if (r.reason === "fc") {
    let fc = "Your employer is claiming just cause for termination. This is a serious allegation, but it is important to understand what it actually means and how rarely it succeeds.\n\n";
    fc += "In Canadian law, just cause is the highest standard an employer must meet. It requires the employer to prove that your conduct was so fundamentally incompatible with the employment relationship that no amount of warning, retraining, or progressive discipline could have addressed it. Courts have described it as the \"capital punishment\" of employment law.\n\n";
    fc += "The burden of proof is entirely on the employer. You do not need to prove your innocence. They need to prove the conduct, that it was serious enough to warrant termination without notice, and that they acted proportionally.\n\n";
    fc += "There is also an important distinction between common law cause and statutory misconduct. If your employer proves just cause at common law, you lose your entitlement to common law reasonable notice. However, you may still be entitled to statutory termination pay under " + r.esa + " unless the conduct rises to \"willful misconduct, disobedience or willful neglect of duty,\" which is a higher threshold. Many employees who lose the common law argument still receive statutory minimums.\n\n";
    fc += "What to do immediately:\n\u2022 Do not accept the characterization. Do not sign anything.\n\u2022 Request the employer's written reasons for the for-cause determination in detail.\n\u2022 Gather any documentation that supports your position: emails, performance reviews, communications showing the employer's awareness and tolerance of the conduct.\n\u2022 Consult an employment lawyer as soon as possible. Time limits may apply for filing complaints.";
    m.push({ t: "Understanding the for-cause claim", body: fc });
  }

  // Block 2: Leverage points
  const lev = [];
  if (r.yrs >= 10) lev.push("Length of service is the single strongest factor in reasonable notice calculations. With " + r.yrs + " years, you are in the upper range. Courts will weigh this heavily in your favour.");
  else if (r.yrs >= 5) lev.push("Your " + r.yrs + " years of service provides a solid foundation for your claim. This is enough tenure that courts will give it meaningful weight.");
  if (r.age >= 55) lev.push("At " + r.age + ", courts consistently award longer notice periods because re-employment becomes significantly harder. This is one of your strongest factors. Do not let your employer minimize it.");
  else if (r.age >= 45) lev.push("At " + r.age + ", you fall in the age range where courts begin to add meaningful weight. The difficulty of finding a comparable role at your level and age works in your favour.");
  if (r.ind) lev.push("You were recruited away from a stable position. Courts treat this seriously. When an employer induces someone to leave secure employment and then terminates them quickly, the notice period is often significantly higher than the short tenure alone would suggest. Raise this explicitly in your negotiation.");
  if (r.bf) lev.push("The manner of your termination appears to have fallen below the standard of good faith and fair dealing. Courts have awarded additional damages in cases involving humiliation, dishonesty, or callous conduct during termination. This is separate from the notice period and gives you an additional claim.");
  if (r.rl === "Management / senior leadership" || r.rl === "Executive / C-suite") lev.push("Your seniority level matters. Courts recognize that senior roles take longer to replace and that comparable positions are scarcer. This pushes the notice period higher than tenure alone would suggest.");
  if (r.ci && r.ci.m < 1 && r.prov === "ON") lev.push("Your employment contract contains a termination clause, but it was signed in Ontario where the 2020 Waksdale decision has invalidated many such clauses. If the clause fails to comply with ESA minimums in any respect, it may be void entirely, entitling you to common law notice. This is a significant vulnerability for your employer.");
  if (!r.hasContract) lev.push("You have no written employment contract limiting your termination entitlements. This means you are entitled to common law reasonable notice, which is almost always more generous than statutory minimums.");
  if (r.newJob === "no") lev.push("You have not yet found new employment. During the reasonable notice period, your employer bears the economic risk if you remain unemployed. This is not a weakness. It means the full notice period applies without any mitigation discount.");
  if (r.vd > 0) lev.push("You have " + r.vd + " accrued vacation days worth approximately " + $(r.vp) + ". Your employer must pay these out regardless of any severance negotiation. This is a separate entitlement.");
  if (r.ujd) lev.push("You may have access to an unjust dismissal claim under " + r.ujd.statute + ". This is a separate avenue that can lead to reinstatement or compensation beyond the standard severance calculation. Mention this to your lawyer.");
  if (r.reason === "fc") lev.push("Your employer bears the entire burden of proving just cause. Canadian courts reject the majority of for-cause claims. If they cannot meet this very high bar, you are entitled to full common law notice as if you had been terminated without cause. This is significant leverage.");
  if (lev.length > 0) m.push({ t: "Your leverage points", body: lev.join("\n\n") });

  // Block 3: Risk factors
  const risk = [];
  if (r.yrs < 2) risk.push("Your tenure is under 2 years. This limits the baseline range. Courts still award reasonable notice for short-tenure employees, but the months will be lower than someone with 10+ years. If you were induced to leave a prior role, lead with that instead of tenure.");
  if (r.sr) risk.push("You have already signed a release. This is the most significant risk factor in your situation. A release is a contract where you gave up your right to sue in exchange for the offered severance. However, releases can be set aside in certain circumstances: if you signed under duress, without independent legal advice, without adequate consideration, or if the release does not comply with ESA minimums. Consult a lawyer urgently to assess enforceability.");
  if (r.newJob === "yes") risk.push("You have already found new employment. This will reduce the effective notice period through mitigation. However, you are still entitled to damages for any gap, and the difference between your old and new compensation may also be recoverable for the balance of the notice period.");
  if (r.ci && r.ci.m < 1 && r.prov !== "ON") risk.push("Your employment contract contains a termination clause. Outside Ontario, courts are generally more willing to enforce well-drafted termination clauses. A lawyer should review whether the clause meets statutory minimums and is otherwise enforceable.");
  if (r.nc) risk.push("You are subject to a non-compete or non-solicitation clause. Many such clauses are unenforceable in Canada because they are overly broad in scope, geography, or duration. However, you should have a lawyer review the specific language before assuming you can ignore it. In some cases, the existence of a restrictive covenant can be leveraged in severance negotiations: you can argue for additional compensation in exchange for honouring the restriction.");
  if (risk.length > 0) m.push({ t: "Risk factors to manage", body: risk.join("\n\n") });

  // Block 4: What your employer will likely do
  const emp = [];
  emp.push("Employers follow a predictable playbook in severance negotiations. Knowing what to expect removes the element of surprise and keeps you in control.");
  if (r.dl) emp.push("Your employer has set a signing deadline" + (r.dlDays ? " of " + r.dlDays + " days" : "") + ". This is a pressure tactic, not a legal requirement. You are not obligated to sign by any arbitrary deadline. If the deadline is under 14 days, say: \"I need adequate time to review this with independent legal advice. I expect the deadline to be extended.\" Most employers will comply because a court would view an unreasonable deadline unfavourably.");
  else emp.push("Even if no deadline has been set, expect your employer to create urgency. They may say the offer is \"only available for a limited time\" or that it's \"the best they can do.\" Neither is typically true. First offers are opening positions, not final ones.");
  emp.push("If you counter, your employer may say they need to \"check with HR\" or \"run it up the chain.\" This is standard. Do not interpret a delay as a rejection. It means your counter is being considered.");
  emp.push("If they threaten to withdraw the offer entirely, do not panic. Withdrawing a severance offer exposes the employer to a wrongful dismissal claim where the court determines the notice period. Most employers know this. The threat is leverage, not action.");
  m.push({ t: "What to expect from your employer", body: emp.join("\n\n") });

  // Block 5: Your first move
  const move = [];
  if (r.reason === "fc") {
    move.push("Your first move is not to negotiate. It is to protect your position. A for-cause termination is fundamentally different from a standard severance discussion.");
    move.push("Step 1: Do not respond to the for-cause allegation verbally. Request a detailed written explanation of the grounds for cause. You are entitled to know exactly what conduct they are relying on.");
    move.push("Step 2: Gather your evidence. Pull together any performance reviews, emails, communications, or records that contradict the employer's characterization. If they are alleging poor performance but you have positive reviews from the last two years, that is your strongest evidence.");
    move.push("Step 3: Consult an employment lawyer before you say anything further to the employer. A for-cause termination that fails in court entitles you to full common law notice, and potentially additional damages if the for-cause allegation was made in bad faith. Your lawyer will advise whether to challenge the cause determination, negotiate a without-cause package, or pursue litigation.");
    move.push("Do not accept any severance offer connected to a for-cause termination without legal advice. The amount offered is often far below what you would receive if cause is not established.");
  } else if (!hasOffer) {
    move.push("You have not received an offer yet. This is an advantage. The first number in a negotiation sets the anchor, and everything that follows revolves around it.");
    move.push("Lead with your strongest factors: " + (r.yrs >= 8 ? "your long tenure" : r.age >= 45 ? "your age and the difficulty of re-employment" : r.ind ? "the fact that you were induced to leave stable employment" : "your role level and the time it will take to find a comparable position") + ". State that based on your research into common law entitlements, you expect a severance package in the range of " + r.cM + " to " + r.cH + " months of total compensation.");
    move.push("Do not explain how you arrived at the number. Simply state it as your expectation. The burden is on the employer to justify why it should be lower.");
  } else if (r.off < r.esaAmt) {
    move.push("Your employer's offer is below the statutory minimum. This is non-compliance with " + r.esa + ". You have the strongest possible position.");
    move.push("Your opening should be direct: \"The offer of " + $(r.off) + " does not meet the minimum requirements under " + r.esa + ". I expect a revised offer that reflects both the statutory entitlements and common law reasonable notice. Based on my circumstances, I believe " + r.cH + " months (" + $(r.cHA) + ") is appropriate.\"");
    move.push("Do not soften this message. Below-statutory offers indicate either incompetence or bad faith on the employer's part. Either way, you have significant leverage.");
  } else if (r.off < r.cLA) {
    move.push("Your employer's offer of " + $(r.off) + " is above the statutory floor but below the range a court would likely award. The gap between the offer and the midpoint is " + $(gap) + ". This is substantial.");
    move.push("Acknowledge receipt of the offer without accepting it. Then state: \"I have reviewed the offer in light of my entitlements under common law. Considering my tenure, age, role, and the current job market for comparable positions, I believe a package of " + r.cM + " to " + r.cH + " months of total compensation is appropriate. I would like to discuss reaching a fair resolution.\"");
  } else if (r.off < r.cMA) {
    move.push("Your employer's offer of " + $(r.off) + " is within the range but below the midpoint. The gap is " + $(gap) + ". You have room to negotiate but your leverage is more moderate.");
    move.push("Rather than pushing hard on the dollar amount alone, consider a combined approach. Ask for the dollar amount to be increased to the midpoint (" + $(r.cMA) + "), and simultaneously negotiate for: continuation of benefits for the full notice period, pro-rated bonus payment, a positive reference letter with agreed language, and release of any non-compete obligations.");
  } else {
    move.push("Your employer's offer is at or near the midpoint of the estimated court range. Pushing significantly higher on the dollar amount may not be realistic unless you have strong aggravating factors.");
    move.push("Focus your negotiation on non-monetary terms: extended benefits coverage, bonus proration, agreed reference letter language, outplacement services, non-compete release, and the structure of the payment (lump sum vs. salary continuation for tax purposes). These items cost the employer less than cash but can be worth thousands to you.");
  }
  m.push({ t: "Your first move", body: move.join("\n\n") });

  // Block 6: What to say and what not to say
  const say = [];
  say.push("DO:\n\u2022 Take time. Say \"I need to review this carefully\" and leave the room.\n\u2022 Put everything in writing. Email is better than phone for negotiation.\n\u2022 Reference \"common law entitlements\" and \"reasonable notice.\" These are legal terms that signal you know your rights.\n\u2022 Be professional and factual. Emotion undermines your position.");
  say.push("DO NOT:\n\u2022 Never say \"I accept\" or \"that sounds reasonable\" in the first meeting.\n\u2022 Never disclose whether you are looking for work or have found a new job. This is mitigation information that can reduce your entitlement.\n\u2022 Never acknowledge that the statutory minimum has been met, even if it has. You are negotiating for common law notice, not the floor.\n\u2022 Never threaten to sue unless you mean it and have a lawyer. Empty threats weaken your position.\n\u2022 Never sign anything on the spot. There is no legal requirement to do so.");
  if (r.ind) say.push("MENTION SPECIFICALLY: You were recruited away from stable employment. Say: \"I left a secure position at [previous employer] based on representations made during the hiring process. Courts treat induced employees differently and I expect the severance package to reflect that.\"");
  if (r.bf) say.push("MENTION SPECIFICALLY: The manner of dismissal. Say: \"The way the termination was handled fell below the standard I would expect. I have documented the circumstances and believe this is relevant to the overall discussion.\" Do not elaborate further in the first round. Let them worry about what you documented.");
  if (r.reason === "fc") say.push("FOR-CAUSE SPECIFIC:\n\u2022 Do not admit to or apologize for the alleged conduct, even informally.\n\u2022 Do not discuss the details of the allegation with colleagues. What you say to coworkers can be used as evidence.\n\u2022 If the employer asks you to attend an \"investigation meeting,\" you have the right to bring a representative or ask for questions in writing.\n\u2022 Preserve all documents, emails, and communications. Do not delete anything from your work accounts if you still have access.");
  m.push({ t: "What to say and what not to say", body: say.join("\n\n") });

  // Block 7: Timeline
  let tl = "DAYS 1\u20133: Do not sign anything. Read your termination letter and any release document carefully. Note every clause. Run this analysis.\n\n";
  tl += "DAYS 3\u20137: Identify your leverage points (listed above). Decide whether to negotiate yourself or hire a lawyer. If the gap between the offer and the midpoint exceeds $25,000, or if you signed a release, a lawyer's involvement likely pays for itself.\n\n";
  tl += "DAYS 7\u201314: Send your counter-offer in writing. Use the negotiation letter generated by this tool as a starting point, edited in your own voice. Send it by email so there is a paper trail.\n\n";
  tl += "DAYS 14\u201321: If no response, follow up once: \"I wanted to confirm you received my letter and ask when I can expect a response.\" One follow-up is professional. Multiple follow-ups signal desperation.\n\n";
  tl += "DAYS 21\u201330: If no resolution, consult an employment lawyer. Most offer a free or low-cost initial consultation. Bring the lawyer report generated by this tool.";
  if (r.sr) tl = "URGENT: You have signed a release. The timeline below is compressed. Consult an employment lawyer within the next 48 hours to assess enforceability. Bring the signed release, the termination letter, and the lawyer report from this tool.\n\n" + tl;
  if (r.dl && parseInt(r.dlDays) <= 7) tl = "NOTE: Your signing deadline is " + r.dlDays + " days, which is unusually short. Request an extension immediately before doing anything else. Say: \"I require additional time to review the offer with independent legal counsel.\" Then follow the timeline below.\n\n" + tl;
  m.push({ t: "Your timeline", body: tl });

  // Block 8: When to hire a lawyer
  let law = "";
  if (r.reason === "fc") law = "Yes. A for-cause termination is one of the most consequential situations in employment law. Your employer is attempting to avoid paying any severance by alleging serious misconduct. You need a lawyer who specializes in wrongful dismissal to assess the strength of the employer's claim, advise on whether to challenge it, and determine the full range of your entitlements if cause is not established. Do not attempt to negotiate a for-cause termination on your own.";
  else if (r.off !== null && r.off < r.esaAmt) law = "Your offer is below the statutory minimum. This is non-compliance. A lawyer can resolve this quickly, often with a single letter, and the outcome should significantly exceed the cost.";
  else if (r.sr) law = "You signed a release. Whether it can be set aside depends on specific legal analysis. This is not something to navigate alone. A lawyer's assessment is critical and time-sensitive.";
  else if (r.ujd) law = "You may have an unjust dismissal claim under " + r.ujd.statute + ". This is a specialized area of law with strict procedural requirements and time limits. You need a lawyer who handles these claims specifically.";
  else if (gap > 50000) law = "The gap between your offer and the court midpoint is " + $(gap) + ". At this level, a lawyer's fee (typically $3,000\u2013$8,000 for a negotiation) is a small fraction of the potential recovery. The ROI is clear.";
  else if (gap > 20000) law = "The gap between your offer and the court midpoint is " + $(gap) + ". A lawyer's involvement would likely pay for itself. Most employment lawyers offer free initial consultations, so there is no cost to getting an opinion.";
  else if (!hasOffer) law = "You have not received an offer yet. If the offer, when it comes, is within the range this tool estimates, you can likely handle the first round of negotiation yourself using the letter and guidance above. If it comes in significantly below, consult a lawyer.";
  else law = "Your offer is within a reasonable range. You can likely negotiate the first round yourself using the letter and guidance above. If the employer refuses to move, or if the process becomes adversarial, a lawyer can step in at that point.";
  law += "\n\nMost employment lawyers offer a free or low-cost initial consultation (30\u201360 minutes). Bring the lawyer intake report generated by this tool. It saves them time, which saves you money.";
  m.push({ t: "Do you need a lawyer?", body: law });

  return m;
}
