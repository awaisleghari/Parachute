/*
  Landing. The markup and inline values are the design's reference component, unchanged; only the links are
  wired to the app. The three "what you'll have" objects are an illustration and keep the design's sample numbers.
*/
import React from 'react';
import './Landing.css';

// In-app links keep their <a> markup (so they look and focus exactly as designed) but change state instead of the address.
const go = (fn) => (e) => { e.preventDefault(); fn(); };

export default function Landing({ onStart, onGuides, onTerms }) {
  return (
<div style={{ fontFamily: "'Funnel Sans', 'Avenir Next', system-ui, sans-serif", color: "#F7F6FF", background: "#0F0B3C", WebkitFontSmoothing: "antialiased" }}>

<section style={{ position: "relative", overflow: "hidden", minHeight: "900px" }}>
<div aria-hidden="true" style={{ position: "absolute", inset: "0", display: "flex", flexDirection: "column" }}>
<div style={{ flex: "13 1 0", background: "#0F0B3C" }}></div>
<div style={{ flex: "13 1 0", background: "#140F4A" }}></div>
<div style={{ flex: "14 1 0", background: "#1A1760" }}></div>
<div style={{ flex: "14 1 0", background: "#212177" }}></div>
<div style={{ flex: "15 1 0", background: "#282D90" }}></div>
<div style={{ flex: "15 1 0", background: "#2F3AAA" }}></div>
<div style={{ flex: "16 1 0", background: "#3647C2" }}></div>
</div>

<header style={{ position: "relative", maxWidth: "1280px", margin: "0 auto", padding: "28px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "24px", flexWrap: "wrap" }}>
<a href="#top" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "7px 0", margin: "-7px 0", textDecoration: "none", color: "#F7F6FF" }}>
<svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="lgA"><path d="M2 18 C2 8 10 2 20 2 C30 2 38 8 38 18 Q33.5 15 29 18 Q24.5 15 20 18 Q15.5 15 11 18 Q6.5 15 2 18Z"></path></clipPath></defs><g clipPath="url(#lgA)"><polygon points="20,-12 0,20 11,20" fill="#FF4FA3"></polygon><polygon points="20,-12 11,20 20,20" fill="#F7F6FF"></polygon><polygon points="20,-12 20,20 29,20" fill="#C6F432"></polygon><polygon points="20,-12 29,20 40,20" fill="#B9A6FF"></polygon></g><path d="M2 18 L20 33 L38 18 M11 18 L20 33 L29 18" stroke="#F7F6FF" strokeWidth="1.2" fill="none" opacity=".65"></path><circle cx="20" cy="35" r="3" fill="#F7F6FF"></circle></svg>
<span style={{ fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "22px", fontWeight: "650", letterSpacing: "-0.01em" }}>Parachute</span>
</a>
<nav aria-label="Main" style={{ display: "flex", alignItems: "center", gap: "28px", flexWrap: "wrap", fontSize: "16px" }}>
<a href="#guides" onClick={go(onGuides)} className="ph-u" style={{ textDecoration: "underline", textDecorationColor: "rgba(247,246,255,.3)", textUnderlineOffset: "5px", color: "#F7F6FF" }}>Province guides</a>
<a href="#employer" onClick={go(() => onStart('employer'))} className="ph-u" style={{ textDecoration: "underline", textDecorationColor: "rgba(247,246,255,.3)", textUnderlineOffset: "5px", color: "#F7F6FF" }}>For employers</a>
</nav>
</header>

<div id="top" style={{ position: "relative", maxWidth: "1280px", margin: "0 auto", padding: "40px 32px 120px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "48px" }}>
<div style={{ flex: "1 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "28px" }}>
<h1 className="ph-rise" style={{ '--d': "120ms", '--rise': "16px", margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontWeight: "700", fontSize: "clamp(44px, 6.4vw, 92px)", lineHeight: "0.98", letterSpacing: "-0.025em", textWrap: "balance" }}>Before you sign anything, find out what you’re owed.</h1>
<p className="ph-rise" style={{ '--d': "200ms", '--rise': "10px", margin: "0", fontSize: "21px", lineHeight: "1.5", color: "rgba(247,246,255,.84)", maxWidth: "34em", textWrap: "pretty" }}>Answer a few questions about your job and how it ended. Parachute works out the legal minimum for your province, what a court would likely award, and drafts the letter that asks for it.</p>
<div className="ph-rise" style={{ '--d': "260ms", '--rise': "6px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 28px" }}>
<a href="#start" onClick={go(() => onStart('employee'))} className="ph-btn ph-paper" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "60px", padding: "0 32px", borderRadius: "999px", background: "#F7F6FF", color: "#12103A", fontSize: "18px", fontWeight: "650", textDecoration: "none" }}>Work out what I’m owed</a>
<a href="#employer" onClick={go(() => onStart('employer'))} className="ph-u" style={{ fontSize: "17px", color: "#F7F6FF", textDecoration: "underline", textDecorationColor: "rgba(247,246,255,.35)", textUnderlineOffset: "6px" }}>I’m the one letting someone go</a>
</div>
<div className="ph-fade" style={{ '--d': "420ms", display: "flex", flexDirection: "column", gap: "10px", fontSize: "15px", color: "rgba(247,246,255,.76)" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C6F432" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg><span>Free. Everything you type stays in your browser.</span></div>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C6F432" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"></path><circle cx="12" cy="10" r="2.5"></circle></svg><span>Every province and territory, plus federally regulated jobs.</span></div>
</div>
</div>

<div style={{ flex: "1 1 420px", minWidth: "0", display: "flex", justifyContent: "center" }}>
<div className="ph-drop" style={{ width: "min(500px, 100%)" }}>
<svg className="ph-sway" viewBox="-20 -20 440 460" style={{ display: "block", width: "100%", height: "auto", overflow: "visible" }} role="img" aria-label="A striped parachute in pink, white, lilac, ice blue and lime, carrying a small figure">
<defs>
<clipPath id="domeA"><path d="M0 130 C0 52 88 0 200 0 C312 0 400 52 400 130 Q375 112 350 130 Q325 112 300 130 Q275 112 250 130 Q225 112 200 130 Q175 112 150 130 Q125 112 100 130 Q75 112 50 130 Q25 112 0 130Z"></path></clipPath>
<radialGradient id="shadeA" cx="34%" cy="18%" r="85%"><stop offset="0" stopColor="#FFFFFF" stopOpacity=".38"></stop><stop offset=".55" stopColor="#FFFFFF" stopOpacity="0"></stop><stop offset="1" stopColor="#0F0B3C" stopOpacity=".32"></stop></radialGradient>
</defs>
<g stroke="#F7F6FF" strokeWidth="1.4" opacity=".7">
<line x1="0" y1="130" x2="191" y2="338"></line><line x1="50" y1="130" x2="191" y2="338"></line><line x1="100" y1="130" x2="192" y2="338"></line><line x1="150" y1="130" x2="193" y2="338"></line><line x1="250" y1="130" x2="207" y2="338"></line><line x1="300" y1="130" x2="208" y2="338"></line><line x1="350" y1="130" x2="209" y2="338"></line><line x1="400" y1="130" x2="209" y2="338"></line>
</g>
<g clipPath="url(#domeA)">
<polygon points="200,-90 0,140 50,140" fill="#FF4FA3"></polygon>
<polygon points="200,-90 50,140 100,140" fill="#F7F6FF"></polygon>
<polygon points="200,-90 100,140 150,140" fill="#B9A6FF"></polygon>
<polygon points="200,-90 150,140 200,140" fill="#8FE3FF"></polygon>
<polygon points="200,-90 200,140 250,140" fill="#C6F432"></polygon>
<polygon points="200,-90 250,140 300,140" fill="#FF4FA3"></polygon>
<polygon points="200,-90 300,140 350,140" fill="#F7F6FF"></polygon>
<polygon points="200,-90 350,140 400,140" fill="#B9A6FF"></polygon>
<rect x="-10" y="-10" width="420" height="160" fill="url(#shadeA)"></rect>
</g>
<path d="M0 130 Q25 112 50 130 Q75 112 100 130 Q125 112 150 130 Q175 112 200 130 Q225 112 250 130 Q275 112 300 130 Q325 112 350 130 Q375 112 400 130" fill="none" stroke="#0F0B3C" strokeOpacity=".18" strokeWidth="2"></path>
<path d="M188 352 L176 330 M212 352 L224 330" stroke="#F7F6FF" strokeWidth="5" strokeLinecap="round"></path>
<circle cx="200" cy="334" r="11" fill="#F7F6FF"></circle>
<rect x="187" y="347" width="26" height="42" rx="13" fill="#FF4FA3"></rect>
<path d="M195 386 L189 414 M205 386 L212 413" stroke="#F7F6FF" strokeWidth="5" strokeLinecap="round"></path>
</svg>
</div>
</div>
</div>
</section>

<section style={{ background: "#3D55D6", padding: "24px 0 120px" }}>
<div style={{ maxWidth: "1280px", margin: "0 auto", padding: "72px 32px 0", display: "flex", flexDirection: "column", gap: "56px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "760px" }}>
<h2 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontWeight: "700", fontSize: "clamp(36px, 4.2vw, 60px)", lineHeight: "1.02", letterSpacing: "-0.02em" }}>What you’ll have when you’re done</h2>
<p style={{ margin: "0", fontSize: "19px", lineHeight: "1.55", color: "rgba(247,246,255,.86)" }}>Shown here with a sample case: a senior product manager in Ontario, seven years in, offered 16 weeks of pay.</p>
</div>

<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: "40px", alignItems: "start" }}>

<div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
<div style={{ background: "#F7F6FF", color: "#12103A", borderRadius: "28px", padding: "28px", display: "flex", flexDirection: "column", gap: "20px", boxShadow: "0 24px 60px rgba(10,8,60,.35)" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontSize: "15px", color: "#4A4775" }}>A court would likely award</span>
<span style={{ fontFamily: "'Funnel Display', system-ui, sans-serif", fontWeight: "700", fontSize: "44px", letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>$50,050 to $102,887</span>
</div>
<div style={{ position: "relative", height: "64px" }}>
<div style={{ position: "absolute", left: "0", right: "0", top: "30px", height: "12px", borderRadius: "999px", background: "#E3E1FF" }}></div>
<div style={{ position: "absolute", left: "45%", right: "6%", top: "30px", height: "12px", borderRadius: "999px", background: "#2E3BFF" }}></div>
<div style={{ position: "absolute", left: "29%", top: "24px", width: "3px", height: "24px", borderRadius: "2px", background: "#12103A" }}></div>
<div style={{ position: "absolute", left: "calc(34% - 14px)", top: "0", width: "28px" }}>
<svg viewBox="0 0 28 30" width="28" height="30" aria-hidden="true"><path d="M1 11 C1 4 7 1 14 1 C21 1 27 4 27 11 Z" fill="#FF4FA3"></path><path d="M1 11 L14 26 L27 11 M9 11 L14 26 L19 11" stroke="#12103A" strokeWidth="1" fill="none" opacity=".6"></path><circle cx="14" cy="27" r="3" fill="#12103A"></circle></svg>
</div>
</div>
<div style={{ display: "flex", justifyContent: "space-between", gap: "12px", fontSize: "14px", color: "#4A4775" }}>
<span>Legal minimum $32,308</span>
<span style={{ color: "#C2185B", fontWeight: "650" }}>Their offer $36,923</span>
</div>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "0 6px" }}>
<h3 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "26px", fontWeight: "650" }}>Your numbers</h3>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.55", color: "rgba(247,246,255,.88)" }}>The legal floor for your province, and the range courts have awarded people in a similar spot. Your offer sits on the same line so you can see the gap.</p>
</div>
</div>

<div style={{ display: "flex", flexDirection: "column", gap: "22px", paddingTop: "56px" }}>
<div style={{ background: "#FFFFFF", color: "#12103A", borderRadius: "6px", padding: "30px 30px 0", height: "300px", overflow: "hidden", transform: "rotate(1.4deg)", boxShadow: "0 24px 60px rgba(10,8,60,.35)", fontSize: "14px", lineHeight: "1.6", WebkitMaskImage: "linear-gradient(#000 62%, transparent)", maskImage: "linear-gradient(#000 62%, transparent)" }}>
<p style={{ margin: "0 0 12px" }}>Dear [Name],</p>
<p style={{ margin: "0 0 12px" }}>I write in response to the separation package presented on [date]. I have reviewed the terms and obtained independent advice.</p>
<p style={{ margin: "0 0 12px" }}>I will be direct: the current proposal does not reflect my common law entitlements, and I cannot execute a release on these terms.</p>
<p style={{ margin: "0" }}>The offer of $36,923 (3.7 months) falls well below what courts in Ontario routinely award in comparable circumstances.</p>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "0 6px" }}>
<h3 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "26px", fontWeight: "650" }}>A letter you can send</h3>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.55", color: "rgba(247,246,255,.88)" }}>Written for your case, in the tone your offer calls for: firm when it’s low, measured when it’s close. Every paragraph comes with a plain-English note on what it does.</p>
</div>
</div>

