/*
  The short notice about analytics shown in the footer of the home page, the province guides and both
  results screens. One wording, kept here so every footer says the same thing.

  What makes each sentence true (if any of this changes, change the wording too):
    - index.html loads Google Analytics and Microsoft Clarity, and nothing else of the kind.
    - trk() in src/lib/actions.js sends event names with the step number, employee/employer, the
      yes/no feedback answer and what kind of thing was copied. It never sends an answer from the intake.
    - <body data-clarity-mask="true"> in index.html masks all text in Clarity's recordings. Only the
      home page and the province guides opt out, and they show nothing a visitor entered.
    - The name and employer typed on the brief stay in the browser tab (see Brief.jsx).
*/
import React from 'react';

export const ANALYTICS_NOTE = 'Parachute uses Google Analytics and Microsoft Clarity to see how the site is used, so we can improve it. They record general activity, such as pages visited, clicks and device type. Your answers and results are masked in these tools, so we can’t read them, and we never collect your name or contact details.';

export default function AnalyticsNote({ style }) {
  return <p style={{ margin: '0', ...style }}>{ANALYTICS_NOTE}</p>;
}
