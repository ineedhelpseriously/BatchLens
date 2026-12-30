<p align="center"><img src="media/banner.png" width="100%" alt="BatchLens — check medicine batches offline and revisit saved stock when the alert list changes"></p>

<p align="center">
<a href="https://ineedhelpseriously.github.io/BatchLens/"><img src="https://img.shields.io/badge/Open_live_demo-006B63?style=for-the-badge" alt="Open live demo"></a>
<a href="https://ineedhelpseriously.github.io/BatchLens/BatchLens.mp4"><img src="https://img.shields.io/badge/Watch_demo_3m56s-123B54?style=for-the-badge" alt="Watch the demo"></a>
<a href="https://ineedhelpseriously.github.io/BatchLens/brag.mp4"><img src="https://img.shields.io/badge/Trailer_20s-006B63?style=for-the-badge" alt="20-second trailer"></a>
</p>

<p align="center"><a href="#try-it">Try it</a> · <a href="#the-recheck">Clinic replay</a> · <a href="#evidence">Results</a> · <a href="#data">Data</a> · <a href="#setup">Setup</a> · <a href="#limitations">Limits</a></p>

# BatchLens

**Incursion 2027 · FH-2 · Last-Mile Recall**

A pharmacist reads `JDJS4O3` on reflective foil. The [July CDSCO bulletin, page 1](https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadAlertsFiles/NSQ%20ALERT%20FOR%20THE%20MONTH%20OF%20JUly-2024.pdf#page=1) lists `JDJS403`. A literal search misses the entry. BatchLens highlights **character six** so the worker knows exactly where to look again.

There is a second way to miss the same batch. In June, the July notice had yet to appear. Save the label once and the app checks it again when the ledger changes.

> **Historical screening prototype.** “Not listed” only describes the records searched. It cannot establish safety or approval. A code match alone cannot identify a medicine. Check the pack, manufacturer, expiry and original notice with a pharmacist. Never use the demo to make dispensing decisions.

**188 historical batch records · 5 public bulletins · 150 held-out synthetic images**

[86% exact recall, 0/100 false alerts and 545.5 ms median processing time](#evidence) in offline desktop Chrome.

## Try it

[Open BatchLens](https://ineedhelpseriously.github.io/BatchLens/) in Chrome while online. No account or API key is required. Wait for **Offline ready**, reload, disconnect and reload again.

| Try | What to look for |
| --- | --- |
| Home → Run five scans | Two matches and three unlisted synthetic labels, each timed through local OCR. Start with the full ledger selected. |
| Enter batch manually → `JDJS4O3` | A near match highlights the O/0 difference. Try `JDJS43` to see a missing character. |
| Enter `JDJS403` and `03/2026` | The app checks the date against the device calendar and shows the bulletin separately. |
| Scan → Scan demo blister photo | Inspect a synthetic foil image and correct the read. The pictured product differs from the bulletin. Enter the product to see why a code alone is insufficient. |
| Enter `JD` | An incomplete read asks for another check. |

<p align="center"><img src="media/offline.png" width="31%" alt="Five synthetic OCR checks offline"> <img src="media/near.png" width="31%" alt="Character six highlighted in a near match"> <img src="media/inbox.png" width="31%" alt="Clinic reminder combining expiry and review"></p>

## The recheck

1. Choose **Settings → Clinic simulation → Replay from June**. This resets the active bulletin and receipt status across three simulated clinics.
2. On Home, enter `JDJS403` without an expiry. It is absent in June. Select **Save to stock**.
3. Return to the simulation and select **Apply next month**. The July record opens a review. Confirm receipt for Clinic A. Its review stays open.
4. Tap the bell and open the review. Enter a quantity, mark the batch quarantined and add notes before recording the review. Export the stock log as CSV.
5. Apply the remaining update to restore all 188 records.

The bell groups open reviews, expired stock and expiry dates within 30 days. Each clinic sees its own saved items. These reminders are computed locally. Enable **Device notifications** in Settings to request browser notifications on supported devices. The app must run for new reminders to be generated. The OS decides when to display or dismiss them.

Camera OCR checks three frames for agreement, with rotation and perspective correction for bright packs against darker backgrounds. The scanner accepts common labelled Schedule H2 payloads and GS1 Digital Link QR codes and common GS1 element strings with batch (10) and optional expiry (17). Unsupported images fall back to local OCR. The app never follows QR links or certifies authenticity. Camera hints use contrast, brightness and edge density, so treat them as framing advice. Under Alerts, expand the maker/state summary to see groups of repeated codes. These are approximate counts from label text, with incomplete address coverage.

## Evidence

### How many listed batches did the scanner detect?

We froze the scanner at [8954b48](https://github.com/ineedhelpseriously/BatchLens/commit/8954b48) before testing **150 new synthetic pack images** offline in desktop Chrome. The 50 listed codes came from June 2025. The 100 unlisted examples included five one-character differences. Batch codes were disjoint from the development set. An unresolved listed case counts as a miss. A hit must identify the intended batch.

| Operating rule | Listed detected | Missed or unresolved | False alerts | Recall |
| --- | ---: | ---: | ---: | ---: |
| Exact verdict only | 43/50 | 7/50 | 0/100 | **86%** |
| Exact or near | 45/50 | 5/50 | 3/100 | **90%** |

Only exact alerts met the 1% false-alert ceiling on this test. Zero observed false alerts in 100 negatives cannot establish a population rate below 1%. Near matches prompt a person to recheck the label.

| Condition | Exact hits / 10 | Exact or near / 10 | Unresolved / 30 |
| --- | ---: | ---: | ---: |
| Clean | 10 | 10 | 1 |
| Blur | 10 | 10 | 0 |
| Perspective | 10 | 10 | 0 |
| Glare | 8 | 10 | 0 |
| Dot matrix | 5 | 5 | 10 |

Median image processing took **545.5 ms**. Expiry matched on 127/150 labels. Four listed and seven unlisted reads remained unresolved. One listed code returned an unlisted verdict. Always verify the printed code. These tests exclude camera handling and human corrections.

[Holdout results](holdout/results.json) · [Labels and ground truth](holdout/manifest.json) · [Pillow generator](holdout.py)

The earlier [140-image development set](synthetic/manifest.json) was used for tuning. Its [87.5% exact recall](synthetic/retest.json) measures a different set of images.

### Can the PDF parser recover the fields?

| Evaluation | Result | Scope |
| --- | --- | --- |
| April 2024 spurious bulletin, held out | 5/5 | Manually transcribed batch and expiry pairs |
| May 2024 central NSQ, development | 17/39 → 39/39 | Wrapped-code fix checked against separate column extraction |

Only the two named fields were evaluated. The held-out bulletin is small. Product names, addresses and reasons still need review against the original PDFs.

### What remains to measure

Open the [five-scan camera trial](https://ineedhelpseriously.github.io/BatchLens/#field) on a phone and print the [sample cards](https://ineedhelpseriously.github.io/BatchLens/cards.html) on another device. Export the timing and correction log as CSV.

The [ten-check trial](https://ineedhelpseriously.github.io/BatchLens/trial.html) is a local stopwatch and printable set of ten synthetic labels. Time a person checking the same labels against the bulletin PDFs and with a camera. Record errors, unresolved cases and total time for each method. Human timing and physical-phone airplane-mode measurements are pending. The video and tests use desktop Chrome with its network disabled.

## Data

The ledger contains 188 historical batch records from five public Central Drugs Standard Control Organisation notices. Each result links to its page. The app caches [copies of the PDFs](docs/bulletins) for offline review. External source links require connectivity.

| Bulletin | Rows |
| --- | ---: |
| [May 2024 central NSQ](https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadAlertsFiles/NSQ%20may-2024%20CDSCO%20Labs.pdf) | 39 |
| [June 2024 central NSQ](https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadAlertsFiles/NSQ%20ALERT%20FOR%20THE%20MONTH%20OF%20JUNE-2024.pdf) | 31 |
| [July 2024 central NSQ](https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadAlertsFiles/NSQ%20ALERT%20FOR%20THE%20MONTH%20OF%20JUly-2024.pdf) | 56 |
| [August 2024 suspected spurious bulletin](https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadAlertsFiles/List%20of%20Drugs%20%20declared%20as%20spurious.pdf) | 5 |
| [June 2025 central NSQ](https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadAlertsFiles/CDSCO%20NSQ%20june25.pdf) | 57 |

The June 2025 bulletin has 55 entries. Entries 25 and 26 each contain two codes. NSQ means Not of Standard Quality. Manufacturer names reflect label claims. Consult the bulletin for investigation status. [April](https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadAlertsFiles/SPURIOUS%20ALERTaprl24.pdf) and [May](https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadAlertsFiles/NSQ%20may-2024%20CDSCO%20Labs.pdf) were used for evaluation. May is also part of the expanded ledger.

**Synthetic holdout.** The Pillow generator uses seed 80723 and Windows Arial and Consolas fonts. It renders ten listed and twenty unlisted labels per condition. Use the committed images for repeatable checks across systems. These distortions approximate field conditions.

**Development data.** A deterministic browser canvas draws 780 × 275 label crops with batch and expiry text. Each condition has ten listed examples, one single-character negative and 24 generated negatives verified absent from the snapshot. There are 36 distinct positive codes across 40 images. The generator overlays a bright band, applies 2.5 px blur or masks ink on a four-pixel grid. Fonts may vary by system. Layout and expiry distributions are simplified. The five in-app samples are separate. The illustrated blister and demo profile come from the Stitch design. No patient data or physical pack photographs are part of the dataset.

## Setup

Use Python 3.12. The checked-in snapshot is sufficient for local startup.

```sh
git clone https://github.com/ineedhelpseriously/BatchLens.git
cd BatchLens
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# macOS or Linux use source .venv/bin/activate
python -m pip install -r requirements.txt
python server.py
```

Open [the local app](http://127.0.0.1:8792/) or [API explorer](http://127.0.0.1:8792/api/docs). GitHub Pages serves the same JSON snapshot from `docs/`. Camera access needs HTTPS or localhost. The hosted frontend works independently of the Python server.

| Layer | Implementation |
| --- | --- |
| PDF ingestion | Python and PyMuPDF extract tables, rejoin split rows and export SQLite and JSON. |
| Local API | FastAPI and SQLite provide searchable alerts and monthly counts. |
| Device | HTML, CSS, JavaScript, a service worker and bundled Tesseract.js English LSTM OCR. |
| Matching | Normalize case and punctuation. Check edit distance up to one and downgrade conflicting optional label fields. |
| Follow-up | Browser local storage keeps history, clinic stock, quantities, receipts and review notes. |

### Reproduce the checks

With Chrome and Node.js installed, keep the local server running and use a second terminal.

```sh
npm install --no-save playwright qrcode
node expiry.test.cjs
node test.cjs
node workflow.test.cjs
node features.test.cjs
node vision.test.cjs
node field.test.cjs
node benchmark.cjs holdout/manifest.json
node benchmark.cjs synthetic/manifest.json
python evaluate.py
```

The browser tests cover offline reload, simulated camera and gallery input, five OCR scans, review transitions, clinic isolation, date boundaries and CSV export. The evaluation script downloads public PDFs on first use. Run `node synthetic.cjs` in a separate checkout to regenerate the pack images and overwrite benchmark output. Run `python ledger.py` to rebuild the historical ledger. Review all fields against the PDFs. The app verifies a project signature over the JSON release. For a separate fork run `node publish.cjs --init` once to create an independent signing key in ignored `private/`. Keep it outside the web root and back it up privately. Existing maintainers run `node publish.cjs` with the original key. Never commit a private key. For app changes increment the cache key in both `docs/sw.js` and `docs/ui.js` before publishing a revision.

## Limitations

- A cached historical list is incomplete. **Update** fetches the published snapshot. The Home screen checks for a newer signed snapshot daily while active. This authenticates the project release, not the publisher of the underlying notices. No live CDSCO feed or cross-clinic synchronization is claimed.
- OCR can lose digits under glare. Verify all fields. Month-only EXP uses month end, full numeric dates use day/month/year or ISO format and two-digit years use the 2000s. Storage and opening conditions are outside scope.
- English, Marathi and Hindi cover navigation, common actions, label fields and verdicts. Some detailed guidance, dynamic text, speech and source notices remain in English. Speech depends on installed voices. The demo does not authenticate pharmacist identity.
- Images are processed locally. Browser data can be cleared and is not an encrypted patient record. Never enter personal health information.

Built for [Incursion 2027 FH-2](https://www.incursion.tech/ps/Incursion2027_Track3_Final_Hour.pdf#page=10). Design references are in [Stitch exports](design/stitch). Bundled OCR, Lucide icons and font license notices are in [vendor](docs/vendor).


