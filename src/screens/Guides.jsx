/*
  Province guides. The markup and inline values are the design's reference component; the content is the
  repo's GUIDE_DATA, unchanged.
*/
import React, { useState } from 'react';
import './Guides.css';
import { GUIDE_DATA } from '../logic/data.js';

const go = (fn) => (e) => { e.preventDefault(); fn(); };
// The number of weeks in a table cell such as "8 weeks (max)"; "None" is zero. It sets the bar's width.
const weeks = (t) => { if (/none/i.test(t)) return 0; const m = String(t).match(/(\d+)/); return m ? parseInt(m[1], 10) : 0; };

export default function Guides({ onHome, onStart }) {
  const [sel, setSel] = useState('ON');
  const g = GUIDE_DATA.find((x) => x.id === sel) || GUIDE_DATA[0];
  const chips = GUIDE_DATA.map((x) => ({ name: x.name, on: x.id === sel, bg: x.id === sel ? '#12103A' : 'rgba(255,255,255,.6)', fg: x.id === sel ? '#F7F6FF' : '#12103A', pick: () => setSel(x.id) }));
  const { name, esa, sections } = g;
  const rows = g.table.map(([tenure, notice]) => ({ tenure, notice, width: Math.max(0, (weeks(notice) / 8) * 72) + '%' }));
  const hasSections = sections.length > 0, noSections = sections.length === 0;
  return (
<div style={{ fontFamily: "'Funnel Sans', 'Avenir Next', system-ui, sans-serif", color: "#12103A", background: "#F7F6FF", WebkitFontSmoothing: "antialiased" }}>

<section style={{ background: "#8FA2FF" }}>
<header style={{ maxWidth: "1280px", margin: "0 auto", padding: "24px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
<a href="#home" onClick={go(onHome)} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 0", margin: "-8px 0", textDecoration: "none" }}>
<svg width="28" height="28" viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="lgG"><path d="M2 18 C2 8 10 2 20 2 C30 2 38 8 38 18 Q33.5 15 29 18 Q24.5 15 20 18 Q15.5 15 11 18 Q6.5 15 2 18Z"></path></clipPath></defs><g clipPath="url(#lgG)"><polygon points="20,-12 0,20 11,20" fill="#FF4FA3"></polygon><polygon points="20,-12 11,20 20,20" fill="#F7F6FF"></polygon><polygon points="20,-12 20,20 29,20" fill="#C6F432"></polygon><polygon points="20,-12 29,20 40,20" fill="#2E3BFF"></polygon></g><path d="M2 18 L20 33 L38 18 M11 18 L20 33 L29 18" stroke="#12103A" strokeWidth="1.2" fill="none" opacity=".55"></path><circle cx="20" cy="35" r="3" fill="#12103A"></circle></svg>
<span style={{ fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "21px", fontWeight: "650" }}>Parachute</span>
</a>
<a href="#start" onClick={go(onStart)} className="pg-btn pg-ink" style={{ display: "inline-flex", alignItems: "center", minHeight: "48px", padding: "0 22px", borderRadius: "999px", background: "#12103A", color: "#F7F6FF", fontSize: "16px", fontWeight: "650", textDecoration: "none" }}>Work out what I’m owed</a>
</header>
<div style={{ maxWidth: "1280px", margin: "0 auto", padding: "40px 32px 56px", display: "flex", flexDirection: "column", gap: "20px" }}>
<h1 style={{ margin: "0", maxWidth: "13em", fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "clamp(40px, 5vw, 72px)", fontWeight: "700", lineHeight: "1", letterSpacing: "-0.025em" }}>Severance rules, province by province</h1>
<p style={{ margin: "0", maxWidth: "40em", fontSize: "19px", lineHeight: "1.55", color: "#26235A" }}>Every province and territory sets its own legal minimum. Pick yours to see the floor, and the local rules that tend to matter most.</p>
<div role="radiogroup" aria-label="Jurisdiction" style={{ display: "flex", flexWrap: "wrap", gap: "8px", paddingTop: "8px" }}>
{(chips).map((c, __i0) => (<React.Fragment key={__i0}>
<button type="button" role="radio" aria-checked={(c.on)} className="pg-btn" onClick={(c.pick)} style={{ minHeight: "44px", padding: "0 18px", border: "0", borderRadius: "999px", font: "inherit", fontSize: "16px", cursor: "pointer", background: (c.bg), color: (c.fg) }}>{c.name}</button>
</React.Fragment>))}
</div>
</div>
</section>

<section style={{ maxWidth: "1280px", margin: "0 auto", padding: "64px 32px 24px", display: "flex", flexWrap: "wrap", gap: "48px 64px", alignItems: "flex-start" }}>
<div style={{ flex: "1 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "20px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
<h2 key={g.id} className="pg-swap" style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "40px", fontWeight: "700", letterSpacing: "-0.02em" }}>The legal minimum in {name}</h2>
<p style={{ margin: "0", fontSize: "16px", color: "#3B3870" }}>{esa}. Last checked April 2026.</p>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{(rows).map((r, __i0) => (<React.Fragment key={__i0}>
<div style={{ display: "grid", gridTemplateColumns: "150px minmax(0, 1fr)", alignItems: "center", gap: "16px" }}>
<span style={{ fontSize: "15px", color: "#3B3870" }}>{r.tenure}</span>
<div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: "0" }}>
<div className="pg-bar" style={{ height: "30px", borderRadius: "8px", background: "#2E3BFF", width: (r.width), minWidth: "4px" }}></div>
<span style={{ flex: "0 0 auto", fontSize: "15px", fontWeight: "650", whiteSpace: "nowrap" }}>{r.notice}</span>
</div>
</div>
</React.Fragment>))}
</div>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.55", color: "#26235A" }}>These are floors. An employer can’t offer less, and in almost every case a court would award more.</p>
</div>

<div style={{ flex: "1 1 420px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" }}>
{(hasSections) && (<>
{(sections).map((s) => (<React.Fragment key={g.id + s.t}>
<div className="pg-swap" style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "28px", borderRadius: "28px", background: "#FFFFFF" }}>
<h3 style={{ margin: "0", fontSize: "21px", fontWeight: "700", lineHeight: "1.25" }}>{s.t}</h3>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#26235A", whiteSpace: "pre-line" }}>{s.body}</p>
</div>
</React.Fragment>))}
</>)}
{(noSections) && (<>
<div style={{ padding: "28px", borderRadius: "28px", background: "#FFFFFF", fontSize: "16px", lineHeight: "1.6", color: "#26235A" }}>{name} has no separate severance pay on top of the minimum above. For most people, the court range is where the real number sits.</div>
</>)}
</div>
</section>

