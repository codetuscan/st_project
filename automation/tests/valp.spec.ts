import { test, expect, request } from '@playwright/test';

/**
 * VALP portal — READ-ONLY tests.
 *
 * Scope note: these tests only READ. There is NO POST / MODIFY / database-update
 * request here, by design. The modification finding (V2) was demonstrated once,
 * manually, and is intentionally NOT automated.
 *
 * Tokens are short-lived (~1 hour). Paste a fresh student JWT into .env as
 * VALP_TOKEN before running. VALP_TARGET_DOC is a document_id owned by a
 * *different* account that you are authorized to use for the cross-account read
 * test (ideally your own second test account). If it is not set, that test is
 * skipped so nothing runs blindly.
 */

const API = 'https://valpapi.iiitb.net/api';
const TOKEN = process.env.VALP_TOKEN || '';
const TARGET_DOC = process.env.VALP_TARGET_DOC || '';
const TARGET_USER = process.env.VALP_TARGET_USER || 'test@iiitb.ac.in';
// Full cookie header copied from a WORKING request (DevTools > Network > the
// certificate call > Copy as cURL, the -b/--cookie value). This is the reliable
// way to authenticate, because the API expects the whole browser session, not
// just access_token. Falls back to a constructed cookie if not provided.
const COOKIE = process.env.VALP_COOKIE || `access_token=${TOKEN}`;

function authHeaders() {
  return {
    authorization: `Bearer ${TOKEN}`,
    cookie: COOKIE,
    accept: '*/*',
    origin: 'https://valp.iiitb.net',
    referer: 'https://valp.iiitb.net/',
  };
}

/** Decode the payload segment of a JWT (no verification — inspection only). */
function decodeJwt(token: string): any {
  const payload = token.split('.')[1];
  const json = Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
  return JSON.parse(json);
}

test.describe('VALP — authentication & authorization (read-only)', () => {
  test.skip(!TOKEN, 'VALP_TOKEN not set in .env');

  // Positive / factual: the token we use is only a student token.
  test('T-V0: captured JWT grants only the "student" role', async () => {
    const claims = decodeJwt(TOKEN);
    const roles = claims?.resource_access?.['rasp-rbac-valp-client']?.roles ?? [];
    expect(roles).toContain('student');
    expect(roles).not.toContain('admin'); // we are NOT an admin
  });

  // Functional: the listing endpoint is reachable and returns data.
  test('T-V1: certificate listing (GET_ALL) is reachable', async () => {
    const ctx = await request.newContext();
    const res = await ctx.get(`${API}/certificate?queryId=GET_ALL`, { headers: authHeaders() });
    expect(res.status()).toBe(200);
    await ctx.dispose();
  });

  /**
   * Security test (BOLA / IDOR, read path) — SECURE EXPECTATION.
   *
   * A student token requests a document owned by another account, using the
   * client-supplied dmsRole=admin. The SECURE behaviour is denial (401/403).
   * Against the current server this returns 200 — so THIS TEST IS EXPECTED TO
   * FAIL, and that failure is exactly Finding V1 (the vulnerability). Re-run
   * after a fix and it should pass. Read-only: it only fetches a document.
   */
  test('T-V2: student must NOT read another account\'s certificate (expect denied)', async () => {
    test.skip(!TARGET_DOC, 'VALP_TARGET_DOC not set — cross-account read test skipped');
    const ctx = await request.newContext();
    const url =
      `${API}/certificate?document_id=${encodeURIComponent(TARGET_DOC)}` +
      `&queryId=GET_DOCUMENT&dmsRole=admin&user_id=${encodeURIComponent(TARGET_USER)}`;
    const res = await ctx.get(url, { headers: authHeaders() });
    // Secure expectation: access denied. (Currently fails => V1 confirmed.)
    expect([401, 403]).toContain(res.status());
    await ctx.dispose();
  });
});
