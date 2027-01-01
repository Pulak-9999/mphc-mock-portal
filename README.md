# MPHC District Court AG-3 / Stenographer — Institute Candidate CBT Portal

A modern, zero-dependency, bilingual (`EN | हिंदी`) CBT mock test portal for **Madhya Pradesh High Court (MPHC) District Court AG-3 & Stenographer Prelims** (100 objective MCQs, 120 minutes, no negative marking).

All previous uploaded mock files are kept purely as design/pattern references and excluded from the active candidate library.

---

## Active Test Series (Mocks 1–10 • 1,000 Bilingual Questions)

Strictly organized into **3 levels**: **Level 1 (Foundation)**, **Level 2 (Exam Standard)**, and **Level 3 (Challenger)**.

| Mock | Level | Edition | Questions | Duration |
|---|---|---|---:|---:|
| **Mock 1** | Level 1 (Foundation) | Foundation Speed Drill | 100 | 120 min |
| **Mock 2** | Level 2 (Exam Standard) | District Court Standard | 100 | 120 min |
| **Mock 3** | Level 3 (Challenger) | Challenger Mastery | 100 | 120 min |
| **Mock 4** | Level 2 (Exam Standard) | Milestone Full Simulation | 100 | 120 min |
| **Mock 5** | Level 3 (Challenger) | High Court Supreme Drill | 100 | 120 min |
| **Mock 6** | Level 1 (Foundation) | Foundation Plus Drill | 100 | 120 min |
| **Mock 7** | Level 2 (Exam Standard) | MP Court Standard | 100 | 120 min |
| **Mock 8** | Level 2 (Exam Standard) | Speed & Accuracy Simulation | 100 | 120 min |
| **Mock 9** | Level 3 (Challenger) | Grand Finale Challenger | 100 | 120 min |
| **Mock 10** | Level 2 (Exam Standard) | Exam Mastery Simulation | 100 | 120 min |

Every set contains **20 × 5 balanced sections** (`GK / MP GK`, `Maths & Reasoning`, `General Hindi`, `General English`, `Computer Knowledge`) and exact **25 A / 25 B / 25 C / 25 D** balanced answer keys.

---

## Portal Features

- **Candidate-focused institute interface** with local account sign-in/registration (**Email ID, `@username`, SHA-256 password hashing**, digital credential pass, and zero developer or GitHub copy in the UI).
- **10 curated themes** (5 light + 5 dark/OLED) with live visual swatch gallery in Settings:
  - 🌿 Sage Daylight
  - 🏛️ High Court Royal (navy & legal gold)
  - 🌊 Ocean Blue
  - ☕ Warm Paper (eye-comfort reading)
  - 💜 Lavender Mist
  - 🌙 Deep Slate Night
  - ⬛ Obsidian OLED Black
  - 🌹 Midnight Crimson Dark
  - 💠 Carbon Indigo Dark
  - 🥃 Noir Amber Dark
- **Level Mastery Track** (Levels 1, 2, 3) with live completion progress bars and click-to-filter.
- **Quick Sectional Practice** (`20 Qs • 24 min` mixed bilingual drills per subject).
- **Full CBT Exam Engine**: balanced option shuffling, live countdown & pause/resume, per-question stopwatch (`>90s` Slow alert), **Question Bookmarks (`⭐`)**, **Text Size (`A− / A / A+`)**, **Fullscreen Focus Mode (`⛶`)**, trap-word highlighter, toggleable marking scheme (`MPHC +1/0` or `SSC +1/−0.25`), and keyboard shortcuts.
- **Diagnostic Scorecard & Printable PDF Report** with section-wise SVG charts, filterable review (`All`, `Wrong`, `Skipped`, `Marked`, `Starred ⭐`, `>90s Slow`, `Correct`), Drill Wrong & Skipped, and WhatsApp share.
- **Cross-Mock Mistake Notebook**, **Analytics & History Ledger**, **Weak-Topic Auto-Quiz**, **Practice Lab (30 Bilingual Flashcards & English/Hindi Typing WPM Lab)**, **Tablet Rough-Work Scratchpad**, **Shareable PNG Scorecards**, **Installable Offline PWA (`manifest.webmanifest` + `sw.js`)**, **Terms / Unofficial Disclaimer / Soft Anti-Copy Toggle**, and optional **Google Sheets / Supabase** sync slots.

---

## Maintainer Workflow (Adding Sets 51+)

Drop new `.html` (`RAW_QS`, `RAW_QUESTIONS`, or `BANK` format) or `.json` mock files into `mocks/incoming/` and push to `main`. `.github/workflows/sync-mocks.yml` runs `python3 scripts/build_manifest.py`, clamps levels strictly to `1 | 2 | 3`, deduplicates, validates, emits `mocks/sets/<id>.js`, and refreshes `mocks/manifest.{js,json}`.

```bash
python3 scripts/build_manifest.py
python3 scripts/build_manifest.py --validate-only
```
