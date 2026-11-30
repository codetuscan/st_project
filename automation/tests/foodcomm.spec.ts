import { test, expect, request } from '@playwright/test';

/**
 * FoodComm portal — small, simple suite.
 *
 * One safe functional (read) test that passes, plus the rating-range bug (F1).
 * The F1 test performs a WRITE to live data, so it is guarded: it only runs when
 * RUN_DESTRUCTIVE=1 is set, and should be pointed at an inert item
 * (FOODCOMM_ITEM_ID — a past-day item with no real ratings). A normal
 * `npx playwright test` run is therefore read-only and safe.
 *
 * Paste a fresh user JWT into .env as FOODCOMM_TOKEN before running.
 */

const BASE = 'https://foodcommittee.iiitb.ac.in/api';
// Accept the token with or without a leading "Bearer " prefix.
const TOKEN = (process.env.FOODCOMM_TOKEN || '').replace(/^Bearer\s+/i, '');
const MEAL_ID = process.env.FOODCOMM_MEAL_ID || ''; // URL path = the MEAL id
const ITEM_ID = process.env.FOODCOMM_ITEM_ID || ''; // itemId inside the body
const DESTRUCTIVE = process.env.RUN_DESTRUCTIVE === '1';

function authHeaders() {
  return { authorization: `Bearer ${TOKEN}`, accept: '*/*' };
}

test.describe('FoodComm — functional & input validation', () => {
  test.skip(!TOKEN, 'FOODCOMM_TOKEN not set in .env');

  // Functional (safe, read-only): the menu endpoint responds.
  test('T-F1: menu endpoint is reachable', async () => {
    const ctx = await request.newContext();
    const res = await ctx.get(`${BASE}/user/menu`, { headers: authHeaders() });
    expect(res.status()).toBe(200);
    await ctx.dispose();
  });

  /**
   * Security test (value-level bypass) — SECURE EXPECTATION.
   *
   * The UI limits ratings to 1..5. We submit 1000000. The SECURE behaviour is
   * rejection (400). Against the current server this returns 200 "Rating updated
   * successfully" — so THIS TEST IS EXPECTED TO FAIL, which is Finding F1.
   * Guarded: writes to live data, so only runs with RUN_DESTRUCTIVE=1 against an
   * inert FOODCOMM_ITEM_ID.
   */
  test('T-F2: server must reject out-of-range rating 1000000 (expect 400)', async () => {
    test.skip(test.info().project.name !== 'chromium', 'destructive write runs once (chromium only)');
    test.skip(!DESTRUCTIVE, 'destructive write disabled — set RUN_DESTRUCTIVE=1 to run');
    test.skip(!MEAL_ID || !ITEM_ID, 'FOODCOMM_MEAL_ID / FOODCOMM_ITEM_ID (an inert item) not set');
    const ctx = await request.newContext();
    // Correct request shape: PUT /user/rating/<MEAL_ID>, body { Rating: [ {itemId, rating} ] }.
    const res = await ctx.put(`${BASE}/user/rating/${MEAL_ID}`, {
      headers: { ...authHeaders(), 'content-type': 'application/json' },
      data: { Rating: [{ itemId: ITEM_ID, rating: 1000000 }] },
    });
    // Secure expectation: rejected (400). A 200 means the out-of-range value was
    // accepted => Finding F1. The test therefore fails while the bug is present.
    expect(res.status()).toBe(400);
    await ctx.dispose();
  });
});
