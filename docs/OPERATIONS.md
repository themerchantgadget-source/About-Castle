docs/OPERATIONS.md

### Redis idempotency migration

If you plan to migrate the demo file-backed idempotency store to Redis, follow these steps:

1. Provision a Redis instance and set `REDIS_URL` in the environment.
2. Verify that your application can connect to Redis: run `node -e "require('ioredis')(process.env.REDIS_URL).ping().then(console.log)"`.
3. Run the migration script locally: `npm run migrate-idempotency` (this reads .data/idempotency.json and writes keys to Redis, then archives the original file).
4. Enable Redis adapter in production by setting `REDIS_URL`. The app automatically selects Redis if reachable.

Rollback:
- If migration fails, restore archived file from `.data/archived-idempotency-<ts>.json`.
- The wrapper idempotency adapter falls back to file-backed store if Redis is unreachable.