<section style={{ maxWidth: "1280px", margin: "0 auto", padding: "72px 32px 24px" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "40px 64px", padding: "48px", borderRadius: "36px", background: "#CFEAFF" }}>
<div style={{ flex: "1 1 380px", minWidth: "0", display: "flex", flexDirection: "column", gap: "14px" }}>
<h2 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "36px", fontWeight: "700", letterSpacing: "-0.02em", lineHeight: "1.05" }}>Above the floor: what courts award</h2>
<p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#26235A" }}>Courts call it reasonable notice. Most awards land between 4 and 18 months, and they can reach 26. Four things decide where you fall.</p>
</div>
<ul style={{ flex: "1 1 460px", minWidth: "0", listStyle: "none", margin: "0", padding: "0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "20px 32px", fontSize: "16px", lineHeight: "1.5" }}>
<li><strong style={{ display: "block", fontSize: "18px" }}>Length of service</strong>The single biggest factor.</li>
<li><strong style={{ display: "block", fontSize: "18px" }}>Age</strong>The next job usually takes longer to find later on.</li>
<li><strong style={{ display: "block", fontSize: "18px" }}>Your role</strong>Senior roles are scarcer, so notice runs longer.</li>
<li><strong style={{ display: "block", fontSize: "18px" }}>The job market</strong>Your industry and how specialised your work is.</li>
</ul>
</div>
</section>

<section style={{ background: "#C6F432", marginTop: "72px" }}>
<div style={{ maxWidth: "1280px", margin: "0 auto", padding: "72px 32px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "24px 48px" }}>
<div style={{ flex: "1 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "12px" }}>
<h2 style={{ margin: "0", fontFamily: "'Funnel Display', system-ui, sans-serif", fontSize: "44px", fontWeight: "700", letterSpacing: "-0.02em", lineHeight: "1" }}>See your own number</h2>
<p style={{ margin: "0", fontSize: "18px", lineHeight: "1.55" }}>The minimum, the court range and a letter, in a few minutes. Free, and nothing leaves your browser.</p>
</div>
<a href="#start" onClick={go(onStart)} className="pg-btn pg-ink" style={{ display: "inline-flex", alignItems: "center", minHeight: "60px", padding: "0 32px", borderRadius: "999px", background: "#12103A", color: "#F7F6FF", fontSize: "18px", fontWeight: "650", textDecoration: "none" }}>Work out what I’m owed</a>
</div>
<p style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 32px 48px", fontSize: "14px", lineHeight: "1.6" }}>General information, not legal advice. Employment law changes; speak to a lawyer where you worked before you decide anything.</p>
</section>
</div>
  );
}
