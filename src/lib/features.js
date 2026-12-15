/*
  Feature switches. One place to turn a part of the product on or off without deleting its code.

  letter
    The negotiation letter Parachute can draft for an employee ("Your letter").
    false  The letter is not offered anywhere: no page, no buttons, and no wording that mentions it
           on the home page, the intake, the results, the strategy memo or the Terms of Use.
    true   Everything comes back exactly as it was before it was switched off.

    The letter's code is all still here, untouched: the page (src/screens/Letter.jsx, Letter.css),
    the drafting itself (buildEmail in src/logic/documents.js) and its helpers in
    src/lib/presentation.js. To bring it back, change false to true below and redeploy.
    Also restore the three "description" lines in index.html, because that file cannot read this
    switch. With the letter on, each of them ends:
      "...what a court would likely award, and drafts the letter that asks for it."
    With it off, they end:
      "...what a court would likely award, and how your offer measures up."
*/
export const FEATURES = {
  letter: false
};
