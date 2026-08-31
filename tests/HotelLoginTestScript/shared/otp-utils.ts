import imaps, { ImapSimple } from 'imap-simple';
import { simpleParser } from 'mailparser';

const OTP_EMAIL = process.env.HOTEL_OTP_EMAIL!;
const OTP_EMAIL_APP_PASSWORD = process.env.HOTEL_OTP_EMAIL_APP_PASSWORD!;
const ALLOW_INSECURE_TLS = process.env.OTP_IMAP_ALLOW_INSECURE_TLS === '1';

const SEARCH_TIMEOUT_MS = 20000;
const POLL_INTERVAL_MS = 3000;

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(message)), timeoutMs);
        promise.then(
            (value) => { clearTimeout(timer); resolve(value); },
            (error) => { clearTimeout(timer); reject(error); },
        );
        // If the timeout wins the race, the underlying promise is still running in the
        // background (imap-simple has no cancellation) — swallow its eventual outcome
        // so it doesn't surface as an unhandled rejection later.
        promise.catch(() => {});
    });
}

/**
 * Polls the configured Gmail inbox for the most recent OTP email received after
 * `sinceDate` and extracts the numeric verification code from its body. Codes in
 * `excludeCodes` are skipped — other parallel tests share this inbox/account, so a
 * previously-tried (and rejected) code may still be the "latest" on a later poll.
 */
export async function fetchLatestOtp(sinceDate: Date, timeoutMs = 60000, excludeCodes: string[] = []): Promise<string | null> {
    const config = {
        imap: {
            user: OTP_EMAIL,
            password: OTP_EMAIL_APP_PASSWORD,
            host: 'imap.gmail.com',
            port: 993,
            tls: true,
            // See OTP_IMAP_ALLOW_INSECURE_TLS in .env — opt-in only, defaults to real
            // certificate validation. Only needed on networks that intercept TLS
            // (AV/proxy) with a cert Node won't trust even with --use-system-ca.
            tlsOptions: ALLOW_INSECURE_TLS ? { rejectUnauthorized: false } : undefined,
            authTimeout: 10000,
        },
    };

    const started = Date.now();
    let connection: ImapSimple | undefined;

    try {
        connection = await imaps.connect(config);
        await connection.openBox('INBOX');

        while (Date.now() - started < timeoutMs) {
            const remainingMs = timeoutMs - (Date.now() - started);
            const searchCriteria = [['SINCE', sinceDate.toUTCString()]];
            const fetchOptions = { bodies: [''], markSeen: false };

            let messages;
            try {
                messages = await withTimeout(
                    connection.search(searchCriteria, fetchOptions),
                    Math.min(SEARCH_TIMEOUT_MS, Math.max(remainingMs, 1000)),
                    'IMAP search timed out',
                );
            } catch {
                messages = []; // search hung/failed this round — just retry on the next poll
            }

            const sorted = messages.sort((a, b) => {
                const dateA = new Date(a.attributes.date).getTime();
                const dateB = new Date(b.attributes.date).getTime();
                return dateB - dateA;
            });

            if (process.env.OTP_DEBUG) {
                console.log(`[otp-debug] sinceDate=${sinceDate.toISOString()} found ${sorted.length} message(s):`,
                    sorted.map((m) => new Date(m.attributes.date).toISOString()));
            }

            for (const message of sorted) {
                const messageDate = new Date(message.attributes.date);
                if (isNaN(messageDate.getTime()) || messageDate.getTime() < sinceDate.getTime()) {
                    continue;
                }

                const raw = message.parts.find((part) => part.which === '')?.body;
                if (!raw) {
                    continue;
                }

                const parsed = await simpleParser(raw);
                const text = `${parsed.subject ?? ''} ${parsed.text ?? ''}`;

                if (process.env.OTP_DEBUG) {
                    console.log(`[otp-debug] message date=${messageDate.toISOString()} subject="${parsed.subject}"`);
                }

                const otpMatch = text.match(/\b(\d{4,8})\b/);
                if (otpMatch && !excludeCodes.includes(otpMatch[1])) {
                    return otpMatch[1];
                }
            }

            await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
        }

        return null;
    } finally {
        await connection?.end();
    }
}