<div style={{ display: "flex", flexDirection: "column", gap: "22px", paddingTop: "16px" }}>
<div style={{ background: "#CFEAFF", color: "#12103A", borderRadius: "14px", padding: "26px", transform: "rotate(-1.2deg)", boxShadow: "0 24px 60px rgba(10,8,60,.35)", display: "flex", flexDirection: "column", gap: "14px" }}>
<span style={{ fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "20px", fontWeight: "650" }}>Brief for your lawyer</span>
<div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "6px 18px", fontSize: "14px" }}>
<span style={{ color: "#4A4775" }}>Jurisdiction</span><span>Ontario, ESA 2000</span>
<span style={{ color: "#4A4775" }}>Service</span><span>7.3 years</span>
<span style={{ color: "#4A4775" }}>Total pay</span><span>$120,000</span>
<span style={{ color: "#4A4775" }}>Release signed</span><span>No</span>
<span style={{ color: "#4A4775" }}>Deadline</span><span>7 days</span>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px", paddingTop: "4px" }}>
<span style={{ display: "flex", gap: "8px", alignItems: "center" }}><span style={{ width: "14px", height: "14px", border: "1.5px solid #12103A", borderRadius: "3px" }}></span>Employment contract, all versions</span>
<span style={{ display: "flex", gap: "8px", alignItems: "center" }}><span style={{ width: "14px", height: "14px", border: "1.5px solid #12103A", borderRadius: "3px" }}></span>Termination letter and offer</span>
<span style={{ display: "flex", gap: "8px", alignItems: "center" }}><span style={{ width: "14px", height: "14px", border: "1.5px solid #12103A", borderRadius: "3px" }}></span>T4s for the last two years</span>
</div>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "0 6px" }}>
<h3 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "26px", fontWeight: "650" }}>A brief for your lawyer</h3>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.55", color: "rgba(247,246,255,.88)" }}>The facts a lawyer asks for in a first meeting, already written down, with the documents to bring. Less of your first hour goes to intake.</p>
</div>
</div>

