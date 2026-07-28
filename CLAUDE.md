# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repository is

Playwright + TypeScript UI test automation for the Apycue app. The app under test has **two independent login surfaces**, and the test suite is split to match:
- **Back Office** (`/backoffice/*`) — email + password login, admin/staff tooling.
- **Hotel Login** (`/login`, `/forgot-password`, `/dashboard`) — username + password + property code, per-hotel admin dashboard.

These are separate account systems with separate rules — a Back Office user cannot log in via the Hotel Login page, and vice versa (this is itself asserted by a test, not an assumption).

## Commands

Setup:
```
npm install
npx playwright install
```

**Never invoke `npx playwright test` directly for anything with multiple test files or workers.** Always go through the npm scripts, which route through `scripts/run-tests.js`:
```
npm test                                 # everything
npm run test:backoffice                  # Back Office suite only
npm run test:hotel-login                 # Hotel Login + Forgot Password suite only
npm run test:chrome                      # everything, chromium only
npm run test:headed                      # headed chromium
npm run report                           # opens the most recent completed HTML report
```
To run a single spec file or a specific test case, pass the same arguments Playwright normally takes through the wrapper:
```
node scripts/run-tests.js tests/HotelLoginTestScript/Login/HotelLoginPageFunctionality.Spec.ts --project=chromium
node scripts/run-tests.js --project=chromium --grep "TC_NO_0419"
```
A raw `npx playwright test ...` is fine for quick one-off exploration/debugging (a single process has no risk of the fragmentation described below), but don't use it for anything you intend to keep or report on.

Why the wrapper exists: Playwright reloads `playwright.config.ts` separately in the main process **and** in every worker process. If each one computed its own run ID, a single run would fragment into several folders instead of one. `scripts/run-tests.js` computes a single run ID once (via `scripts/run-id.js`) and passes it down to every worker via the `PW_RUN_ID` env var, so one run always produces one folder: `test-results/<N>_<DD-Mon-YYYY-HH-MM-AM/PM>/` (`html-report/`, `results.xml`, `results.json`, `artifacts/`) — e.g. `test-results/1_22-Jul-2026-11-00-AM/`. `N` increments forever across every run ever executed (never resets); it's derived by scanning existing folders for the highest `<N>_` prefix, not a separate counter file. This folder is gitignored.

Only the `chromium` project is active in `playwright.config.ts` (`firefox`/`webkit` are present but commented out).

## Architecture

### Page Object Model + spec layout
Every UI page has one page-object class (`pages/BackOfficePages/<Page>/<Page>Page.ts` or `pages/HotelPages/<Page>/<Page>Page.ts`) and, per page, up to five spec files split by category: `Functionality`, `Navigation`, `Security`, `UI`, `Validation` (`<Page>Page<Category>.Spec.ts`). Put a new test in the category it actually belongs to — e.g. session/access-control tests belong in Security, not Functionality. Locators and interactions live in the page-object class, never inlined in a spec file.

Shared, cross-spec helpers live in `tests/<Suite>/shared/`:
- `BackOfficeTestScript/shared/test-data.ts` — `CREDENTIALS`, `URLS`, `PATTERNS`, `SEARCH`, `VALIDATION`, `TEXT`, `MENU` constants.
- `HotelLoginTestScript/shared/hotel-test-utils.ts` — `waitForToastMessage(page, pattern, timeoutMs)`.
- `HotelLoginTestScript/shared/otp-utils.ts` / `otp-mutex.ts` — see the OTP section below.

Test IDs follow `TC_NO_XXXX: <description>` in the test title, and must be **globally unique** (not just unique within a file). Before assigning a new one, find the current max: `grep -rhoE "TC_NO_[0-9]+" tests | sort -t_ -k3 -n -u | tail -3`. To check the whole suite is still duplicate-free after adding tests: `grep -rhoE "test\('TC_NO_[0-9]+" tests | grep -oE "TC_NO_[0-9]+" | sort | uniq -d` (must be empty). `CreateHotel`'s five category files historically reused the same `0129`–`0150` range against each other (and once against `ManageHotels`) — that whole page was renumbered 2026-07-24 into one clean, non-colliding block, `TC_NO_0620`–`0679`, ordered Functionality → Navigation → Security → UI → Validation with each file's original in-file order preserved. That block sits after the current max rather than in its true navigational position (Dashboard → Create Hotel → Manage Hotels) — TC_NO is a stable label, not a requirement that numbers ascend in app-navigation order across different pages, so don't renumber other pages' tests just to make CreateHotel's block sit earlier.

