// Finds the most recently created "Result-*" folder under test-results/
// and opens its HTML report. Used by `npm run report`.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const resultsRoot = path.resolve(__dirname, '..', 'test-results');

if (!fs.existsSync(resultsRoot)) {
    console.error('No test-results folder found. Run tests first.');
    process.exit(1);
}

const runFolders = fs.readdirSync(resultsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('Result-'))
    .map((entry) => entry.name)
    .sort()
    .reverse();

if (runFolders.length === 0) {
    console.error('No "Result-*" run folders found under test-results/. Run tests first.');
    process.exit(1);
}

const latestReport = path.join(resultsRoot, runFolders[0], 'html-report');
console.log(`Opening report: ${latestReport}`);
execSync(`npx playwright show-report "${latestReport}"`, { stdio: 'inherit' });
