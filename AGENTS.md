# Repository Guidelines

## Project Structure & Module Organization

NestJS 11 API (`src/main.ts` → `src/app.module.ts`) using MongoDB/Mongoose, Redis (`ioredis`), Stripe, and Passport (JWT + Google/Facebook/LinkedIn OAuth). Global route prefix is `${API}/${API_VERSION}` (from env), and Swagger UI is served at `/api-docs`.

Feature code lives under `src/Modules/<name>/`, each following the same layout: `*.controller.ts` → `*.service.ts` (business logic) → `repository/*.repository.ts` (all Mongoose/DB access), plus `dto/`, `entities/` (Mongoose schemas), and `Messages/` (success/error message constants). `src/Guards/` holds auth guards (`auth/`, `admin/`, `social/`) and the Passport session serializer. `src/Core/` holds cross-cutting pieces: `Constant/constant.constant.ts` (typed `process.env` accessors — add new env vars here), `Exceptions/error.exception.ts` (global `ValidationExceptionFilter`), `Error/error-exception.error.ts` (`CustomExceptionFilter`, an `HttpException` wrapper taking `message`, `status`, and offending `fields[]`), and `validation/` (custom `class-validator` decorators).

Classes are exported as `export default class X { }` throughout — follow this pattern for new controllers/services/repositories rather than named exports.

## Build, Test, and Development Commands

- `npm run start:dev` — run with watch mode (requires a `.env`; see `src/Core/Constant/constant.constant.ts` for required vars).
- `npm run build` — compile via `nest build`.
- `docker-compose up redis mongo` — local Redis + MongoDB (plus `redis-commander` on :8081 and `mongo-express` on :8082); the `app` service is commented out.
- `npm run lint` — `eslint --fix` over `src`, `test` (note: no committed ESLint config file exists yet in this repo).
- `npm run format` — Prettier (`.prettierrc`: single quotes, trailing commas everywhere).

## Testing Guidelines

Jest is configured in `package.json` (`rootDir: src`, spec pattern `*.spec.ts`) but no unit spec files exist yet under `src/Modules`. `test/app.e2e-spec.ts` is the only current test, run via `npm run test:e2e` (config: `test/jest-e2e.json`). Use `npm run test` for unit tests once added, `npm run test:cov` for coverage.

## Commit & Pull Request Guidelines

History shows short, lowercase, imperative commit subjects, sometimes bundling multiple related changes with commas (e.g. `add social media guards to register, rename customer module to user module and use repository to handle database functions`). No PR template is present in the repo.
