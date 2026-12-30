# MPHC District Court AG-3 / Stenographer — Bilingual Multi-Mock Portal

A modern, zero-dependency, **GitHub Pages–ready** CBT mock test website for **Madhya Pradesh High Court (MPHC) District Court AG-3 & Stenographer Prelims** (100 bilingual MCQs, 120 minutes, no negative marking).

Works everywhere: **GitHub Pages**, **`localhost`**, or **double-clicking `index.html` locally** (`file://`).

---

## Included Library (26 Mocks • 2,600 Bilingual Questions)

| Level | Count | Sets Included |
|---|---:|---|
| **Level 1 (Foundation)** | 4 | Sets 17, 33, 45 + **NEW Set 47 (PYQ Series)** |
| **Level 1.5 (PYQ Bridge)** | 1 | Set 46 |
| **Level 2 (Exam Standard)** | 14 | Sets 14, 15, 16, 18, 33, 34, 35, 36, 37, 38, 39, 40 (Standard), 40 (Fresh) + **NEW Set 47 (PYQ Series)** |
| **Level 2.5 (PYQ Rigor)** | 3 | Sets 41, 42, 43 |
| **Level 3 (Challenger)** | 3 | Sets 19, 44 + **NEW Set 47 (PYQ Series)** |
| **Level 4 (Grandmaster)** | 1 | Set 30 |

All uploaded duplicates were automatically removed (keeping the fixed editions), and two option-duplicate typos in the source files were corrected.

---

## Key Features

- **Full Bilingual Support (EN | हिंदी)** across UI, questions, options, explanations, 10-second tricks, and exam trap alerts.
- **3 Preserved Calm Themes**: 🌿 Sage Daylight, 🌙 Deep Slate Night, 💜 Lavender Mist.
- **Realistic CBT Engine**:
  - Balanced seeded option shuffling (exact **25 A / 25 B / 25 C / 25 D** per 100 Qs, persisted across Resume!).
  - Live countdown timer with warning states, Pause/Resume overlay, and per-question stopwatch (`>90s` Slow alert).
  - Exam trap-word highlighter (`NOT`, `EXCEPT`, `नहीं`, `असत्य`, etc.).
  - Toggleable marking scheme (`MPHC +1.0 / 0.0` or `SSC/MPESB +1.0 / -0.25`).
  - Auto-save in `localStorage`, mobile slide-over question palette, and keyboard shortcuts (`1–4`/`A–D`, `←`/`→`, `M`, `P`, `L`, `T`).
- **Diagnostic Scorecard & Review**: Animated score ring, section-wise SVG accuracy & time charts, diagnostic matrix, filterable solution review (`All`, `Wrong`, `Skipped`, `Marked`, `>90s Slow`, `Correct`), **Drill Wrong & Skipped** mode, and WhatsApp share.
- **Cross-Mock Mistake Notebook** with one-click revision drills.
- **Analytics & History Ledger**: Score trend chart, cumulative section accuracy bars, CSV/JSON export, and full backup export/import.
- **Add / Import Mock Studio**: Drag-and-drop single or batch `.html` mocks (`RAW_QS`, `RAW_QUESTIONS`, or `BANK` schemas) or `.json` files to save locally in **IndexedDB** (scales to hundreds of mocks) or download normalized `.json` for GitHub.
- **Google Sheets Webhook Sync**: Pre-configured and toggleable in Settings (alongside candidate profile `Somya / MPHC-2026-8941` and target exam date `2027-01-15`).

---

## Deploy on GitHub Pages

1. Create a new repository on GitHub (e.g. `mphc-mock-portal`).
2. Push this entire folder to branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial MPHC bilingual mock portal (26 mocks)"
   git branch -M main
   git remote add origin https://github.com/<your-username>/mphc-mock-portal.git
   git push -u origin main
   ```
3. In GitHub, open **Settings → Pages**:
   - **Source**: Deploy from a branch
   - **Branch**: `main` / `/ (root)`
   - Click **Save** — your live URL will appear in ~1 minute.

---

## Adding Hundreds More Mocks (Auto-Sync!)

You never need to edit `index.html`, `styles.css`, or `app.js`:

1. Drop any raw standalone `.html` mock (`RAW_QS`, `RAW_QUESTIONS`, or `BANK` format) **or** `.json` mock into `mocks/incoming/`.
2. Commit and push to `main`:
   ```bash
   git add mocks/incoming/
   git commit -m "Add new mock batch"
   git push
   ```
3. **GitHub Actions** (`.github/workflows/sync-mocks.yml`) runs `python3 scripts/build_manifest.py`, automatically:
   - Parses and normalizes bilingual fields
   - Skips exact duplicates (SHA-1 question fingerprint)
   - Validates options, answer indices, and empty fields
   - Emits lazy-loaded `mocks/sets/<id>.js` files
   - Updates `mocks/manifest.js` and `mocks/manifest.json` and commits them back

### Local Validation Command

```bash
python3 scripts/build_manifest.py                 # ingest mocks/incoming/ + rebuild manifest
python3 scripts/build_manifest.py --validate-only # check all sets without writing
```

---

## Exam Note

Prelims CBT is a qualifying **100-MCQ screening test** (120 min, no negative marking). All sets here use balanced `20 × 5` sections; note some official MPHC cycles shift to 30 GK / 10 Hindi. Shorthand transcription and computer typing (e.g., Remington Gail) are evaluated in **Stage 2 (Skill Test)**.
