---
title: This website
summary: A living CV on Azure Static Web Apps, deployed from GitHub with Bicep, governed by tag policy and a £10 budget, and costing nothing to host.
status: live
started: 2026-11-29
stack: [Astro, TypeScript, Azure Static Web Apps, Azure DNS, Azure Policy, Bicep, GitHub Actions]
links:
  repo: https://github.com/miltonbeast/portfolio-site
featured: true
order: 1
---

## Overview

martyneast.co.uk is the front door for everything else I build. It introduces me, lists my projects and links to a case study and, where there is one, a live demo for each. It is also a project in its own right: the hosting, DNS, governance and delivery pipeline are all defined in code in the same public repository.

## Problem statement

A CV says what someone has done. I wanted somewhere that shows it, with working systems a reader can open, source they can read and an honest account of the design decisions. It had to be permanently available, cheap enough to leave running for years, and completely separate from any employer's accounts or infrastructure.

## Architecture

![Architecture: GitHub Actions builds the Astro site and deploys it to Azure Static Web Apps; Azure DNS serves martyneast.co.uk and www; governance sits at subscription level.](/diagrams/portfolio-architecture.svg)

- **Hosting.** Azure Static Web Apps on the Free plan serves the prebuilt site from a global edge network, with managed TLS certificates for both custom domains.
- **DNS.** The domain is registered at 123-reg but its nameservers point to an Azure DNS zone, which lets the apex use an alias record that follows the Static Web App instead of a hard coded IP address. `www` redirects to the apex.
- **Email security.** The domain sends no email, so SPF (`-all`) and DMARC (`p=reject`) records tell receiving servers to reject anything that claims to come from it.
- **Projects.** Each project lives in its own repository and resource group on its own subdomain, so it can be paused or deleted without touching this site.

## Technology stack

| Layer | Choice | Why |
| --- | --- | --- |
| Site | Astro, static output | Ships plain HTML and CSS with no client side JavaScript |
| Content | Markdown with a typed schema | Adding a project is one file; the build fails on a malformed one |
| Hosting | Azure Static Web Apps, Free | Custom domains and certificates included at no cost |
| DNS | Azure DNS | Apex alias records and DNS managed in the same Bicep template |
| Infrastructure | Bicep | Azure native, readable, with what-if previews before every change |
| Delivery | GitHub Actions | Builds every pull request and deploys every merge to `main` |

## Deployment

1. Work happens on a short lived branch and arrives through a pull request.
2. A ruleset on `main` requires a pull request and a passing build. Force pushes are blocked.
3. Merging runs the deploy workflow, which builds the site and uploads it with a scoped deployment token held as a GitHub Actions secret.
4. Infrastructure changes run through a script that checks the signed in account is personal, shows a what-if preview and asks before applying anything.

## Security

- No secrets in the repository. Secret scanning and push protection are on.
- Strict response headers: HSTS, a content security policy that allows only the site's own scripts and styles, `X-Frame-Options: DENY` and a locked down permissions policy.
- Dependabot keeps npm packages and Actions current.

## Monitoring

A scheduled GitHub Actions job checks every 30 minutes that the site answers over HTTPS, that `www` and plain HTTP redirect correctly and that the certificate has at least three weeks left. A failure opens a GitHub issue, which emails me, and the issue closes itself when the site recovers.

## Cost model

| Item | Monthly cost |
| --- | --- |
| Static Web Apps, Free plan | £0 |
| Azure DNS zone and queries | About £0.40 |
| Uptime checks on GitHub Actions (public repository) | £0 |
| Domain at 123-reg | Billed yearly |

A subscription budget of £10 a month emails me at 50%, 80% and 100% of actual spend and when the forecast passes 100%. Azure Policy blocks any resource group without the five standard tags, so every pound is attributable to a project.

## Limitations

- The Free plan allows two custom domains per app, which is exactly the apex and `www`.
- There is no server side code, so anything dynamic belongs to a project with its own API.
- Scheduled GitHub workflows pause after 60 days without repository activity, so the uptime check needs a commit at least every couple of months.

## Future improvements

- Pull request preview environments.
- Deploy from GitHub with OpenID Connect and a resource group scoped identity instead of a deployment token.
- A small public status page at `status.martyneast.co.uk` covering every live project.