</div>
</div>
</section>

<section style={{ background: "#8FA2FF", color: "#12103A" }}>
<div aria-hidden="true" style={{ display: "flex", flexDirection: "column" }}><div style={{ height: "22px", background: "#5468E2" }}></div><div style={{ height: "22px", background: "#6A7FEE" }}></div><div style={{ height: "22px", background: "#7E92F8" }}></div></div>
<div style={{ maxWidth: "1280px", margin: "0 auto", padding: "96px 32px 120px", display: "flex", flexDirection: "column", gap: "56px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "720px" }}>
<h2 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontWeight: "700", fontSize: "clamp(36px, 4.2vw, 60px)", lineHeight: "1.02", letterSpacing: "-0.02em" }}>If it only just happened</h2>
<p style={{ margin: "0", fontSize: "19px", lineHeight: "1.55", color: "#26235A" }}>The first few days decide a lot. Do these four things before anything else, in this order.</p>
</div>
<ol style={{ listStyle: "none", margin: "0", padding: "0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "40px 32px" }}>
<li style={{ display: "flex", flexDirection: "column", gap: "12px", borderTop: "2px solid #12103A", paddingTop: "20px" }}>
<span style={{ fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "64px", fontWeight: "300", lineHeight: "1" }}>1</span>
<h3 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "26px", fontWeight: "650" }}>Don’t sign yet</h3>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.55", color: "#26235A" }}>Signing the release usually means giving up the right to ask for more. If there’s a deadline, you can ask for more time.</p>
</li>
<li style={{ display: "flex", flexDirection: "column", gap: "12px", borderTop: "2px solid #12103A", paddingTop: "20px" }}>
<span style={{ fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "64px", fontWeight: "300", lineHeight: "1" }}>2</span>
<h3 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "26px", fontWeight: "650" }}>Get it in writing</h3>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.55", color: "#26235A" }}>The termination letter, the offer and any release. If something was said in the meeting, ask them to put it in an email.</p>
</li>
<li style={{ display: "flex", flexDirection: "column", gap: "12px", borderTop: "2px solid #12103A", paddingTop: "20px" }}>
<span style={{ fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "64px", fontWeight: "300", lineHeight: "1" }}>3</span>
<h3 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "26px", fontWeight: "650" }}>Know your numbers</h3>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.55", color: "#26235A" }}>The legal minimum is a floor, not a fair offer. What courts award is almost always higher, and that’s where negotiations happen.</p>
</li>
<li style={{ display: "flex", flexDirection: "column", gap: "12px", borderTop: "2px solid #12103A", paddingTop: "20px" }}>
<span style={{ fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "64px", fontWeight: "300", lineHeight: "1" }}>4</span>
<h3 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "26px", fontWeight: "650" }}>Talk to a lawyer</h3>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.55", color: "#26235A" }}>Many employment lawyers offer a free first call. Bring the brief Parachute makes and you’ll skip most of the questions.</p>
</li>
</ol>
</div>
</section>

