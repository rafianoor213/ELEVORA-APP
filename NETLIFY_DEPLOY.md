# Netlify deployment

This repository contains the redesigned ELEVORA AI React/Vite frontend. Netlify serves the frontend while the AI API remains on the existing AppDeploy backend.

## Build settings
- Base directory: repository root
- Build command: `npm run build`
- Publish directory: `dist`
- Node.js: 22 (configured in `netlify.toml`)

Netlify secret scanning stays enabled. Only `ENABLE_WEB_SEARCH`, a non-secret feature toggle, is excluded from value matching because its value can also appear in ordinary source code. Do not add API keys or tokens to this exclusion.

The `/api/*` rewrite in `netlify.toml` proxies AI requests to the existing AppDeploy backend. Keep that backend deployed for AI advisor and project-feedback features.

## Deploy
Import `rafianoor213/ELEVORA-APP` from GitHub in Netlify and deploy the `main` branch. Future commits to `main` will trigger deploys automatically.
