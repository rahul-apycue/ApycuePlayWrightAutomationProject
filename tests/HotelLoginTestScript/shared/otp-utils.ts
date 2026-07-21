import imaps from 'imap-simple';
import { simpleParser } from 'mailparser';

const OTP_EMAIL = process.env.HOTEL_OTP_EMAIL!;
const OTP_EMAIL_APP_PASSWORD = process.env.HOTEL_OTP_EMAIL_APP_PASSWORD!;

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
            // Local network TLS inspection (AV/proxy) presents a cert Node won't
            // trust even with --use-system-ca. This is a local, test-only mailbox
            // poller — not shipped code — so relaxing verification here is acceptable.
            tlsOptions: { rejectUnauthorized: false },
            authTimeout: 10000,
        },
    };

    const started = Date.now();

    while (Date.now() - started < timeoutMs) {
        const connection = await imaps.connect(config);
        try {
            await connection.openBox('INBOX');

            const searchCriteria = [['SINCE', sinceDate.toUTCString()]];
            const fetchOptions = { bodies: [''], markSeen: false };
            const messages = await connection.search(searchCriteria, fetchOptions);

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
        } finally {
            await connection.end();
        }

        await new Promise((resolve) => setTimeout(resolve, 3000));
    }

    return null;
}
