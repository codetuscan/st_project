# CSE731 Software Testing — Final Project

Black-box security testing of two deployed web applications (**VALP** certificate portal
and **FoodComm** mess-management portal) via browser-console request manipulation, with the
findings encoded as an automated **Playwright** test suite.

## Contents
```
ST_Project_Report.tex     # the project report (compile on Overleaf)
automation/               # Playwright API test suite
  tests/valp.spec.ts      #   VALP tests (read-only)
  tests/foodcomm.spec.ts  #   FoodComm tests (rating write guarded)
  playwright.config.ts
  package.json
  .env.example            # copy to .env and fill tokens (never committed)
  README.md
```

## Findings (summary)
| ID | App | Defect | Severity |
|----|-----|--------|----------|
| V1 | VALP | A `student` token can read any other student's details/certificates (client-trusted role + missing object-level authorization, BOLA/IDOR) | Critical |
| V2 | VALP | A `student` token can modify any student's certificate record | Critical |
| F1 | FoodComm | Server accepts out-of-range ratings (no server-side range check; returns 200) and persists them | High |

## Running the tests
```bash
cd automation
npm install
npx playwright install        # browsers
cp .env.example .env          # paste fresh tokens into .env
npx playwright test           # safe run (VALP read-only; FoodComm write guarded)
npx playwright show-report    # HTML pass/fail report
```
See `automation/README.md` for details and the destructive-test guard.

## Notes
- All tokens, cookies, and personal data are kept out of this repository (see `.gitignore`).
- Testing was limited to accounts/records the team was authorized to access.
