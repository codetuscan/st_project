# Postman Collection — VALP & FoodComm

All requests used during testing, as a Postman collection. Tokens and IDs are
**collection/environment variables only** — no secrets are stored in this folder.

## Setup
1. Import `CSE731-security-testing.postman_collection.json` into Postman.
2. Copy `local.postman_environment.example.json` → `local.postman_environment.json`
   (gitignored) and fill in your own tokens/IDs, or add them directly as a local
   environment in the Postman app (not synced/committed).
3. Select that environment, then run requests individually.

## Notes
- **VALP → Certificate MODIFY**, **Program Registration → Register/Drop**: state-changing
  write requests. Build their base64 `resource` value yourself before sending; do not run
  them in bulk via the Collection Runner.
- **FoodComm → Rating (out-of-range)**: writes to a live item. Point `foodcomm_meal_id` /
  `foodcomm_item_id` at an inert item (0 prior ratings) before sending.
- The read-only requests (`GET_ALL`, `GET_DOCUMENT`, menu) are safe to run freely.
