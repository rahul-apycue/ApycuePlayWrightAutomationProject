// Shared by scripts/run-tests.js and playwright.config.ts so both compute the
// exact same run ID scheme: "<N>_<DD-Mon-YYYY-HH-MM-AM/PM>", where N increments
// forever across every run this project has ever executed (never resets).
const fs = require('fs');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatTimestamp(date) {
    const pad = (n) => n.toString().padStart(2, '0');
    const day = pad(date.getDate());
    const month = MONTHS[date.getMonth()];
    const year = date.getFullYear();
    let hours = date.getHours();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    if (hours === 0) hours = 12;
    return `${day}-${month}-${year}-${pad(hours)}-${pad(date.getMinutes())}-${ampm}`;
}

// N is derived by scanning existing result folders for the highest "<N>_" prefix
// and adding 1 — no separate counter file to keep in sync or get out of sync.
// If folders get deleted, numbering naturally continues from whatever remains.
function getNextRunNumber(resultsRoot) {
    if (!fs.existsSync(resultsRoot)) {
        return 1;
    }

    let maxN = 0;
    for (const entry of fs.readdirSync(resultsRoot, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const match = entry.name.match(/^(\d+)_/);
        if (match) {
            const n = parseInt(match[1], 10);
            if (n > maxN) maxN = n;
        }
    }
    return maxN + 1;
}

function computeRunId(resultsRoot, now) {
    const n = getNextRunNumber(resultsRoot);
    return `${n}_${formatTimestamp(now || new Date())}`;
}

module.exports = { computeRunId, formatTimestamp, getNextRunNumber };
