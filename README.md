# About Market — iPhone Store (Production-Grade Demo)

This commit scaffolds a production-oriented Next.js + TypeScript + Tailwind project implementing a data-driven iPhone storefront experience.

Resilience & Hardening Highlights:
- API routes validate method and return versioned, deterministic payloads.
- Client fetch uses exponential backoff for transient network failures.
- Zustand store uses persisted storage with a versioned key for safe migrations.
- Add-to-cart operations include validation and visible error handling.
- Observability: console-level structured logging on errors. Further telemetry hooks can be added to /src/lib/telemetry.

To run locally:
- npm install
- npm run dev

