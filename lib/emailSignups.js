import db from './db.js';

/**
 * Email sign-ups from the storefront: the footer newsletter and launch
 * waitlists (e.g. the new fragrance line). Before this table existed the
 * newsletter only sent a welcome email and kept nothing.
 *
 * One row per email per list; signing up again for the same list is a no-op.
 * Admin → Customers → Email sign-ups lists them and exports a CSV.
 */

export const SIGNUP_SOURCES = {
  newsletter: 'Newsletter',
  'fragrance-launch': 'Fragrance launch',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const normaliseEmail = (value) => String(value || '').trim().toLowerCase().slice(0, 254);
export const isValidEmail = (email) => EMAIL_RE.test(email);

// Per IP, per hour: enough for a family on one connection, not for a bot
const MAX_PER_IP_PER_HOUR = 5;

let tableReady = null;
export function ensureSignupsTable() {
  tableReady ||= db.query(`
    CREATE TABLE IF NOT EXISTS email_signups (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'newsletter',
      ip TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (email, source)
    )
  `).catch((e) => { tableReady = null; throw e; });
  return tableReady;
}

/**
 * Save a sign-up. Returns { ok, created } or { ok: false, status, message }.
 * `created` is false when the email was already on that list.
 */
export async function addSignup({ email, source = 'newsletter', ip = null }) {
  const clean = normaliseEmail(email);
  if (!isValidEmail(clean)) return { ok: false, status: 400, message: 'Please enter a valid email address.' };
  const list = SIGNUP_SOURCES[source] ? source : 'newsletter';

  await ensureSignupsTable();
  if (ip) {
    const { rows } = await db.query(
      `SELECT COUNT(*)::int AS n FROM email_signups WHERE ip = $1 AND created_at > NOW() - INTERVAL '1 hour'`,
      [ip]
    );
    if (rows[0].n >= MAX_PER_IP_PER_HOUR) {
      return { ok: false, status: 429, message: 'Too many sign-ups from this connection. Please try again later.' };
    }
  }
  const { rowCount } = await db.query(
    `INSERT INTO email_signups (email, source, ip) VALUES ($1, $2, $3) ON CONFLICT (email, source) DO NOTHING`,
    [clean, list, ip]
  );
  return { ok: true, created: rowCount > 0, email: clean, source: list };
}

/** Every sign-up, newest first, with a count per list. */
export async function listSignups({ source } = {}) {
  await ensureSignupsTable();
  const params = [];
  let where = '';
  if (source && SIGNUP_SOURCES[source]) { params.push(source); where = 'WHERE source = $1'; }
  const [{ rows }, { rows: counts }] = await Promise.all([
    db.query(`SELECT id, email, source, created_at FROM email_signups ${where} ORDER BY created_at DESC LIMIT 5000`, params),
    db.query(`SELECT source, COUNT(*)::int AS count FROM email_signups GROUP BY source`),
  ]);
  return { signups: rows, counts: Object.fromEntries(counts.map((c) => [c.source, c.count])) };
}
