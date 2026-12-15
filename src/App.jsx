/*
  Parachute: the flow between screens, the answers, what is saved, analytics and the two dialogs.

  One state model, as before:
    step  -1 landing · 0 "Before we start" · 1..N intake chapters · N+1 results
          (N is 5 for employees and 6 for employers)
    view  on the results step: results · letter · brief · print
          (the letter view is only reachable while FEATURES.letter is on; see src/lib/features.js)
    page  main · guides
  The legal logic lives in src/logic and is not touched here.
*/
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { EMPTY, PROVS, ROLES, TERMS } from './logic/data.js';
import { calc } from './logic/calc.js';
import { trk } from './lib/actions.js';
import { FEATURES } from './lib/features.js';
import { liveTerms } from './lib/presentation.js';
import Dialog from './components/Dialog.jsx';
import Landing from './screens/Landing.jsx';
import Guides from './screens/Guides.jsx';
import Intake, { chapterOk } from './screens/Intake.jsx';
import Results from './screens/Results.jsx';
import EmployerResults from './screens/EmployerResults.jsx';
import Letter from './screens/Letter.jsx';
import Brief from './screens/Brief.jsx';
import PrintView from './screens/PrintView.jsx';

const CHAPTERS = { employee: 5, employer: 6 };
const HOME = { step: -1, view: 'results', page: 'main' };
// DECISION D7: agreement to the terms is collected at chapter 0, so it starts unticked.
const UI_EMPTY = { agreed: false, sevAsked: false, letterNotes: true, briefName: '', briefEmployer: '', briefHave: [] };
const VIEWS = ['results', 'letter', 'brief', 'print'];
// calc() needs a known province and role; without both there is nothing to show.
const canCalc = (d) => !!PROVS[d.province] && ROLES.some((r) => r.id === d.role);

// The furthest step the answers allow: the first chapter that still needs an answer, or the results.
function furthest(d, mode, agreed) {
  const n = CHAPTERS[mode];
  for (let s = 0; s <= n; s++) if (!chapterOk(s, d, mode, agreed)) return s;
  return canCalc(d) ? n + 1 : n;
}

// Makes a saved or remembered position safe to show with the answers we actually have.
function settle(nav, d, mode, ui) {
  if (!nav || typeof nav.step !== 'number') return HOME;
  const page = nav.page === 'guides' ? 'guides' : 'main';
  if (nav.step < 0) return { ...HOME, page };
  const n = CHAPTERS[mode];
  const step = Math.min(Math.floor(nav.step), furthest(d, mode, ui.agreed));
  let view = step === n + 1 && VIEWS.includes(nav.view) ? nav.view : 'results';
  if (mode === 'employer' && (view === 'letter' || view === 'brief')) view = 'results';
  // A tab that was left on the letter before it was switched off lands on the results instead.
  if (view === 'letter' && !FEATURES.letter) view = 'results';
  return { step, view, page };
}

function loadSession() {
  try {
    const raw = sessionStorage.getItem('p_state');
    if (!raw) return null;
    const p = JSON.parse(raw);
    const mode = p.mode === 'employer' ? 'employer' : 'employee';
    const d = { ...EMPTY, ...p.d };
    const ui = { ...UI_EMPTY, ...p.ui };
    return { mode, d, ui, nav: settle({ step: p.step ?? -1, view: p.view }, d, mode, ui) };
  } catch {
    return null;
  }
}

// Development only: ?sample=1 loads the case every screenshot in the design was drawn with.
// Vite removes this whole branch from the production build.
function loadSample() {
  if (!import.meta.env.DEV) return null;
  const q = new URLSearchParams(window.location.search);
  if (!q.has('sample')) return null;
  const mode = q.get('mode') === 'employer' ? 'employer' : 'employee';
  let d = { ...EMPTY, province: 'ON', age: '46', years: '7', months: '4', salary: '112000', bonus: '8000', role: 'exp', jobTitle: 'Senior Product Manager', industry: 'Technology', sevElig: true, reason: 're', badFaith: false, hasContract: false, hasOffer: true, offFmt: 'wks', offWks: '16', deadline: true, deadlineDays: '7', signedRelease: false, newJob: 'looking', bens: ['health', 'pension'], vacDays: '6', nonCompete: false };
  if (mode === 'employer') d = { ...d, empTermStatus: 'planned', badFaith: null, empHumanRights: false, empGroupTerm: false, signedRelease: null, newJob: '', deadline: false, deadlineDays: '' };
  try { d = { ...d, ...JSON.parse(q.get('d') || '{}') }; } catch {}
  const ui = { ...UI_EMPTY, agreed: q.get('agreed') !== '0', sevAsked: true, letterNotes: q.get('notes') !== '0' };
  const step = q.has('step') ? parseInt(q.get('step'), 10) : CHAPTERS[mode] + 1;
  return { mode, d, ui, nav: settle({ step, view: q.get('view') || 'results', page: q.get('page') || 'main' }, d, mode, ui), calculating: q.has('calc') };
}