### The Hotel Forgot Password flow is OTP-based, not link-based
This is easy to get wrong by assumption. The flow is three steps: (1) Username + Property Code → `Verify`, (2) confirm the masked email address → `Verify & Continue`, which sends a real OTP email, (3) enter the 6-digit OTP → `Verify Code` → Set New Password screen (8+ chars, 1 number, 1 lowercase, 1 uppercase required). There is no "reset link" and no onboarding flow anywhere in the app — tests that need to model those concepts don't exist here for a reason.

To complete this flow with a real OTP in a test:
- `fetchLatestOtp(sinceDate, timeoutMs, excludeCodes)` from `otp-utils.ts` polls the `HOTEL_OTP_EMAIL` inbox over IMAP for the newest matching code.
- Wrap the dispatch-through-verify portion in `withOtpLock(fn)` from `otp-mutex.ts`. Requesting a new OTP for an account invalidates any still-pending OTP for that same account server-side — if two tests race, one gets a stale code. The lock (an atomic `mkdir`-based cross-process lock) serializes just that critical section; release it as soon as verification succeeds so the unrelated password-update steps don't block other tests. It self-recovers from a lock abandoned by a crashed process (treats a lock older than 3 minutes as stale).
- Give OTP-consuming tests a longer `test.setTimeout(...)` — real IMAP polling plus the lock queue can take well past the default timeout.
- The OTP entry field is visually rendered as separate digit boxes but is actually **one text input**. Use `.click()` → `.fill('')` → `.pressSequentially(otp)`, not a one-shot `.fill(otp)` — a one-shot fill can desync the app's internal per-character state and get silently rejected.
- `OTP_IMAP_ALLOW_INSECURE_TLS=1` in `.env` opts into skipping TLS certificate validation for the IMAP connection — only needed on networks whose AV/proxy intercepts TLS with an untrusted cert. Leave it unset elsewhere.

### Deactivate/Reactivate reason modal (Manage Hotels, Resellers, White Labels, Users)
All four Back Office list pages share the same Radix dialog component for deactivating/reactivating a row: a reason `combobox` (placeholder `Select reason for de/reactivation`), Cancel / Confirm (De|Re)activation / Close buttons. Page objects expose `getDialog()`, `getDeactivateReasonCombobox()`, `getConfirmDeactivationButton()`, `selectReasonAndConfirm(action, reason)`, `selectAnyReasonAndConfirm(action)`.

- **Confirm click is silently blocked, not erroring, when invalid.** With no reason selected, or with "Other" selected but its "Please specify" textarea left empty, the button stays enabled but clicking it just leaves the dialog open — there's no error banner, only the dialog's own required-field markers. Don't assert on a toast/error message for these cases; assert the dialog is still open (or the row's state didn't change).
- **"Other" reveals a required free-text field.** Selecting it shows a `<textarea>` (`getSpecifyReasonInput()`, placeholder `Enter specific reason for de/reactivation...`). `selectReasonAndConfirm`/`selectAnyReasonAndConfirm` fill it with `"Testing Purpose"` automatically when the picked reason is `"Other"` — no special handling needed by the caller.
- **Users' Reactivate dialog has no reason combobox** — Deactivate does, Reactivate is a bare Confirm Reactivation click. This is the one page where Deactivate and Reactivate aren't symmetric; don't assume the other three pages' pattern applies to Users' Reactivate step.
- **Known product bug, asserted as a real (red) failure, not `test.fail()`:** the reason selected while acting on one row is retained and pre-filled in the *next* row's modal for the same action, instead of resetting to the placeholder. Confirmed on Hotels, Resellers, and White Labels (not yet checked on Users). The relevant tests (e.g. `TC_NO_0552`/`0555`/`0558` for deactivate, `TC_NO_0553`/`0557`/`0560` for reactivate) close the dialog *before* asserting so a failing assertion still leaves cleanup (`afterEach`) able to reach the search input — don't reorder that.
- **Dedicated shared test entities** exist purely to exercise this destructive flow safely, restored to Active in `beforeEach`/`afterEach` the same way the account fixtures below are: Hotels `108`/`109`, Resellers `"QA Reseller 570160"`/`"QA Reseller 323304"`, White Labels `"QA White Label 778563"`/`"QA White Label 723358"`. The `describe.serial` blocks that own these each have a hardened `ensureActive()` that **waits for a row's action button to render before reading its state** (`searchByX` only waits a fixed ~2s, which can read the search-loading skeleton as "no buttons visible" and wrongly conclude "already Active") and retries a few times before failing loudly.
- **Resellers/White Labels have no delete capability** — only deactivate/reactivate. Confirmed live: duplicate business name *and* duplicate email are both silently **accepted** on Create (no rejection), unlike Users where duplicate email **is** rejected. Don't write a duplicate-name/email test for Resellers/White Labels — since nothing can ever be deleted, a recurring test would leave a permanent orphaned record on every run with no way to clean it up. This is a documented finding, not something to "fix" by adding client-side validation.

