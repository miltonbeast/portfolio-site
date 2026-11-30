# Portfolio hosting and DNS

Everything that serves martyneast.co.uk, in `rg-portfolio-prod`. Deploy after `infra/foundation`.

## What it creates

| Item | Name | Notes |
| :-- | :-- | :-- |
| Static Web App | `swa-portfolio-prod` | Free plan, East US 2 (change with `SWA_LOCATION`). Visitors are served from a global edge network, so the region does not affect speed in the UK |
| DNS zone | `martyneast.co.uk` | 123-reg's nameservers are switched to point here |
| A record (alias) | `@` | Follows the Static Web App, so there is no IP address to maintain |
| CNAME | `www` | Points at the Static Web App's default hostname, then redirects to the apex |
| TXT | `@` | SPF `v=spf1 -all` (this domain sends no email) and the apex validation token |
| MX | `@` | `mx1.improvmx.com` (10) and `mx2.improvmx.com` (20): ImprovMX forwards `hello@` to a private inbox, which is set in ImprovMX only |
| TXT | `_dmarc` | DMARC `p=reject`, so spoofed mail claiming to be from the domain is rejected |

Running cost: about £0.40 a month for the DNS zone. The Static Web App Free plan is £0.

## Deploy

From Git Bash, in the repository:

```bash
cd infra/portfolio
EMPLOYER_DOMAINS="yourworkdomain.com" ./deploy-portfolio.sh
```

The script is safe to run as often as you like. Each run:

1. Checks you are signed in to your personal subscription and asks you to confirm.
2. Previews the changes (what-if) and asks before deploying.
3. Checks whether the internet sees Azure's nameservers for the domain.
   * Not yet: prints the four nameservers to enter at 123-reg and stops.
   * Yes: binds `www` and the apex as custom domains, publishes the apex validation token and waits for Azure to issue certificates.
4. Offers to copy the GitHub deployment token to your clipboard (it is never printed).

## Why some steps are not in Bicep

Azure validates a custom domain by looking it up on the public internet, which only works after the nameserver switch. Binding the domains therefore happens in the script, after a DNS check, rather than in the template. The apex validation token is still written to DNS by Bicep, and the script passes the current token in on every run so a redeploy never removes it.

Setting the apex as the **default domain** (so `www` and the `azurestaticapps.net` address redirect to it) is a portal only setting today: Static Web App > Custom domains > select `martyneast.co.uk` > Set default.

## Remove

Deleting the Static Web App takes the site offline. Deleting the DNS zone breaks the domain until the nameservers at 123-reg are changed back. Neither affects any other project.
