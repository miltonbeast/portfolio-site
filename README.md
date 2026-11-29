# portfolio-site

The living CV and project portfolio at **[martyneast.co.uk](https://martyneast.co.uk)**.

## Overview

A static site built with [Astro](https://astro.build) and hosted on Azure Static Web Apps (Free plan). It introduces me, my skills and experience, and links to case studies and live demos of my projects, each of which is hosted and deployed independently.

## Repository layout

| Path | Contents |
| :-- | :-- |
| `src/` | Site source (pages, layouts, components) |
| `public/` | Static files copied as is, including `staticwebapp.config.json` |
| `src/data/profile.ts` | My details: headline, about, skills, experience, links. Empty fields are hidden |
| `src/content/projects/` | One Markdown case study per project, checked against a schema at build time |
| `infra/foundation/` | Subscription level Bicep: resource groups, budget, tag policy |
| `infra/portfolio/` | Static Web App, Azure DNS zone and records, plus the domain binding script |
| `docs/standards.md` | Naming, tagging and resource group standards for the whole estate |
| `.github/workflows/` | CI on every pull request, deployment to Azure on merge to `main`, uptime checks |

## Local development

Requires Node.js 22 or later.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

## Deployment

1. Pull requests run `ci.yml`: type check and build the site, build and lint the Bicep, check the shell scripts.
2. Merging to `main` runs `deploy.yml`, which uploads `dist/` to Azure Static Web Apps.
3. `uptime.yml` checks the live site every 30 minutes and opens a GitHub issue if anything fails.

| Setting | Type | Purpose |
| :-- | :-- | :-- |
| `AZURE_STATIC_WEB_APPS_API_TOKEN` | Secret | Deployment token for `swa-portfolio-prod` |
| `DEPLOY_ENABLED` | Variable | `true` turns on deployment |
| `MONITOR_ENABLED` | Variable | `true` turns on the uptime check |

First time setup is in [docs/phase2-go-live.md](docs/phase2-go-live.md).

## Adding a project

Add `src/content/projects/<slug>.md` with the front matter used in `portfolio-site.md`. The slug becomes the URL (`/projects/<slug>`) and should match the project's subdomain and Azure `project` tag. Set `draft: true` to keep it off the site while writing.

## Hosting and DNS

| Host | Points to |
| :-- | :-- |
| `martyneast.co.uk` | This site |
| `www.martyneast.co.uk` | Redirects to the apex |
| `<project>.martyneast.co.uk` | Individual project front ends (separate repositories) |

## Security

- No secrets in this repository. Deployment uses a GitHub Actions secret.
- Security headers, including a strict content security policy, are set in `public/staticwebapp.config.json`. The site ships no JavaScript.
- Dependabot keeps npm packages and Actions up to date.

## Cost model

Azure Static Web Apps Free: £0 a month. Azure DNS zone: about £0.40 a month. Uptime checks run free on GitHub Actions. The subscription has a £10 monthly budget with email alerts (see `infra/foundation`).

## Ownership

Personal project. Built and run entirely on personally owned accounts, with no employer resources.
