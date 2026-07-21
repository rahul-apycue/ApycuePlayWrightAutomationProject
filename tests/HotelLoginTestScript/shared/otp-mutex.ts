import fs from 'fs';
import path from 'path';

// Requesting a new OTP for an account very likely invalidates any previously-issued,
// still-pending OTP for that same account server-side. Since several tests share the
// same admin/property-142 account to trigger OTP emails, running them concurrently
// (Playwright spreads tests across worker processes) races: one test's OTP request can
// silently invalidate another's before it gets a chance to verify. A file-system lock
// (mkdir is atomic, even across processes) serializes just the OTP-critical section.
const LOCK_DIR = path.join(__dirname, '.otp-lock');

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
            if (Date.now() - started > 120000) {
                throw new Error('Timed out waiting for the OTP mailbox lock held by another test');
            }
            await new Promise((resolve) => setTimeout(resolve, 500));
        }
    }

    try {
        return await fn();
    } finally {
        fs.rmSync(LOCK_DIR, { recursive: true, force: true });
    }
}