### Manage Media upload/delete flow
Selecting a hotel isn't enough to see an upload control — a **category**, then a **subcategory**, must both be picked (two comboboxes; the second is disabled until the first is set) before the dropzone (`Select Image` / `Choose from Library`) appears for that specific bucket. `ManageMediaPage` exposes `selectCategoryAndSubcategory(category, subcategory)`, `uploadImage(fileName, mimeType, buffer)`, `getMediaCount()` (parses `Select All (N)`), `selectAllImages()`, `deleteSelectedImages()`.

- **Upload needs a separate commit click.** Staging a file via the hidden `input[type="file"]` (`setInputFiles`) only previews it — a real "Upload" button appears and must be clicked to actually persist it (toast: "Images uploaded successfully").
- **A lingering "Reset" control races the grid's selection toolbar right after committing an upload.** The dropzone widget keeps showing its own "Reset" button for a beat after commit, overlapping the grid's Select All/Delete toolbar underneath — touching either too early intermittently hits the wrong element. `uploadImage()` waits for "Reset" to hide before returning; don't remove that wait.
- **Delete is a two-click inline confirm, not a `role="dialog"`.** The first click on "Delete" collapses the toolbar down to just `Cancel`/`Delete`; only the **second** click on "Delete" actually fires the GraphQL delete mutation. `deleteSelectedImages()` does both clicks — don't assume a confirmation modal exists.
- **Per-image checkboxes only render on real mouse hover** (CSS `opacity-0 group-hover:opacity-100`), which Playwright can't reliably trigger with a plain `.click()`. "Select All" is the only reliable selection entry point in automation — which means any test that uploads-then-deletes must first confirm the target subcategory is empty (`getMediaCount() === 0`) so Select All can never end up touching real, pre-existing hotel media. If it isn't empty, skip the test rather than risk it (see `TC_NO_0618`/`0619`).

### Website Studio (Hotel side) — hard-capped real generation, opt-in only
`/website/studio` (`pages/HotelPages/WebsiteStudio/WebsiteStudioPage.ts`) is a chat-driven AI website generator reached via Hotel Login → Dashboard → **Website** sidebar group → **Website Studio**. Flow: `Generate Website` → a card confirms the property's identity (Yes/No) → on Yes, a template carousel appears (**Template 1 is pre-selected by default** — no click needed to accept it) → `Confirm Template Selection` → a real, section-by-section AI pipeline runs (`"Creating Banner Hero..."`, etc.) → success heading + `Preview` button.

