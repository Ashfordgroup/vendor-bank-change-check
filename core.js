// Vendor Bank-Change Check — local logic only. No network, storage, or upload.
// Gates based on the standard controls in FBI IC3 / Nacha guidance as reported
// in Dec 2026 practitioner guides: callback to a number already on file,
// known contact confirms, holder matches legal name, second approver,
// first-payment hold, change logged.
(function (root) {
  var GATES = [
    { id: 'callback', hard: true, label: 'Callback to a phone number already on file before this request arrived — never a number from the request itself' },
    { id: 'knownContact', hard: true, label: 'A contact you have dealt with before confirmed the new details out loud — you asked, you did not read the details to them' },
    { id: 'holderMatch', hard: false, label: 'The account holder name matches the vendor legal name on file' },
    { id: 'secondApprover', hard: false, label: 'A second person, different from the verifier, approved the change' },
    { id: 'firstPaymentHold', hard: false, label: 'The first payment to the new details will be held, or sent as a small test the vendor confirms by phone before the next payment' },
    { id: 'logged', hard: false, label: 'The change is logged: who asked, when, how it was verified, and who approved' }
  ];
  function evaluate(answers) {
    answers = answers || {};
    var missingHard = [], missingSoft = [];
    GATES.forEach(function (g) {
      if (!answers[g.id]) { (g.hard ? missingHard : missingSoft).push(g.id); }
    });
    var redFlags = Array.isArray(answers.redFlags) ? answers.redFlags.filter(Boolean) : [];
    var verdict, headline;
    if (missingHard.length) {
      verdict = 'STOP';
      headline = 'Do not change the bank details and do not pay to new details. The callback gates are not done.';
    } else if (redFlags.length) {
      verdict = 'ESCALATE';
      headline = 'Callback gates are done, but red flags are present. Escalate to the owner or controller before changing anything.';
    } else if (missingSoft.length) {
      verdict = 'NOT YET';
      headline = 'Callback gates are done. Finish the remaining checks before the first payment to the new details.';
    } else {
      verdict = 'READY';
      headline = 'All six checks are done. Change the details, keep the log, and still confirm the first payment arrived before sending the next one.';
    }
    return { verdict: verdict, headline: headline, missingHard: missingHard, missingSoft: missingSoft, redFlags: redFlags, done: GATES.length - missingHard.length - missingSoft.length, total: GATES.length };
  }
  var api = { GATES: GATES, evaluate: evaluate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BankChangeCheck = api;
})(typeof window !== 'undefined' ? window : globalThis);
