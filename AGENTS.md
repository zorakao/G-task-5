# Code Aquarium — Public Contributor Guide

## Goal
Maintain the local-first, read-only public GitHub aquarium.
Preserve existing game rules, data consistency and visual behavior.

## Commands
- Node.js24 and npm11; install exact dependencies with npm ci.
- npm run dev; npm run build; npm run preview.
- npm run typecheck; npm run lint; npm run test; npm run test:e2e.
- python3 scripts/validate-public.py checks the public file boundary.

## Safety
- Never print, log or write tokens, API keys or passwords.
- Keep secrets in .env or the system keychain; .env must be ignored.
- Other tools' settings or login data are read-only and are not used here.
- Runtime network is anonymous HTTPS GET api.github.com only.
- Do not interpolate external input into shell commands.
- Do not change permissions, publish or deploy without explicit authorization.
- Keep generated output under ignored artifacts; never add raw user profiles.

## Verification
- Read README and docs before making a change.
- Run the checks relevant to the change; do not fabricate results.
- Fixture tests use isolated browser contexts, never the user's browser data.
- Distinguish automated, manual, blocked and untested results.
- No new dependencies, game rules or database schema without approval.
