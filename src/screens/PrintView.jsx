/*
  The print / PDF view ("Save as PDF"). Same mechanism as before: a sheet on screen, turned into
  parachute-severance-analysis.pdf by html2pdf with the same options. The content and section order are the
  old print view's; only the styling is new (docs/08), and the old bar chart is now a static range chart.
*/
import React, { useRef, useState } from 'react';
import '../styles/ui.css';
import './PrintView.css';
import { REASONS, EMP_REASONS } from '../logic/data.js';
import { $ } from '../logic/calc.js';
import { chartScale, verdict, placeContext, tenureFromD } from '../lib/presentation.js';
import { savePdf } from '../lib/actions.js';
import { employerVerdict } from './EmployerResults.jsx';

function Row({ k, v, tone }) {
  return <div className="pdf-row pv-row"><span>{k}</span><span className={tone ? 'pv-' + tone : undefined}>{v}</span></div>;
}
function Sec({ n, title, children }) {
  return <div className="pdf-section pv-sec"><p className="pv-h">{n}. {title}</p>{children}</div>;
}

export default function PrintView({ r: res, d, mode, onBack }) {
  const E = mode === 'employer';
  const pdfRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const download = async () => {
    if (busy) return;
    setBusy(true);
    await savePdf(pdfRef.current, 'parachute-severance-analysis.pdf');
    setBusy(false);
  };

  const cs = chartScale(res);
  const ctx = { ...placeContext(d.province), jobTitle: d.jobTitle, tenureMonths: tenureFromD(d), age: res.age };
  const [headline, body] = E ? employerVerdict(res, d) : (() => { const v = verdict(res, ctx); return [v.headline, v.body]; })();
  const key = [
    [E ? 'Statutory minimum' : 'Legal floor', res.esaAmt, '#12103A', ''],
    [E ? 'Court exposure (low)' : 'Court award (low)', res.cLA, '#8FA2FF', 'court'],
    [E ? 'Court exposure (mid)' : 'Court award (mid)', res.cMA, '#2E3BFF', 'court'],
    [E ? 'Court exposure (high)' : 'Court award (high)', res.cHA, '#1D27B8', 'court']
  ];
  if (res.off !== null) key.push([E ? 'Planned offer' : 'Your offer', res.off, '#FF4FA3', 'offer']);
  const reason = (REASONS.find((x) => x.id === res.reason) || EMP_REASONS.find((x) => x.id === res.reason) || {}).l || '';
  const tiles = E
    ? [['Minimum', res.totW + ' weeks', res.esaAmt], ['Recommended', res.cM + ' months', res.cMA], ['Max exposure', res.cH + ' months', res.cHA]]
    : [['Opening', res.cH + ' months', res.cHA], ['Target', res.cM + ' months', res.cMA], ['Floor', res.cL + ' months', res.cLA]];
  const docs = E
    ? ['Termination letter', 'Severance offer letter', 'Full and final release', "Employee's contract", 'ROE (within 5 business days)', 'Final pay calculation', 'Benefits continuation info', 'Equity/RSU treatment', 'Reference letter (if offered)', 'Company property checklist', 'IT access revocation plan']
    : ['Employment contract (all versions)', 'Termination letter', 'Severance offer / release', 'Last 3 pay stubs', 'T4s (last 2 years)', 'Benefits booklet', 'Stock/RSU plan docs', 'Performance reviews (last 2 years)', 'Record of Employment', 'Relevant correspondence', 'Non-compete / non-solicit'];

  return (
    <div className="pv-wrap">
      <div className="pv-in">
        <div className="pv-actions">
          <button type="button" className="ui-btn ui-secondary" onClick={onBack}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg>Back to results</button>
          <button type="button" className="ui-btn ui-primary" onClick={download} disabled={busy} aria-busy={busy}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"></path></svg>Download PDF</button>
        </div>

        <div ref={pdfRef} className="pv-sheet">
          <div className="pv-head">
            <p>{E ? 'Confidential' : 'Privileged & confidential'}</p>
            <p className="pv-title">{E ? 'Termination Exposure Analysis' : 'Severance Analysis'}</p>
            <p>Prepared by Parachute | {res.pn} | {res.jt || res.rl}, age {res.age}, {res.yrs}y tenure</p>
          </div>

          <div className="pdf-section pv-sec">
            <p className="pv-h">Executive summary</p>
            <div className="pv-verdict"><strong>{headline}</strong><p>{body}</p></div>
            {res.off === null && <p className="pv-p">{E ? 'No planned offer entered. The full exposure range is shown below.' : 'No offer provided. The full estimated range is shown below.'}</p>}

            <div className="pdf-card pv-cards">
              <div className="pv-card">
                <p>{E ? 'Statutory minimum' : 'Legal floor'}</p>
                <p className="pv-big">{$(res.esaAmt)}</p>
                <p>{res.totW} weeks statutory</p>
              </div>
              <div className="pv-card">
                <p>{E ? 'Court exposure (mid)' : 'Court award (mid)'}</p>
                <p className="pv-big pv-court">{$(res.cMA)}</p>
                <p>{res.cM} months common law</p>
              </div>
            </div>

            <div className="pdf-card">
              <div className="pv-chart" aria-hidden="true">
                <div style={{ left: 0, right: 0, top: '22px', height: '10px', borderRadius: '5px', background: 'rgba(18,16,58,.12)' }}></div>
                <div style={{ left: cs.rangeStart + '%', width: cs.rangeWidth + '%', top: '22px', height: '10px', background: '#2E3BFF' }}></div>
                <div style={{ left: cs.minimum + '%', top: '14px', width: '3px', height: '24px', marginLeft: '-1px', background: '#12103A' }}></div>
                <div style={{ left: cs.midpoint + '%', top: '22px', width: '3px', height: '10px', marginLeft: '-1px', background: '#F7F6FF' }}></div>
                {cs.gap && cs.gap.width > 3 && <div style={{ left: `calc(${cs.gap.left}% + 10px)`, width: `calc(${cs.gap.width}% - 10px)`, top: '6px', height: '14px', borderLeft: '2px solid #B0125E', borderRight: '2px solid #B0125E', borderTop: '2px dashed #B0125E' }}></div>}
                {cs.offer !== null && <div style={{ left: cs.offer + '%', top: '20px', width: '14px', height: '14px', marginLeft: '-7px', borderRadius: '50%', background: '#FF4FA3', border: '2px solid #12103A' }}></div>}
              </div>
              {key.map(([label, amount, colour, tone]) => (
                <div key={label} className="pv-key"><span className="pv-sw" style={{ background: colour }}></span><span>{label}</span><span className={tone ? 'pv-' + tone : undefined}>{$(amount)}</span></div>
              ))}
            </div>
          </div>

          {res.ujd && (
            <div className="pdf-section pv-sec pv-verdict">
              <p className="pv-sub">{E ? 'Unjust dismissal exposure' : 'Unjust dismissal claim available'}</p>
              <p style={{ margin: '0 0 6px' }}>{E ? 'This employee may be eligible for an unjust dismissal complaint under ' + res.ujd.statute + '. This can result in reinstatement or additional compensation beyond severance.' : res.ujd.remedy}</p>
              <p style={{ fontSize: '11px' }}>Statutory basis: {res.ujd.statute}</p>
            </div>
          )}

          <Sec n={1} title={E ? 'Employee profile' : 'Client profile'}>
            <Row k="Age" v={res.age + ''} /><Row k="Title" v={res.jt || res.rl} /><Row k="Industry" v={res.industry || 'Not specified'} />
            <Row k="Tenure" v={res.yrs + ' years'} /><Row k="Base salary" v={$(res.sal)} />
            {res.bonus > 0 && <Row k="Variable compensation" v={$(res.bonus)} />}
            <Row k="Total compensation" v={$(res.tc)} />
            <Row k="Role level" v={res.rl} />
            {res.vd > 0 && <Row k="Accrued vacation" v={res.vd + ' days (' + $(res.vp) + ')'} />}
          </Sec>

          <Sec n={2} title="Termination details">
            <Row k="Jurisdiction" v={res.pn + ' (' + res.esa + ')'} />
            <Row k="Reason" v={reason} />
            <Row k="Inducement" v={res.ind ? 'Yes — recruited from prior position' : 'No'} />
            <Row k="Bad faith in manner" v={res.bf ? 'YES — improper conduct reported' : 'Not reported'} tone={res.bf ? 'offer' : ''} />
            {!E && <Row k="Release signed" v={res.sr ? 'YES — ASSESS ENFORCEABILITY' : 'No'} tone={res.sr ? 'offer' : ''} />}
            <Row k="New employment" v={res.newJob === 'yes' ? 'Secured' : res.newJob === 'looking' ? 'Searching' : 'Not yet'} />
            <Row k="Non-compete/non-solicit" v={res.nc ? 'Yes — review enforceability' : 'No'} />
            {E && res.empHR && <Row k="Human rights factors" v={'YES — HIGH RISK'} tone="offer" />}
            {E && res.empGroup && <Row k="Group termination" v={'Yes — review mass termination provisions'} tone="offer" />}
          </Sec>

          <Sec n={3} title="Contract analysis">
            <p className="pv-p">{res.ci.note}</p>
            {res.ci.m < 1 && <p className="pv-p pv-offer" style={{ fontWeight: 700 }}>ACTION: Review clause for Waksdale compliance and ESA floor issues.</p>}
          </Sec>

          <Sec n={4} title={E ? 'Exposure assessment' : 'Quantum assessment'}>
            <p className="pv-sub">Statutory minimum</p>
            <Row k="Termination pay" v={res.tw + ' weeks (' + $(res.tw * res.wk) + ')'} />
            {res.hs && <Row k="Severance pay" v={res.sw + ' weeks (' + $(res.sw * res.wk) + ')'} />}
            <Row k="Total statutory" v={res.totW + ' weeks (' + $(res.esaAmt) + ')'} />
            <div style={{ height: '12px' }}></div>
            <p className="pv-sub">Common law reasonable notice (Bardal factors)</p>
            <Row k="Conservative" v={res.cL + ' months (' + $(res.cLA) + ')'} tone="court" />
            <Row k="Midpoint" v={res.cM + ' months (' + $(res.cMA) + ')'} tone="court" />
            <Row k="Aggressive" v={res.cH + ' months (' + $(res.cHA) + ')'} tone="court" />
            <div style={{ height: '8px' }}></div>
            <p className="pv-p">
              {'Modifiers: Age=' + (res.age >= 55 ? 'High' : res.age >= 45 ? 'Mod-high' : res.age >= 35 ? 'Moderate' : 'Low')}
              {res.ind && ' | Inducement +' + res.indPct + '%'}{res.bf && ' | Bad faith +10%'}{res.ci.m < 1 && ' | Contract -' + Math.round((1 - res.ci.m) * 100) + '%'}{res.salTier && ' | Comp band +6-12%'}
            </p>
          </Sec>

          {res.off !== null && (
            <Sec n={5} title={E ? 'Planned offer analysis' : 'Offer analysis'}>
              <Row k={E ? 'Planned offer' : 'Offer'} v={$(res.off) + ' (' + res.offMo + ' months)'} tone="offer" />
              <Row k="vs. statutory floor" v={res.off >= res.esaAmt ? 'ABOVE' : 'BELOW'} tone={res.off < res.esaAmt ? 'offer' : ''} />
              <Row k="vs. CL midpoint" v={res.off >= res.cMA ? 'At or above' : $(res.cMA - res.off) + ' below'} tone={res.off < res.cMA ? 'offer' : ''} />
            </Sec>
          )}

          <Sec n={res.off !== null ? 6 : 5} title={E ? 'Recommended package' : 'Recommended strategy'}>
            {!E && res.sr && <p className="pv-p pv-offer" style={{ fontWeight: 700 }}>PRIORITY: Assess release enforceability (duress, independent advice, adequacy, ESA floor)</p>}
            <div className="pdf-strategy pv-three">
              {tiles.map(([label, term, amount]) => (
                <div key={label} className={label === 'Target' || label === 'Recommended' ? 'pv-main' : undefined}>
                  <p>{label}</p>
                  <p className="pv-big">{term}</p>
                  <p>{$(amount)}</p>
                </div>
              ))}
            </div>
            {(res.bens || []).length > 0 && <p className="pv-p">Include: benefits continuation, pro-rated bonus, vacation payout, reference</p>}
            {!E && res.dl && <p className="pv-p pv-offer">NOTE: Signing deadline{res.dlDays ? ' (' + res.dlDays + ' days)' : ''} reported. Consider extension.</p>}
          </Sec>

          <Sec n={res.off !== null ? 7 : 6} title={E ? 'Documents to prepare' : 'Documents to request from client'}>
            <div className="pv-docs">
              {docs.map((x) => <div key={x} className="pv-doc"><span className="pv-box"></span>{x}</div>)}
            </div>
          </Sec>

          <p className="pv-foot">Generated by Parachute {E ? 'Employer' : 'Severance'} Analyzer (useparachute.ca). For informational purposes only. Not a substitute for independent legal analysis.</p>
        </div>
      </div>
    </div>
  );
}
