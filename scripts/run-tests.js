// Wraps `playwright test` so the run's result folder name is computed ONCE,
// here, before Playwright starts — then passed to the whole process tree via
// an env var. Playwright loads playwright.config.ts separately in the main
// process AND in every worker process; if each of those computed its own
// run ID, a single run would fragment into several folders.
const path = require('path');
const { spawnSync } = require('child_process');
const { computeRunId } = require('./run-id');

const runId = computeRunId(path.resolve(__dirname, '..', 'test-results'));
const args = process.argv.slice(2);

// On Windows, spawnSync with shell:true rebuilds the args array into a single
// command-line string for cmd.exe, but only wraps an argument in quotes if it
// contains a space. An argument like a --grep regex with "|" but no spaces
// (e.g. "TC_NO_0161|TC_NO_0210") is left unquoted, so cmd.exe treats "|" as a
// real pipe and splits the command instead of passing it through literally.
// Quoting every argument ourselves avoids that.
//
// A naive "wrap in quotes" fix still gets one thing wrong on Windows: a trailing
// backslash immediately before the closing quote we add would escape that quote
// instead of ending the argument (Win32's argv parsing rule: a backslash is only
// special when it directly precedes a "). It has to be doubled first. This follows
// the same algorithm Win32's CommandLineToArgvW expects (the same one Python's
// subprocess.list2cmdline implements).
//
// One thing this can NOT protect against, quoting or no quoting: cmd.exe expands
// a literal "%NAME%" pattern (an existing environment variable) even inside double
// quotes. There's no universal escape for that in a `cmd /c "..."` line — doubling
// "%" to "%%" is a *batch file* convention and does nothing here (confirmed: it
// comes through as a literal double percent instead). In practice this only bites
// if a --grep pattern or path happens to contain "%SOMEREALENVVAR%" verbatim,
// which is unlikely for this project's test IDs/paths — call it out if it ever does.
function needsQuoting(arg) {
    return arg === '' || /[\s"^&|<>()!]/.test(arg);
}

function quoteForWindowsShell(arg) {
    if (!needsQuoting(arg)) {
        return arg;
    }
    if (arg === '') {
        return '""';
    }

    let result = '"';
    let backslashes = 0;
    for (const ch of arg) {
        if (ch === '\\') {
            backslashes++;
        } else if (ch === '"') {
            result += '\\'.repeat(backslashes * 2 + 1) + '"';
            backslashes = 0;
        } else {
            result += '\\'.repeat(backslashes) + ch;
            backslashes = 0;
        }
    }
    result += '\\'.repeat(backslashes * 2) + '"';
    return result;
}

const isWindows = process.platform === 'win32';
const commandParts = ['npx', 'playwright', 'test', ...args];

const result = isWindows
    ? spawnSync(commandParts.map(quoteForWindowsShell).join(' '), {
        stdio: 'inherit',
        shell: true,
        env: { ...process.env, PW_RUN_ID: runId },
    })
    : spawnSync('npx', ['playwright', 'test', ...args], {
        stdio: 'inherit',
        shell: true,
        env: { ...process.env, PW_RUN_ID: runId },
    });

if (result.error) {
    console.error('Failed to launch "npx playwright test":', result.error.message);
    process.exit(1);
}

process.exit(result.status ?? 1);
