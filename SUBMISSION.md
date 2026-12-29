# BatchLens · Incursion 2027 · FH-2

**Project title**  
BatchLens — Offline medicine batch checks and clinic follow-up

**Project description**  
A single misread zero can hide a medicine alert. BatchLens lets pharmacists and ASHA workers scan a pack or enter a batch code, check it against a local CDSCO ledger and see exactly which character to verify. The app compares printed expiry separately. When a new bulletin arrives, it rechecks saved stock and flags newly listed batches. A clinic can acknowledge the update while a pharmacist review remains open.

**Live demo**  
https://ineedhelpseriously.github.io/BatchLens/

**Demo video · 3 minutes 44 seconds · captions and original instrumental music**  
https://ineedhelpseriously.github.io/BatchLens/BatchLens.mp4

**Source, setup and evidence**  
https://github.com/ineedhelpseriously/BatchLens

**Key features**

- Offline camera and gallery OCR, manual correction and targeted rescans.
- Exact, near-match, unlisted and unresolved outcomes with source-page links.
- Expiry checks, clinic-specific in-app reminders and stock rechecks.
- Quarantine log, pharmacist notes, CSV export and simulated clinic receipts.
- Core verdicts and label fields in English, Hindi and Marathi.

**Tech stack**  
JavaScript, HTML, CSS, service workers, Tesseract.js, WebAssembly, Python, PyMuPDF, FastAPI, SQLite, Playwright and GitHub Pages.

**Data and evidence**  
The prototype uses 92 rows from public CDSCO bulletins dated June–August 2024. A separate April bulletin yielded 5/5 correct batch-expiry pairs. The 140 synthetic image benchmark includes clean labels, glare, blur and simulated dot-matrix printing. Exact alerts detected 26/40 listed examples with 0/100 false alerts. Counting near-match prompts detected 32/40 with 4/100 false alerts. There were 40 unresolved reads overall, including eight listed cases.

**Scope**  
Historical screening prototype with simulated clinics and browser-local storage. Desktop offline tests do not establish physical-phone performance, clinical suitability or field accuracy. Human ten-check timing and physical-phone testing remain pending.

