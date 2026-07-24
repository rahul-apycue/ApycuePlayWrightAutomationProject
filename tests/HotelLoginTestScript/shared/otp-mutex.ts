import fs from 'fs';
import path from 'path';

// Requesting a new OTP for an account very likely invalidates any previously-issued,
// still-pending OTP for that same account server-side. Since several tests share the
// same admin/property-142 account to trigger OTP emails, running them concurrently
// (Playwright spreads tests across worker processes) races: one test's OTP request can
// silently invalidate another's before it gets a chance to verify. A file-system lock
// (mkdir is atomic, even across processes) serializes just the OTP-critical section.
const LOCK_DIR = path.join(__dirname, '.otp-lock');
const LOCK_MARKER = path.join(LOCK_DIR, 'holder.json');

// No single OTP flow in this suite should ever legitimately hold the lock this long.
// If it's still held past this age, the process that acquired it almost certainly died
// (Ctrl+C, crash, OOM) without reaching the `finally` cleanup — reclaim it rather than
// making every subsequent run wait out the full timeout and fail.
const STALE_AFTER_MS = 3 * 60 * 1000;
const WAIT_TIMEOUT_MS = 120000;

function lockAgeMs(): number | null {
    try {
        return Date.now() - fs.statSync(LOCK_MARKER).mtimeMs;
    } catch {
        // Marker not written yet — the holder may have crashed between mkdir and the
        // marker write. Fall back to the lock directory's own creation time.
        try {
            return Date.now() - fs.statSync(LOCK_DIR).mtimeMs;
        } catch {
            return null; // Lock dir vanished entirely — not stale, just gone; retry mkdir.
        }
    }
}

function reclaimIfStale(): void {
    const age = lockAgeMs();
    if (age !== null && age > STALE_AFTER_MS) {
        fs.rmSync(LOCK_DIR, { recursive: true, force: true });
    }
}

export async function withOtpLock<T>(fn: () => Promise<T>): Promise<T> {
    const started = Date.now();

    while (true) {
        try {
            fs.mkdirSync(LOCK_DIR);
            break;
        } catch (error: any) {
            if (error.code !== 'EEXIST') {
                throw error;
            }
            reclaimIfStale();
            if (Date.now() - started > WAIT_TIMEOUT_MS) {
                let holder = 'unknown holder';
                try {
                    holder = fs.readFileSync(LOCK_MARKER, 'utf8');
                } catch {
                    // no marker written — holder crashed before recording itself
                }
                throw new Error(`Timed out waiting for the OTP mailbox lock (held by: ${holder})`);
            }
            await new Promise((resolve) => setTimeout(resolve, 500));
        }
    }

    // Best-effort: record who's holding the lock, purely to make a future timeout's
    // error message useful instead of a bare "someone else has it."
    try {
        fs.writeFileSync(LOCK_MARKER, JSON.stringify({ pid: process.pid, acquiredAt: new Date().toISOString() }));
    } catch {
        // non-critical
    }

    try {
        return await fn();
    } finally {
        fs.rmSync(LOCK_DIR, { recursive: true, force: true });
    }
}
