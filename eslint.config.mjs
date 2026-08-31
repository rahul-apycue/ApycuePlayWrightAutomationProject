// @ts-check
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

/**
 * Lint rules for this suite.
 *
 * The Playwright rules here are not style preferences — each one targets a pattern that has
 * actually produced silently-passing tests in this repo:
 *
 *   no-conditional-in-test / no-conditional-expect
 *     `if (await x.isVisible()) { expect(...) }` passes when the feature is missing. Real example:
 *     TC_NO_0388's XSS check never ran when the search box was absent, and still reported green.
 *
 *   no-wait-for-timeout
 *     A fixed sleep is a guess about timing. Web-first assertions retry on their own, so a sleep
 *     is almost always either redundant or hiding a missing wait.
 *
 *   expect-expect
 *     A test with no assertion cannot fail.
 *
 * They are set to 'warn' rather than 'error' so the remaining occurrences are visible as a
 * worklist without blocking the suite. Ratchet to 'error' folder by folder as they are cleared.
 */
export default tseslint.config(
    {
        ignores: [
            'node_modules/**',
            'test-results/**',
            'playwright-report/**',
            'playwright/.auth/**',
            'scripts/**',
            // Stale agent worktrees carry a full copy of the repo *including* generated
            // html-report/trace bundles — tens of thousands of irrelevant findings otherwise.
            '.claude/**',
            // This is a TypeScript project; the only .js is scripts/, ignored above.
            '**/*.js',
            '**/*.cjs',
        ],
    },

    ...tseslint.configs.recommended,

    {
        files: ['tests/**/*.ts', 'pages/**/*.ts', 'playwright.config.ts'],
        rules: {
            // Non-null assertions and `any` are common in this codebase's older helpers; flag them
            // as information rather than blocking work that is unrelated to them.
            '@typescript-eslint/no-explicit-any': 'warn',
            '@typescript-eslint/no-non-null-assertion': 'warn',
            '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
        },
    },

    {
        files: ['tests/**/*.Spec.ts', 'tests/**/*.setup.ts'],
        ...playwright.configs['flat/recommended'],
        rules: {
            ...playwright.configs['flat/recommended'].rules,

            // Playwright resolves fixtures by DESTRUCTURED NAME, and several fixtures in this
            // suite exist purely for their login/navigate side effect — a test that never
            // references `manageMediaPage` in its body still must list it, or the fixture never
            // runs and the test starts on a blank page (see CLAUDE.md). Renaming them to `_x` to
            // satisfy the rule would silently break that resolution, so unused *arguments* are
            // not reported here. Unused imports and locals still are.
            '@typescript-eslint/no-unused-vars': ['warn', { args: 'none' }],

            'playwright/no-conditional-in-test': 'warn',
            'playwright/no-conditional-expect': 'warn',
            'playwright/no-wait-for-timeout': 'warn',
            'playwright/no-force-option': 'warn',
            // These shared helpers assert internally (see pages/shared/wait-utils.ts and
            // tests/BackOfficeTestScript/shared/standard-navigation.ts); without naming them
            // here the rule reports "test has no assertions" for tests that do assert.
            // assertFunctionNames only does exact string matches on the called identifier (no
            // wildcards — confirmed by reading the rule source), so the wildcard-style
            // "assert.*" name lives in assertFunctionPatterns instead, which is regex-based.
            'playwright/expect-expect': ['warn', {
                assertFunctionNames: [
                    'expect',
                    'expectAnyVisible',
                    'expectStillVisibleAfterSettle',
                    'expectSaveWasBlocked',
                ],
                assertFunctionPatterns: ['^assert'],
            }],
            'playwright/valid-title': 'warn',

            // tests/BackOfficeTestScript/TaskStatus/* is deliberately dormant — that page is
            // view-only in the product now (see CLAUDE.md). Skipped tests there are intentional.
            'playwright/no-skipped-test': 'off',

            // This suite's TC_NO_XXXX titles are the test IDs; they are intentionally long.
            'playwright/max-nested-describe': 'off',
        },
    },

    {
        // Page objects are not test files, but the same timing rule is worth surfacing there.
        files: ['pages/**/*.ts'],
        plugins: { playwright },
        rules: {
            'playwright/no-wait-for-timeout': 'warn',
        },
    },
);
