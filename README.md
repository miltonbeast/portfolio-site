# portfolio-site

The living CV and project portfolio at **[martyneast.co.uk](https://martyneast.co.uk)**.

## Overview

A static site built with [Astro](https://astro.build) and hosted on Azure Static Web Apps (Free plan). It introduces me, my skills and experience, and links to case studies and live demos of my projects, each of which is hosted and deployed independently.

## Repository layout

| Path | Contents |
| :-- | :-- |
| `src/` | Site source (pages, layouts, components) |
| `public/` | Static files copied as is, including `staticwebapp.config.json` |
| `infra/foundation/` | Subscription level Bicep: resource groups, budget, tag policy |
| `docs/standards.md` | Naming, tagging and resource group standards for the whole estate |
| `.github/workflows/` | CI on every pull request, deployment to Azure on merge to `main` |

## Local development

Requires Node.js 22 or later.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

## Deployment

1. Pull requests run `ci.yml` (install and build).
2. Merging to `main` runs `deploy.yml`, which uploads `dist/` to Azure Static Web Apps.

Deployment is switched off until Phase 2. To enable it, create the Static Web App, save its deployment token as the repository secret `AZURE_STATIC_WEB_APPS_API_TOKEN`, and set the repository variable `DEPLOY_ENABLED` to `true`.

## Hosting and DNS

| Host | Points to |
| :-- | :-- |
| `martyneast.co.uk` | This site |
| `www.martyneast.co.uk` | Redirects to the apex |
| `<project>.martyneast.co.uk` | Individual project front ends (separate repositories) |

## Security

- No secrets in this repository. Deployment uses a GitHub Actions secret.
- Security headers are set in `public/staticwebapp.config.json`.
- Dependabot keeps npm packages and Actions up to date.

## Cost model

Azure Static Web Apps Free: £0 a month. The subscription has a £10 monthly budget with email alerts (see `infra/foundation`).

## Ownership

Personal project. Built and run entirely on personally owned accounts, with no employer resources.
