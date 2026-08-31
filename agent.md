# Agent Instructions

## Project Context
- Project: `ApycueAutomationProject` — Playwright test automation for the Apycue app
- Stack: `Playwright` + `TypeScript`
- Test style: `POM (Page Object Model)` + `test.step()` structured scenarios
- The app under test has **two independent login surfaces**:
  - **Back Office** (`/backoffice/*`) — email + password, admin/staff tooling
  - **Hotel Login** (`/login`, `/forgot-password`, `/dashboard`) — username + password + property code, per-hotel admin dashboard
  - These are separate accounts with separate rules. A Back Office user cannot log in via the Hotel Login page, and vice versa.

## Folder Structure
```
tests/
  BackOfficeTestScript/
    <Page>/<Page>Page{Functionality,Navigation,Security,UI,Validation}.Spec.ts
    shared/test-data.ts          # CREDENTIALS, URLS, PATTERNS, SEARCH, VALIDATION, TEXT, MENU
  HotelLoginTestScript/
    Login/HotelLoginPage{Functionality,Navigation,Security,UI,Validation}.Spec.ts
    ForgotPassword/ForgotPasswordPage{Functionality,Navigation,Security,UI,Validation}.Spec.ts
    shared/
      hotel-test-utils.ts        # waitForToastMessage(page, pattern, timeoutMs)
      otp-utils.ts                # fetchLatestOtp(sinceDate, timeoutMs, excludeCodes) — real IMAP fetch
      otp-mutex.ts                 # withOtpLock(fn) — cross-process lock, see "OTP-Based Forgot Password" below

pages/
  BackOfficePages/<Page>/<Page>Page.ts
  HotelPages/
    Login/HotelLoginPage.ts
    ForgotPassword/HotelForgotPasswordPage.ts
    Dashboard/HotelDashboardPage.ts   # minimal — only what login/logout tests need

scripts/
  run-tests.js              # wrapper used by all npm test:* scripts — see "Running Tests" below
  open-latest-report.js     # used by `npm run report`
```
Each page folder under `BackOfficeTestScript` follows the same 5-file pattern (Functionality / Navigation / Security / UI / Validation). `TaskStatus` is the one exception — see **Known Skips** below.

## Setup Commands
```
npm install
npx playwright install
```

## Running Tests — read this before running anything
**Never run `npx playwright test <multiple files>` directly.** Always go through the npm scripts (or `node scripts/run-tests.js ...` directly with the same arguments Playwright normally takes).

Why: Playwright reloads `playwright.config.ts` in every worker process. If each worker computed its own run ID, one test run would fragment into several folders. `scripts/run-tests.js` computes a single run ID once (via `scripts/run-id.js`) and passes it to every worker via `PW_RUN_ID`, so one run = one folder.

```
npm test                                 # everything
npm run test:backoffice                  # Back Office suite only
npm run test:hotel-login                 # Hotel Login + Forgot Password suite only
npm run test:chrome                      # everything, chromium only
npm run test:backoffice:chrome
npm run test:hotel-login:chrome
npm run test:headed                      # headed chromium
npm run report                           # opens the most recent complete run's HTML report
```
To run a single spec file or a specific `TC_NO`, pass the same arguments through the wrapper:
```
node scripts/run-tests.js tests/HotelLoginTestScript/Login/HotelLoginPageFunctionality.Spec.ts --project=chromium
node scripts/run-tests.js --project=chromium --grep "TC_NO_0419"
```
A raw `npx playwright test ...` is fine for quick one-off exploration/debugging (a single process = no fragmentation risk), but don't use it for anything you intend to keep or report on.

