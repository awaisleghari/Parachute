/*
  Things several screens do: analytics events, copying text, and saving a PDF.
  The analytics events and the PDF options are the ones the app has always used.
*/

// Google Analytics (GA4). Does nothing if the tag did not load.
export function trk(event, params) {
  try { if (window.gtag) window.gtag('event', event, params); } catch {}
}

// Copies text to the clipboard. `type` is the analytics label: letter, lawyer_report or strategy_memo.
export async function copyText(text, type) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Older browsers, or a page that is not allowed to use the clipboard API.
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (!ok) return false;
    } catch { return false; }
  }
  trk('content_copied', { type });
  return true;
}

// Renders one element to an A4 PDF and downloads it. The library is loaded only when someone asks for a PDF.
// `pagebreak` defaults to the rules the results PDF has always used.
export async function savePdf(element, filename, pagebreak) {
  if (!element) return false;
  try {
    const { default: html2pdf } = await import('html2pdf.js');
    await html2pdf().set({
      margin: [10, 10, 10, 10],
      filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 3, useCORS: true, backgroundColor: '#ffffff', logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: pagebreak || { mode: ['avoid-all', 'css', 'legacy'], avoid: ['.pdf-section', '.pdf-row', '.pdf-card', '.pdf-strategy'] }
    }).from(element).save();
    trk('pdf_downloaded');
    return true;
  } catch {
    return false;
  }
}

// The repo's own estimate of whether a lawyer is likely to recover more than their fee.
// Moved unchanged from the old results component; it chooses the wording of step 3.
export function lawyerRoi(res) {
  const f = Math.max(3000, Math.round(res.cMA * .08)), u = res.off !== null ? res.cMA - res.off : Math.round(res.cMA * .4);
  return u - f > 0 ? { f, u, r: Math.round(u / f * 10) / 10 } : null;
}