export default function App() {
  const initial = useMemo(() => loadSample() || loadSession() || { mode: 'employee', d: EMPTY, ui: UI_EMPTY, nav: HOME }, []);
  const [nav, setNav] = useState(initial.nav);
  const [mode, setMode] = useState(initial.mode);
  const [d, setD] = useState(initial.d);
  const [ui, setUi] = useState(initial.ui);
  const [dir, setDir] = useState(1);
  const [calculating, setCalculating] = useState(!!initial.calculating);
  const [dialog, setDialog] = useState(null);

  const n = CHAPTERS[mode];
  const { step, view, page } = nav;
  const atResults = step === n + 1;

  // The popstate listener is registered once, so it reads the latest values through this ref.
  const live = useRef({});
  live.current = { nav, mode, d, ui };

  const patch = (p) => setD((prev) => ({ ...prev, ...p }));
  const patchUi = (p) => setUi((prev) => ({ ...prev, ...p }));

  // calc() is never stored. It is worked out again from the answers whenever they change.
  const res = useMemo(() => (atResults && canCalc(d) ? calc(d) : null), [atResults, d]);

  /* Moving between screens. Each move adds a browser-history entry, so the back button works.
     The address never changes; the position rides along in history.state. */
  function show(next, direction) {
    setDir(direction);
    try { window.history.pushState(next, ''); } catch {}
    setNav(next);
    setCalculating(false);
    window.scrollTo(0, 0);
  }
  function go(to) {
    const next = { ...nav, ...to };
    if (next.step !== n + 1) next.view = 'results';
    show(next, next.step < nav.step ? -1 : 1);
  }

  useEffect(() => {
    try { window.history.scrollRestoration = 'manual'; window.history.replaceState(initial.nav, ''); } catch {}
    const onPop = (e) => {
      const now = live.current;
      const next = settle(e.state, now.d, now.mode, now.ui);
      setDir(next.step < now.nav.step ? -1 : 1);
      setNav(next);
      setCalculating(false);
      setDialog(null);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  /* Saved in this tab only (sessionStorage), never sent anywhere. The calculating screen is not saved:
     a reload lands on the results. */
  useEffect(() => {
    try { sessionStorage.setItem('p_state', JSON.stringify({ step, d, mode, view: view === 'print' ? 'results' : view, ui })); } catch {}
  }, [step, d, mode, view, ui]);

  /* The colour behind the page, so overscroll matches the screen. */
  const onSheet = atResults && !calculating && (view === 'print' || (mode === 'employee' && (view === 'letter' || view === 'brief')));
  const backdrop = page === 'guides' ? '#F7F6FF' : step === -1 ? '#0F0B3C' : onSheet ? '#ECEBFB' : '#F7F6FF';
  useEffect(() => { document.body.style.background = backdrop; }, [backdrop]);

  function start(m) {
    // Switching between employee and employer starts from a clean sheet; the questions differ.
    if (m !== mode) { setMode(m); setD(EMPTY); setUi(UI_EMPTY); }
    trk('analysis_started', { mode: m });
    show({ step: 0, view: 'results', page: 'main' }, 1);
  }

  function reset() {
    setD(EMPTY); setUi(UI_EMPTY); setMode('employee');
    try { sessionStorage.removeItem('p_state'); } catch {}
    show(HOME, -1);
  }

  function next() {
    if (!chapterOk(step, d, mode, ui.agreed)) return;
    trk('step_completed', { step: step + 1, mode });
    if (step < n) { go({ step: step + 1 }); return; }
    // Last chapter: the answers are complete, so calc() runs now and the calculating screen plays over it.
    // Only that an analysis finished, and for which side. None of the answers go with it.
    trk('analysis_completed', { mode });
    go({ step: n + 1, view: 'results' });
    setCalculating(true);
  }

  const askLeave = () => setDialog('leave');
  const openTerms = () => setDialog('terms');

  let screen;
  if (page === 'guides') {
    screen = <Guides onHome={() => go({ page: 'main', step: -1 })} onStart={() => start('employee')} />;
  } else if (step === -1) {
    screen = <Landing onStart={start} onGuides={() => { trk('guides_opened'); go({ page: 'guides' }); }} onTerms={openTerms} />;
  } else if (!atResults || calculating || !res) {
    screen = (
      <Intake
        mode={mode} step={Math.min(step, n)} dir={dir} d={d} patch={patch} ui={ui} patchUi={patchUi}
        calculating={calculating && atResults}
        onNext={next}
        onBack={() => go({ step: step - 1 })}
        onJump={(c) => go({ step: c })}
        onLogo={askLeave}
        onTerms={openTerms}
        onSeeResults={() => { setCalculating(false); window.scrollTo(0, 0); }}
      />
    );
  } else if (view === 'print') {
    screen = <PrintView r={res} d={d} mode={mode} onBack={() => go({ view: 'results' })} />;
  } else if (mode === 'employer') {
    screen = <EmployerResults r={res} d={d} onLogo={askLeave} onReset={reset} onPdf={() => go({ view: 'print' })} />;
  } else if (view === 'letter' && FEATURES.letter) {
    screen = <Letter r={res} notes={ui.letterNotes} onNotes={(v) => patchUi({ letterNotes: v })} onBack={() => go({ view: 'results' })} onLogo={askLeave} />;
  } else if (view === 'brief') {
    screen = <Brief r={res} ui={ui} patchUi={patchUi} onBack={() => go({ view: 'results' })} onLogo={askLeave} />;
  } else {
    screen = (
      <Results
        r={res} d={d} patch={patch} ui={ui}
        onLogo={askLeave} onReset={reset}
        onPdf={() => go({ view: 'print' })}
        onLetter={FEATURES.letter ? () => go({ view: 'letter' }) : undefined}
        onBrief={() => go({ view: 'brief' })}
      />
    );
  }

  return (
    <>
      {screen}
      {dialog === 'terms' && (
        <Dialog title="Terms of Use & Disclaimer" pre onClose={() => setDialog(null)} actions={[{ label: 'Close', primary: true }]}>{liveTerms(TERMS)}</Dialog>
      )}
      {dialog === 'leave' && (
        <Dialog title="Leave this analysis?" small onClose={() => setDialog(null)} actions={[{ label: 'Stay here' }, { label: 'Go to the home page', primary: true, onClick: reset }]}>
          You’ll go back to the home page and your answers will be cleared.
        </Dialog>
      )}
    </>
  );
}
