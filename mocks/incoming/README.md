# Adding New Mocks (`mocks/incoming/`)

Drop any new **MPHC AG-3 / Steno Prelims** mock file right into this folder — either:
- A standalone bilingual `.html` mock file (`RAW_QS`, `RAW_QUESTIONS`, and `BANK` formats all work), OR
- A `.json` mock file matching `{ "meta": { "title": "...", "level": 2, "setNumber": 48, "series": "PYQ Series", "isNew": true }, "questions": [...] }`

Then **push to GitHub** (or run `python3 scripts/build_manifest.py` locally):
- The included GitHub Action (`.github/workflows/sync-mocks.yml`) automatically normalizes the mock, skips duplicates, validates all options & answers, saves a fast lazy-loaded file in `mocks/sets/`, and updates `mocks/manifest.js` + `mocks/manifest.json`.
- Your GitHub Pages site refreshes with the new mock automatically inside its **Level** section and the **Recently Added / New** tab!
