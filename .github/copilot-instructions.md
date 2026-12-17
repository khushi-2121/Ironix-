# IRONIX TECHNOLOGY project instructions

## Project overview

- This repository is a MERN application: React 18 + Vite frontend, Express + Mongoose backend.
- Keep the existing IRONIX branding, colors, cinematic intro, page transitions, and animations intact unless the task explicitly asks to change them.
- Prefer the existing structure over broad file moves or new abstraction layers. Do not create empty folders or placeholder files.

## Frontend

- Pages live in `frontend/src/pages`; shared UI is in `frontend/src/components`; application layout and route definitions are in `frontend/src/layouts` and `frontend/src/routes`.
- Keep API transport centralized in `frontend/src/services/api.js` and feature request wrappers in `frontend/src/services/index.js`. Do not add direct `fetch`/Axios calls in page components for app APIs.
- Use the relative `/api` base URL by default. Do not hardcode a production host or expose backend secrets through `VITE_*` variables.
- Preserve React Router routes, shared contexts, and current form validation/state patterns. Update direct callers when changing a service or response shape.
- Keep static assets imported from `frontend/src/assets` or served from `frontend/public`; verify paths and production builds after changing assets.

## Backend

- Keep the MVC separation: Mongoose schemas in `backend/models`, HTTP endpoint composition in `backend/routes`, request/business logic in `backend/controllers`, reusable request concerns in `backend/middleware`, and external integrations in `backend/services`.
- `backend/app.js` configures Express and routes. `backend/server.js` owns database connection, startup, and shutdown. Keep database configuration in `backend/config/db.js`.
- Wrap asynchronous controller handlers with `backend/utils/asyncHandler.js`; report expected HTTP errors with `backend/utils/ApiError.js`. Do not swallow operational failures or return success-shaped fallbacks.
- Keep public registration limited to candidate/employer roles; admin operations must remain protected by authentication and role checks.
- Resume uploads must pass through `backend/middleware/upload.js` and `backend/services/uploadService.js`. Production storage uses Cloudinary; do not reintroduce ephemeral local-disk storage for production.
- Preserve API paths and JSON response contracts unless the task explicitly changes them; update frontend services and documentation together when they do change.

## Configuration and security

- Add only variables the application actually uses to `.env.example` files. Never read, print, commit, or copy real `.env` values into source or docs.
- Secrets belong in local ignored `.env` files or the hosting provider's secret environment configuration. Never put secrets in frontend code.
- Keep production CORS, Helmet, rate limits, validation, password hashing, and role authorization enabled.
- Avoid predictable seed credentials. Configure seed admin credentials through environment variables and never allow public admin registration.

## Dependencies and validation

- Use the existing package manager and scripts; update the appropriate lockfile when changing dependencies. Avoid adding dependencies when an existing package provides the needed capability.
- Before moving/removing files, search all imports and route/service references.
- Run `npm run build` for frontend changes. For backend changes, syntax-check affected files (or all backend JavaScript files) and run a focused smoke/test command. Run live MongoDB or third-party integration tests only when explicitly configured; report clearly when they were not run.
- Do not claim a test, integration, or deployment passed unless its command was actually run successfully.
- Root local development uses `npm run dev`; production build/start use `npm run build` and `npm start`.
