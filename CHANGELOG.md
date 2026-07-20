# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added

- RRR-only public payment config built around `key`, `rrr`, and optional `transactionId`
- React button component `RemitaPayButton` with loading/disabled state management
- React hook `useRemitaInline` with `pay()`, `isLoading`, `error`, and `reset()`
- Payment orchestration service `startRemitaPayment` with `autoOpen` support
- Script loader `loadRemitaScript` with single-flight caching, timeout, and CSP nonce support
- Engine wrapper `initRemitaEngine` / `getRemitaEngine` with typed session contract
- Runtime validation `validatePaymentConfig` for the RRR flow
- Error hierarchy: `RemitaError`, `ValidationError`, `ScriptLoadError`, `EngineError`
- Full TypeScript types exported from package root
- Vitest test suite covering all public modules (20 tests, 6 files)
- Dual ESM + CJS build via tsup with declaration files and source maps

### Changed

- Removed the earlier standard checkout-style public API in favor of an RRR-only payment flow
- Updated the dev playground to use only RRR-based payments
- Normalized engine payload generation so the library always injects `processRrr: true` and the `rrr` custom field internally

---

## [0.1.0] - 2026-07-18

_Initial release — project scaffolding, build pipeline, and type system._

### Added

- `package.json` with dual-format exports, peer dependency on React ≥18, MIT license
- `tsup.config.ts` for ESM + CJS + DTS output
- `tsconfig.json` targeting ES2020 with strict mode and bundler module resolution
- Core type definitions: `RemitaPaymentConfig`, `RemitaSuccessfulPayment`, `RemitaPaymentError`, `RemitaEngine`, `RemitaEngineSession`
- `src/core/constant.ts` with canonical Remita script URL and engine global name
- `src/utils/errors.ts` with base error classes
- `src/utils/once.ts` for single-flight promise management

[Unreleased]: https://github.com/your-org/remita-inline/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/your-org/remita-inline/releases/tag/v0.1.0
