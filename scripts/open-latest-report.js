// Finds the most recently created "<N>_<timestamp>" folder under test-results/
// and opens its HTML report. Used by `npm run report`.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const resultsRoot = path.resolve(__dirname, '..', 'test-results');

if (!fs.existsSync(resultsRoot)) {
    console.error('No test-results folder found. Run tests first.');
    process.exit(1);
}

// Sort numerically by the leading "<N>_" run number, not lexically — N always
// increases with time, but as a plain string "10_..." sorts before "2_...".
const runFolders = fs.readdirSync(resultsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^\d+_/.test(entry.name))
    .map((entry) => ({ name: entry.name, n: parseInt(entry.name.match(/^(\d+)_/)[1], 10) }))
    .sort((a, b) => b.n - a.n)
    .map((entry) => entry.name);

if (runFolders.length === 0) {
    console.error('No "<N>_<timestamp>" run folders found under test-results/. Run tests first.');
    process.exit(1);
}

// Find the newest folder that actually finished writing a report — a run that crashed
// or was killed mid-way (e.g. Ctrl+C) may have created its run folder without ever
// getting to write html-report/index.html.
const reportEntry = runFolders
    .map((folder) => ({ folder, indexPath: path.join(resultsRoot, folder, 'html-report', 'index.html') }))
    .find((entry) => fs.existsSync(entry.indexPath));

if (!reportEntry) {
    console.error(`None of the ${runFolders.length} run folder(s) under test-results/ has a completed HTML report.`);
    console.error('The most recent run may have crashed or been interrupted before the reporter finished writing. Re-run the tests.');
    process.exit(1);
}

if (reportEntry.folder !== runFolders[0]) {
    console.log(`Note: the most recent run "${runFolders[0]}" has no report yet — opening the last complete one instead.`);
}

const latestReport = path.join(resultsRoot, reportEntry.folder, 'html-report');
console.log(`Opening report: ${latestReport}`);
execSync(`npx playwright show-report "${latestReport}"`, { stdio: 'inherit' });
