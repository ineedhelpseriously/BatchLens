# BatchLens · Incursion 2027 · FH-2

**Project title**  
BatchLens — Offline medicine batch checks and clinic follow-up

**Project description**  
A single misread zero can hide a medicine alert. BatchLens lets pharmacists and ASHA workers scan a pack or enter a batch code, check it against a local CDSCO ledger and see exactly which character to verify. The app compares printed expiry separately. When a new bulletin arrives, it rechecks saved stock and flags newly listed batches. A clinic can acknowledge the update while a pharmacist review remains open.

**Live demo**  
https://ineedhelpseriously.github.io/BatchLens/

**Demo video · 3 minutes 56 seconds · captions and original instrumental music**  
https://cdn.jsdelivr.net/gh/ineedhelpseriously/BatchLens@ed4b000/docs/BatchLens.mp4

**Source, setup and evidence**  
https://github.com/ineedhelpseriously/BatchLens

**Key features**

- Offline GS1 and labelled Schedule H2 QR reading, three-frame camera checks, gallery OCR, manual correction and targeted rescans.
- Exact, near-match, unlisted and unresolved outcomes with source-page links.
- Expiry checks, signed snapshot checks, clinic-specific reminders and maker/state summaries, stock rechecks.
- Quarantine log, pharmacist notes, CSV export and simulated clinic receipts.
- Timed five-scan camera trial, printable synthetic cards and CSV results.
- Core verdicts and label fields in English, Hindi and Marathi.

**Tech stack**  
JavaScript, HTML, CSS, service workers, Tesseract.js, WebAssembly, Python, PyMuPDF, FastAPI, SQLite, Playwright and GitHub Pages.

**Data and evidence**  
The demo checks 188 historical batch records from five public CDSCO bulletins spanning May 2024 to June 2025. A separate April 2024 bulletin yielded 5/5 correct batch-expiry pairs. On 150 held-out synthetic labels across clean, glare, blur, perspective and dot-matrix conditions, exact alerts detected 43/50 listed batches with 0/100 false alerts. Including near-match prompts detected 45/50 with 3/100 false alerts. Eleven reads were unresolved. Median processing time was 545.5 ms per image on desktop Chrome.

**Scope**  
Historical screening prototype with simulated clinics and browser-local storage. Desktop offline tests do not establish physical-phone performance, clinical suitability or field accuracy. Human ten-check timing and physical-phone testing remain pending.

