# BatchLens

[Open the offline demo](https://ineedhelpseriously.github.io/BatchLens/) · FH-2

Historical screening prototype. Never rely on this to dispense medicine. A missing record cannot establish safety. A code hit alone cannot identify a product. Check the source notice and label with a pharmacist. Manufacturer names are label claims, including for suspected counterfeits.

## Two-minute walkthrough

1. Open in Chrome while online. Wait for Offline ready, reload, switch to airplane mode and reload again. The original PDF links require connectivity.
2. On Home, scroll down and choose Run five scans. Synthetic labels pass through the bundled OCR. Try Take photo with a close crop containing BATCH and EXP. Check the transcribed text and supply product and maker manually.
3. Enter JDJS4O3 to flag character 6. Confirm JDJS403 from the label. Try JDJS43 for a missing digit.
4. In Settings → Clinic simulation, replay from June. Check JDJS403 again and save it. Apply July. Confirm receipt and see the open review remain. Complete it in Stock and export CSV. Apply August to restore all entries before the five-scan test.

## Run locally

Use Python 3.12. Run python -m pip install -r requirements.txt then python server.py or Start.cmd. Open http://127.0.0.1:8792/ and /api/docs. FastAPI serves the app and SQLite ledger. GitHub Pages uses the same JSON snapshot without a live server. Stock stays in browser local storage on this origin. No patient information should be entered. Three clinics are simulated in one browser. Clearing site data erases local logs.

Run python ledger.py to retrieve the three original bulletins listed in ledger.py and rebuild SQLite and docs/alerts.json. Review changes against PDFs, increment the cache version in docs/sw.js and restart the server before publication. Local cache PDFs and databases are ignored. This prototype has no signed updates or live clinic synchronization.

The dataset contains 31 June and 56 July 2024 NSQ records plus five August bulletin entries. OCR uses Tesseract.js 6, its LSTM WebAssembly core and English 4.0.0_best_int trained data from @tesseract.js-data/eng under Apache 2.0 (docs/vendor/LICENSE.md). Matching normalizes punctuation and case and allows one insertion, deletion or substitution. Optional conflicting fields downgrade exact hits. Invalid or unreadable codes need review. Marathi and Hindi cover core prompts and verdicts. Audio depends on installed voices.

## Evidence and remaining tests

- Install Playwright with npm install --no-save playwright and use installed Chrome. Run node test.cjs against the local server or pass the Pages URL. Desktop Chrome offline reload, five synthetic labels, two matches and three unlisted, 185 ms median in one hosted run. Includes first OCR initialization, excludes capture. No field accuracy claim.
- Run python evaluate.py. Frozen April 2024 spurious bulletin check recovered 5/5 batch-expiry pairs against transcribed values. May 2024 central NSQ baseline recovered 17/39 pairs, then 39/39 after wrapped-code handling against a column-based extraction. May is development data. Other fields are unaudited.
- For organizer images, keep them outside Git. Run node benchmark.cjs manifest.local.json with a JSON array of objects like {"file":"private/01.jpg","listed":true,"batch":"JDJS403"}. Match the ledger to the benchmark scope first. Reports exact and inclusive operating points with empirical false alarm rates, correct candidate recall and unresolved counts. Neither point is guaranteed to meet 1%. No organizer results yet.
- On the target phone record two listed and three unlisted physical scans offline, times and unresolved reads. Time the same ten batches with original PDFs and camera separately, including manual corrections. These trials are pending.

The local Desktop/Projects/BatchLens checkout tracks origin/main. Before publishing edits inspect git diff and git status, stage intended files, commit and push. GitHub Pages builds from main/docs.


## Expiry and phone demo

At desktop widths the phone shell renders at 80% scale. Choose Scan → Scan demo blister photo for the illustrative Stitch strip. This is a simulated pack with a product that differs from the historical record. No result establishes product identity or safety. The gallery and camera use local OCR and editable confirmation. Check the printed EXP, especially with glare or small type. Month-only EXP uses the last calendar day, full numeric dates use day/month/year or ISO and two-digit years use the 2000s. The check uses the device calendar and does not account for opening, storage or use-before instructions. Run node expiry.test.cjs for calendar checks. The browser test uses a simulated camera stream.
