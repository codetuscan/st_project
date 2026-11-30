# Automated Tests (Playwright) — VALP & FoodComm

Playwright test suite for the CSE731 security assessment. The tests operate at the
HTTP API layer (request manipulation) and run across Chromium, Firefox, and WebKit.

## Scope / safety
- **VALP tests are READ-ONLY.** There is no POST / MODIFY / database-update request in
  the automation. The modification finding (V2) was demonstrated once, manually, and is
  deliberately not automated.
- **FoodComm's rating-write test (F1) is guarded.** It only runs with `RUN_DESTRUCTIVE=1`
  and should target an inert item. A normal run is read-only and safe.
- Tokens are **short-lived (~1 hour)** and are read from a local, un-committed `.env`.

## Setup
```bash
cd automation
npm install
npx playwright install        # downloads the 3 browsers
cp .env.example .env          # then paste fresh tokens into .env
```

## Run
```bash
npx playwright test           # safe: VALP reads + FoodComm menu (destructive tests skipped)
npx playwright show-report    # open the HTML pass/fail report
```

To run the guarded FoodComm rating test once (writes to live data — use an inert item):
```bash
RUN_DESTRUCTIVE=1 npx playwright test foodcomm
```

## How to read the results
Security tests assert the **secure** behaviour (access denied / input rejected):

| Test | Asserts | Current result | Meaning |
|------|---------|----------------|---------|
| T-V0 | token role is only `student` | **pass** | factual baseline |
| T-V1 | certificate listing reachable | **pass** | functional |
| T-V2 | another account's doc is **denied** | **fail** | reveals Finding V1 (BOLA read) |
| T-F1 | menu reachable | **pass** | functional |
| T-F2 | rating `1000000` is **rejected** | **fail** (when enabled) | reveals Finding F1 |

A **failing security test is the finding** — it encodes what the server *should* do, so it
fails until the defect is fixed, then flips to green. Export the HTML report for the project
submission.
