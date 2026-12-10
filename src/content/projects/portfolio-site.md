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
diagram:
  title: How this site works
  intro: Three layers sit under every page you read here. The top one is what you see. Underneath it is the machinery that builds, ships and watches the site, and under that are the foundations that give it an address and keep it secure, tidy and cheap.
  layers:
    - id: experience
      name: What you see
      role: The surface
      plain: Fast, simple pages at martyneast.co.uk, served from data centres close to wherever you are, over a secure connection.
      technical: Prebuilt static HTML and CSS from Astro, served by Azure Static Web Apps on the Free plan from a global edge network, with managed TLS certificates and strict response headers.
      items:
        - id: site
          label: martyneast.co.uk
          detail: Astro pages built ahead of time, with no server code and only a little JavaScript for diagrams like this one.
          col: 1
          row: 1
        - id: swa
          label: Static Web Apps
          detail: Azure Static Web Apps, Free plan. Global edge, custom domains for the apex and www, certificates renewed automatically.
          col: 2
          row: 1
        - id: headers
          label: Security headers
          detail: HSTS, a content security policy that allows only the site's own scripts and styles, and X-Frame-Options DENY.
          col: 3
          row: 1
    - id: delivery
      name: How it gets there
      role: The systems
      plain: Every change goes through a review, gets built and checked automatically, and only then goes live. A robot checks every half hour that the site is still up and tells me if it isn't.
      technical: Pull requests into a protected main branch, a CI build on every change, a deploy workflow on every merge, and a scheduled uptime check, all on GitHub Actions.
      items:
        - id: uptime
          label: Uptime check
          detail: A scheduled workflow every 30 minutes tests HTTPS, the www and HTTP redirects and certificate expiry, and opens an issue on failure.
          col: 1
          row: 1
        - id: actions
          label: GitHub Actions
          detail: Builds and type checks every pull request; on merge to main, builds and uploads the site with a scoped deployment token.
          col: 2
          row: 1
        - id: repo
          label: Pull requests
          detail: A ruleset on main requires a pull request and a passing build and blocks force pushes. Dependabot and secret scanning are on.
          col: 3
          row: 1
    - id: foundations
      name: What holds it up
      role: The foundations
      plain: The things nobody sees. The web address, the blueprints that rebuild everything from scratch, and the spending limits and rules that stop it costing money or getting messy.
      technical: Azure DNS for the zone, Bicep for every resource, and subscription level governance through a tag policy and a monthly budget with alerts.
      items:
        - id: dns
          label: Azure DNS
          detail: The zone for martyneast.co.uk, delegated from 123-reg. Apex alias and www CNAME, plus SPF and DMARC records that reject spoofed email.
          col: 1
          row: 1
        - id: bicep
          label: Bicep templates
          detail: Infrastructure as code for the Static Web App and DNS zone, applied by a script that shows a what-if preview first.
          col: 2
          row: 1
        - id: governance
          label: Budget and policy
          detail: A £10 monthly budget alerting at 50%, 80% and 100%, and an Azure Policy that blocks resource groups without the standard tags.
          col: 3
          row: 1
  links:
    - from: dns
      to: site
      label: alias records point the address at the web app, so visitors reach the right place.
    - from: bicep
      to: swa
      label: the web app and its custom domains are defined in code, not clicked together by hand.
    - from: uptime
      to: site
      label: checks every 30 minutes that the address answers and the certificate is valid.
    - from: actions
      to: swa
      label: every merge to main is built and uploaded automatically.
    - from: repo
      to: headers
      label: headers live in the repository, so changing them takes a reviewed pull request.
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

## How AI built it

I built this site, and everything on it, with Claude Code as my engineering partner. The way it works is the same way I would run AI assisted delivery in a team:

1. **I set the goal and the rules.** Written standards in the repository cover naming, tagging, access, budgets and policy, so the AI works inside the same constraints every time.
2. **AI drafts the change on its own branch** and opens a pull request that explains what it did and why.
3. **An automated build checks it.** The typed content schema, the Astro build and the workflow all have to pass before a merge is possible.
4. **I review and decide.** Nothing reaches `main`, and so nothing goes live, without my review and merge.
5. **Infrastructure changes are previewed.** A what-if shows exactly what will change in Azure before I approve it.

The result is speed without losing control: features like the exploded layer diagram, the private demo access model and the Firebird concept each went from an idea to live in a day or two, with a full audit trail in the pull request history.

## Limitations

- The Free plan allows two custom domains per app, which is exactly the apex and `www`.
- There is no server side code, so anything dynamic belongs to a project with its own API.
- Scheduled GitHub workflows pause after 60 days without repository activity, so the uptime check needs a commit at least every couple of months.

## Future improvements

- Pull request preview environments.
- Deploy from GitHub with OpenID Connect and a resource group scoped identity instead of a deployment token.
- A small public status page at `status.martyneast.co.uk` covering every live project.
