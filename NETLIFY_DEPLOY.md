# Netlify deployment

This repository contains the ELEVORA AI React/Vite frontend. Netlify serves the frontend and handles `/api/v1/ask` and `/api/v1/knowledge` with Netlify Functions.

## Build settings
- Base directory: repository root
- Build command: `npm run build`
- Publish directory: `dist`
- Node.js: 22 (configured in `netlify.toml`)

Netlify secrets scanning skips only `ENABLE_WEB_SEARCH`, a non-secret feature flag that caused false positives. Credential scanning remains enabled.

The `/api/*` fallback in `netlify.toml` still proxies older endpoints to the existing AppDeploy backend.

## Deploy
Import `rafianoor213/ELEVORA-APP` from GitHub in Netlify and deploy the `main` branch. Future commits to `main` will trigger deploys automatically.