- **The staging environment allows only 12 total real generations, ever — then `Generate Website` is disabled outright.** This is a hard, shared, cross-team cap, not a per-test or per-day quota. Any test that clicks all the way through to `Confirm Template Selection` spends one of these 12 slots, permanently, whether the test passes or fails.
- **Generation-completing tests are opt-in only, gated behind `RUN_WEBSITE_GENERATION=1`**, and `test.skip()` themselves out otherwise — `npm test` / routine full-suite runs never spend a slot. Run them deliberately: `RUN_WEBSITE_GENERATION=1 node scripts/run-tests.js --project=chromium --grep "TC_NO_0680|TC_NO_0688"`. Do not remove this gate or add more generation-completing tests without confirming the remaining slot budget first — each one is a real, mostly-irreversible cost.
- **Real generation is slow and highly variable** — confirmed live anywhere from ~90 seconds to 9+ minutes for the same flow on different runs (it's a genuine multi-section pipeline, not one atomic call). `test.setTimeout(600000)` and a 540000ms timeout on the success-heading assertion are deliberately generous; don't tighten them based on one fast run.
- **Browsing/selecting templates never spends a slot** — only clicking `Confirm Template Selection` does. `selectTemplate(index)` is safe to use freely (e.g. to verify carousel selection UI) as long as the test stops before confirming.
- A generic **"Loading dashboard..."** splash briefly covers the page after *any* authenticated-app navigation (not just this route) — `goto()` and `waitForLoaded()` on the page object wait it out; don't assert on page content immediately after a raw `page.goto()`.
- Template option buttons' accessible name concatenates the thumbnail's alt text with its label (`"Template - 1 Template - 1"`) — match unanchored, not exact.
- Declining the identity-confirm card with **No** shows a fixed support-contact message and stops there (no template picker); this path is free to test since it never reaches generation.

### Website Builder (Hotel side) — manages Website Studio's generated templates
`/website/builder` (`pages/HotelPages/WebsiteBuilder/WebsiteBuilderPage.ts`) lists every website "template" Website Studio has generated for the current property, one card each, and lets the user manage them. Reached via Hotel Login → Dashboard → **Website** sidebar group → **Website Builder** (sibling of Website Studio and Blog).

- **Two distinct loading states, not one.** The `Website Builder` heading renders immediately, but the card grid loads asynchronously behind a separate `"Loading websites..."` placeholder — a second, page-specific loading state on top of the generic `"Loading dashboard..."` app-shell splash. `goto()`/`waitForLoaded()` wait out both; asserting on cards right after the heading appears is a race.
- **Delete is Unpublished-only, and it's not just disabled — the button is absent from the markup entirely** for the Published card. There's exactly one Publish**ed** card at a time (see below), so `getPublishedCardName()` + `getDeleteButton()` is enough to assert this with zero mutation.
- **Only one template can be Published per property, enforced automatically, not blocked.** The Publish confirmation dialog shows a single fixed `Slug: {property-slug}.staging.apycue.site` — a property has exactly one public URL. Publishing a different card silently flips whichever card was previously Published back to Unpublished; there's no warning and nothing prevents it. A test proving this necessarily changes which card is Published for the shared test property mid-test — restore the original afterward (see `TC_NO_0692`), and treat a failure here under parallel workers as a possible race with any other test that assumes a specific card is "the" Published one, not automatically a regression.
- **"Make a copy" is the ⋮ (ellipsis) menu's only item**, on every card regardless of Published/Unpublished. It's a fast (~4s) database-level duplicate, **not** a new AI generation — confirmed live it does not spend one of Website Studio's 12 generation slots. The duplicate is always named `Copy of {source}` and always created Unpublished, even when copying the Published card. The app does **not** disambiguate repeat copies of the same source — two copies of "Website 9" are both literally named "Copy of Website 9" — so tests use `getFirstOriginalCardName()` (first card whose name doesn't start with `Copy of`) as the duplication source, and `getCardByName()` resolves to `.first()` defensively rather than crashing if a leftover copy from an earlier failed run wasn't cleaned up.
- **Edit is an in-place SPA state change, not a navigation.** Clicking it swaps in a full drag-and-drop page-builder editor (an "All Pages" section list + per-section content fields) **without changing the URL** — it stays on `/website/builder`. Returning to the grid must use `builder.goto()` again, not `page.goBack()`: `goBack()` unwinds past the Builder's own (nonexistent, since Edit never pushed a history entry) transition and lands on `/dashboard` instead.
- **Preview's behavior on an Unpublished card is not fully deterministic.** It sometimes shows a toast — `"Website slug not configured. Please set up your website slug first."` — and sometimes opens a live preview in a new tab, for what looked like an equivalent never-published record, reproduced with `--workers=1` so it isn't a parallel-load artifact. `TC_NO_0694` asserts either outcome rather than hardcoding one. **Visit** (the Published card's equivalent button) is deterministic — it always opens the live site (`https://{slug}.staging.apycue.site/`) in a new tab.
- **Rename is inline, not a dialog.** The hover-reveal pencil next to the h3 name swaps the heading for an `<input maxlength="30">` in place; typing a new value and pressing Enter commits it silently (no toast). Because the input replaces the h3 the rename target is matched on, `renameCard()` resolves the card by **position** (`cards.nth(index)`), captured once before the click — a name-based re-lookup after the swap finds nothing and hangs.
- **The 12-generation cap (see Website Studio above) is verified here observationally, never forced.** `TC_NO_0697` checks the current card count and only asserts `Generate Website` is disabled if the property has genuinely reached 12 — it never drives the count up itself, since doing so would burn the same scarce, shared slots Website Studio's opt-in gate exists to protect.
- Edit/Preview/Visit button accessible names concatenate an icon-font glyph with the label (e.g. `"edit Edit"`, `"visibility Preview"`) — match unanchored, same quirk as Website Studio's template buttons. Publish/Unpublish use `aria-hidden` SVG icons instead (no glyph text), so those match cleanly with an anchored regex — which also matters because `/Publish/i` unanchored would false-match "Unpublish" as a substring.

### Shared, real test accounts — not disposable fixtures
Credentials in `.env` (gitignored) point at real shared accounts covering both suites: Back Office admin/restricted/deactivated users, and Hotel active admin / deactivated hotel / deactivated user, plus the OTP mailbox credentials. Several tests deliberately mutate these and restore them afterward — e.g. resetting the hotel admin's password back to `Admin@123` at the end of a reset-flow test. A test that changes one of these accounts (deactivates it, changes its password, etc.) **must** restore it before finishing, or every other test depending on that account starts failing. Never "fix" a broken test run by hand-editing `.env` to match a corrupted account state — restore the account instead.

### Known, intentional gaps — don't "fix" these without asking
- `tests/BackOfficeTestScript/TaskStatus/*` — all 5 spec files are `test.describe.skip(...)`; that page is now view-only in the product.
- `tests/BackOfficeTestScript/E2E/E2ENavigation.Spec.ts`, `E2ESecurity.Spec.ts`, `E2EUI.Spec.ts`, `E2EValidation.Spec.ts` are still empty (0 tests) — only `E2EFunctionality.Spec.ts` has content. Not yet backfilled; flagged but out of scope unless asked.
- No "Back to Login" link exists on the Hotel Forgot Password page (confirmed: zero `<a>` tags on it).
- No account lockout after repeated failed hotel **or** Back Office logins (verified with 8–15 consecutive failed attempts on both).
- No password-reuse or password-contains-username protection on the Hotel reset-password flow.
- Two raw backend error leaks on Hotel Login: a non-numeric Property Code surfaces a raw GraphQL type error; an oversized one surfaces a raw 32-bit-integer-overflow error. Tests assert these fail safely (no crash), not that the messages are pretty — that's a product decision.
- The Set New Password screen's (ForgotPassword and ChangePassword, both Hotel-side) live requirement checklist is cosmetic only — `Update Password` is **never disabled** by an unmet requirement (length/number/uppercase/lowercase). The actual enforcement only shows up on click: submitting with any requirement unmet, or with mismatched passwords, just leaves the screen in place with no error banner (mismatch is the one exception — it does show a dedicated inline error). Don't assert the button becomes `disabled`.
- Resellers/White Labels: duplicate business name and duplicate email are both silently **accepted** on Create (see the Deactivate/Reactivate section above for why this isn't tested as a regression case).

These are documented findings the tests encode, not bugs in the tests. If you discover something similar, document and flag it the same way rather than quietly changing the assertion to match different behavior.

### Verify real behavior before writing an assertion
Don't guess what an error message says or whether a feature exists — check it live first (Bash tool, or a throwaway spec under a temp `_explore/` folder you delete afterward), then write the test against what was actually observed. This suite was built that way; several originally-requested test cases turned out to describe things that don't exist in this app (a reset link, an onboarding flow, a lockout policy) and got adapted or explicitly marked not-applicable instead of faked.

### Flakiness under parallel load
This repo has genuine flakiness when many tests run in parallel against the shared staging backend — a test that fails once in a full-suite run isn't necessarily broken. Re-run the specific failing test(s) in isolation before concluding it's a real regression.