Results land in `test-results/<N>_<DD-Mon-YYYY-HH-MM-AM/PM>/` (`html-report/`, `results.xml`, `results.json`, `artifacts/`) — e.g. `test-results/1_22-Jul-2026-11-00-AM/`. `N` increments forever across every run this project has ever executed (never resets, even across days) — it's derived by scanning existing folders for the highest `<N>_` prefix and adding 1, so there's no separate counter file to get out of sync; deleting old folders just continues numbering from whatever remains. This whole folder is gitignored — delete old run folders freely when cleaning up after yourself.

Only `chromium` is active in `playwright.config.ts` today (`firefox`/`webkit` projects are commented out).

## Environment Variables (`.env`, gitignored)
| Group | Variables |
|---|---|
| App | `BASE_URL` |
| Back Office admin | `LOGIN_EMAIL`, `LOGIN_PASSWORD` |
| Back Office restricted user | `RESTRICTED_USER_EMAIL/PASSWORD`, `NON_ADMIN_USER_EMAIL/PASSWORD` |
| Back Office deactivated user | `DEACTIVATED_USER_EMAIL/PASSWORD` |
| Hotel active admin | `HOTEL_ADMIN_USERNAME/PASSWORD/PROPERTY_CODE` |
| Hotel deactivated hotel | `HOTEL_DEACTIVATED_ADMIN_USERNAME/PASSWORD/PROPERTY_CODE` |
| Hotel deactivated user | `HOTEL_DEACTIVATED_USER_USERNAME/PASSWORD/PROPERTY_CODE` |
| OTP mailbox | `HOTEL_OTP_EMAIL`, `HOTEL_OTP_EMAIL_APP_PASSWORD` (Gmail app password, IMAP access for real OTP tests) |
| Misc | `HOTEL_CODE`, `GOOGLE_SHEETS_CREDS_PATH` |

**These are shared, real accounts, not disposable fixtures.** Several tests deliberately reset the hotel admin's password back to `Admin@123` after using it, or reactivate an account they deactivated — if you write a new test that mutates one of these accounts (deactivates it, changes its password, locks it), you must restore it before the test ends, or the entire rest of the suite starts failing. Never invent a fix by hand-editing `.env` to match a broken account state.

## OTP-Based Forgot Password Flow — important architecture note
The Hotel Forgot Password flow is **not** link-based. It's three steps:
1. Username + Property Code → `Verify`
2. Confirm masked email address → `Verify & Continue` → a real OTP email is sent
3. Enter the 6-digit OTP → `Verify Code` → Set New Password screen (8+ chars, 1 number, 1 lowercase, 1 uppercase)

