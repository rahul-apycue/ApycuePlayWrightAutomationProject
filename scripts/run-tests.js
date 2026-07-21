// Wraps `playwright test` so the run's result folder name is computed ONCE,
// here, before Playwright starts — then passed to the whole process tree via
// an env var. Playwright loads playwright.config.ts separately in the main
// process AND in every worker process; if each of those computed its own
// timestamp, a single run would fragment into several "Result-*" folders.
const { spawnSync } = require('child_process');

function getTimestamp() {
    const now = new Date();
    const pad = (n) => n.toString().padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
}

const runId = `Result-${getTimestamp()}`;
const args = process.argv.slice(2);

const result = spawnSync('npx', ['playwright', 'test', ...args], {
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, PW_RUN_ID: runId },
});

process.exit(result.status ?? 1);