<section style={{ background: "#CFEAFF", color: "#12103A" }}>
<div aria-hidden="true" style={{ display: "flex", flexDirection: "column" }}><div style={{ height: "22px", background: "#A0B3FF" }}></div><div style={{ height: "22px", background: "#B2C6FF" }}></div><div style={{ height: "22px", background: "#C1D9FF" }}></div></div>
<div style={{ maxWidth: "1280px", margin: "0 auto", padding: "96px 32px 120px", display: "flex", flexWrap: "wrap", gap: "56px 80px" }}>
<div style={{ flex: "1 1 420px", minWidth: "0", display: "flex", flexDirection: "column", gap: "20px" }}>
<h2 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontWeight: "700", fontSize: "clamp(36px, 4.2vw, 60px)", lineHeight: "1.02", letterSpacing: "-0.02em" }}>How the number is worked out</h2>
<p style={{ margin: "0", fontSize: "19px", lineHeight: "1.6", color: "#26235A" }}>Your province’s employment standards law sets the minimum. On top of that, Canadian courts decide how much notice you were owed by looking at four things about you and your job. Parachute applies them the way the case law does.</p>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#3B3870" }}>It’s an estimate, not a ruling. A lawyer who reads your contract may see your case differently, and in Quebec the civil code works a little differently again.</p>
</div>
<div style={{ flex: "1 1 480px", minWidth: "0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: "36px 32px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#2E3BFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>
<h3 style={{ margin: "0", fontSize: "20px", fontWeight: "700" }}>How long you were there</h3>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.55", color: "#3B3870" }}>The biggest single factor. More years, more notice.</p>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#2E3BFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="7" r="3.5"></circle><path d="M5 21a7 7 0 0 1 14 0"></path></svg>
<h3 style={{ margin: "0", fontSize: "20px", fontWeight: "700" }}>Your age</h3>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.55", color: "#3B3870" }}>Finding comparable work tends to take longer later in a career, and courts account for that.</p>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#2E3BFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"></rect><path d="M9 7V5h6v2"></path></svg>
<h3 style={{ margin: "0", fontSize: "20px", fontWeight: "700" }}>What your job was</h3>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.55", color: "#3B3870" }}>Based on responsibility, not salary. Senior roles are harder to replace.</p>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#2E3BFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"></path></svg>
<h3 style={{ margin: "0", fontSize: "20px", fontWeight: "700" }}>How many jobs like it exist</h3>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.55", color: "#3B3870" }}>Your industry and the market for people who do what you do.</p>
</div>
</div>
</div>
</section>

<section style={{ background: "#C6F432", color: "#12103A", position: "relative", overflow: "hidden" }}>
<div aria-hidden="true" style={{ display: "flex", flexDirection: "column" }}><div style={{ height: "22px", background: "#DDF3C0" }}></div><div style={{ height: "22px", background: "#D3F38C" }}></div><div style={{ height: "22px", background: "#CCF45A" }}></div></div>
<div style={{ maxWidth: "1280px", margin: "0 auto", padding: "96px 32px 48px", display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "48px" }}>
<div style={{ flex: "1 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
<h2 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontWeight: "700", fontSize: "clamp(40px, 5vw, 72px)", lineHeight: "1", letterSpacing: "-0.025em", textWrap: "balance" }}>Start with where you worked.</h2>
<p style={{ margin: "0", fontSize: "19px", lineHeight: "1.55", maxWidth: "32em" }}>It takes a few minutes. You can stop whenever you like, and nothing is saved anywhere but your own browser tab.</p>
<div style={{ display: "flex", flexWrap: "wrap", gap: "16px 28px", alignItems: "center" }}>
<a href="#start" onClick={go(() => onStart('employee'))} className="ph-btn ph-ink" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: "60px", padding: "0 32px", borderRadius: "999px", background: "#12103A", color: "#F7F6FF", fontSize: "18px", fontWeight: "650", textDecoration: "none" }}>Work out what I’m owed</a>
<a href="#employer" onClick={go(() => onStart('employer'))} className="ph-u" style={{ fontSize: "17px", textDecoration: "underline", textDecorationColor: "rgba(18,16,58,.35)", textUnderlineOffset: "6px" }}>Letting someone go? Use employer mode</a>
</div>
</div>
<svg width="260" height="150" viewBox="0 0 260 150" aria-hidden="true" style={{ flex: "0 0 auto" }}>
<path d="M20 140 C40 70 120 46 170 78 C200 98 230 120 250 140 Z" fill="#FF4FA3"></path>
<path d="M60 140 C80 96 130 84 160 102 C180 114 196 128 206 140 Z" fill="#F7F6FF"></path>
<path d="M100 140 C112 118 136 112 150 122 C160 128 166 134 170 140 Z" fill="#B9A6FF"></path>
<line x1="0" y1="140" x2="260" y2="140" stroke="#12103A" strokeWidth="2"></line>
</svg>
</div>
<footer style={{ maxWidth: "1280px", margin: "0 auto", padding: "32px 32px 56px", borderTop: "2px solid rgba(18,16,58,.16)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "16px 40px", fontSize: "14px", lineHeight: "1.55" }}>
<p style={{ margin: "0", maxWidth: "46em" }}>Parachute gives general information about Canadian employment law. It isn’t legal advice and doesn’t make you anyone’s client. For decisions about your own case, speak to an employment lawyer licensed where you worked.</p>
<nav aria-label="Footer" style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}><a href="#terms" onClick={go(onTerms)} style={{ color: "#12103A" }}>Terms of use</a><a href="#guides" onClick={go(onGuides)} style={{ color: "#12103A" }}>Province guides</a>{/* DECISION D8: no "Privacy" link until there is a privacy page; the terms cover data and privacy. */}</nav>
</footer>
</section>

</div>
  );
}
