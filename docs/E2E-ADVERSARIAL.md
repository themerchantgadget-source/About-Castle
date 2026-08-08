### E2E Adversarial Testing Notes

This file documents the adversarial tests implemented under e2e/specs and how they map to the resilience requirements.

- network.spec.ts: simulates slow API responses to ensure client exponential backoff and UI loading states behave as expected.
- malformed.spec.ts: injects malformed API payload to ensure client falls back deterministically to the static fallback JSON.
- persistence.spec.ts: sets malformed localStorage and verifies the repair routine replaces corrupted state with a valid shape.
- retry-storm.spec.ts: issues concurrent checkout requests using the same idempotency key to verify server idempotency handling under concurrency.

Run these tests locally:
- Start the app: npm run dev
- In another terminal: npx playwright test