If a test needs to complete this flow with a real OTP:
- Use `fetchLatestOtp()` from `otp-utils.ts` — it polls the `HOTEL_OTP_EMAIL` inbox via IMAP.
- Wrap the dispatch-through-verify portion in `withOtpLock()` from `otp-mutex.ts`. Requesting a new OTP for an account likely invalidates a still-pending one for that same account — if two tests race, one gets a stale/invalid code. The lock serializes just that critical section across all workers/files; release it as soon as verification succeeds so the (unrelated) password-update steps don't block other tests.
- Give OTP-consuming tests a longer `test.setTimeout(...)` — real IMAP polling can take 30–60s, and the lock queue adds more on top when several such tests run in parallel.
- The OTP field is visually rendered as separate boxes but is actually **one text input** — use `.click()` → `.fill('')` → `.pressSequentially(otp)`, not a one-shot `.fill(otp)` (a one-shot fill can desync the app's internal per-character state).

## Known Skips & Product Gaps (don't "fix" these without asking)
- **`tests/BackOfficeTestScript/TaskStatus/*`** — all 5 spec files are `test.describe.skip(...)`. The Task Status page is now view-only in the product; these tests are intentionally disabled, not broken.
- **No "Back to Login" link exists** on the Hotel Forgot Password page — confirmed live (zero `<a>` tags on that page). Don't add a test expecting one.
- **No account lockout** after repeated failed hotel logins — verified 15 consecutive failures with a fake username, identical error every time, no CAPTCHA/throttling.
- **No password-reuse or password-contains-username protection** on the Hotel reset-password flow — the account's password is reset to itself (which also contains the username) repeatedly across the test suite, and it's always accepted.
- **Two raw backend error leaks**: a non-numeric Property Code on Hotel Login surfaces a raw GraphQL type error; a >28-digit Property Code surfaces a raw 32-bit-integer-overflow error. Tests document this current behavior (fails safely, no crash) — they don't assert it should be prettier, since that's a product decision.
- These are documented as findings, not silently fixed — flag anything like this you discover the same way rather than quietly "improving" it.

## Test Authoring Rules
- Keep test IDs in title format: `TC_NO_XXXX: <description>`. **Current highest is `TC_NO_0539`** — new tests continue from `TC_NO_0540`. Check before assigning: `grep -rhoE "TC_NO_[0-9]+" tests | sort -t_ -k3 -n -u | tail -3`.
- One test file per (Page × category): `Functionality`, `Navigation`, `Security`, `UI`, `Validation`. Put a new test in the category it actually belongs to — e.g. session/access-control → Security, not Functionality.
- Prefer stable selectors: `id`, role+name, label, placeholder. Add/modify locators in the page object class first, then use them in specs — don't inline raw locators in test files.
- Use a `test.step()` for every distinct user action and assertion group, with a clear plain-English description.
- **Verify real behavior before writing an assertion.** Don't guess what an error message says or whether a feature exists — check it live first (a throwaway spec under a temp `_explore/` folder, or the Bash tool directly), then write the test against what you actually observed. This whole suite was built that way; several items in the original test-case lists turned out to describe features that don't exist (a reset link, an onboarding flow) — those got adapted or explicitly marked N/A instead of faked.
- Validate exact text only where UI copy is contractually important; otherwise match on a stable substring/regex so minor copy tweaks don't break the suite.
- Add fallback/`.catch(() => false)` logic only where UI behavior genuinely differs by role/environment — don't use it to paper over a flaky locator.

## Change Workflow
1. Understand the current DOM/flow and existing spec coverage before writing anything.
2. If behavior is uncertain, verify it live first (see above).
3. Update page object locators/methods.
4. Add/adjust tests in the relevant spec file, using the next `TC_NO`.
5. Run the specific new/changed test(s) first.
6. Run the full affected suite (`test:backoffice` or `test:hotel-login`) before calling it done — cross-test interference (shared accounts, parallel workers) has caused real bugs here before.
7. Clean up: delete any temp `_explore/` spec files and stray `test-results/Result-*` folders you created while iterating.

## Validation Expectations
- Always run at least one real verification command after edits — don't just eyeball the diff.
- A test that fails once under a full parallel run isn't necessarily broken — this repo has genuine flakiness under heavy parallel load against the shared staging backend. Re-run the specific failing test(s) in isolation before concluding it's a real regression.
- If a test fails for real, capture: failing `TC_NO`, root cause, fix applied, rerun result.

## Guardrails
- Do not hardcode secrets or credentials in code/tests — read from `process.env`, backed by `.env`.
- Do not remove existing stable coverage unless explicitly requested.
- Do not rename existing `TC_NO_*` IDs without approval.
- Do not leave a shared test account (Hotel admin, deactivated accounts, etc.) in a different state than you found it — reset passwords, reactivate, etc. before finishing.
- Do not silently skip a requested test case because it's hard — if something can't be tested (no test data, not testable via UI automation, needs functionality that doesn't exist yet), say so explicitly and explain why, rather than omitting it quietly.
- Keep assertions resilient but meaningful (avoid weak always-true checks).

## Output / Reporting
- Share: changed files, commands executed, pass/fail summary.
- If partially complete, clearly list remaining gaps and the next command to run.
- When a batch of test cases is requested, give a clear coverage report: what's newly added, what was already covered (and where), what's intentionally skipped (and why), and what still needs a decision from the user.
