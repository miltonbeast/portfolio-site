# Foundation infrastructure

Subscription level setup for the personal Azure estate. Deploy once after the subscription exists, and again whenever these standards change.

## What it creates

| Item | Name | Notes |
| :-- | :-- | :-- |
| Resource group | `rg-portfolio-prod` | Portfolio Static Web App goes here in Phase 2 |
| Resource group | `rg-shared-prod` | Shared Log Analytics or registry, only if needed |
| Resource group | `rg-sandbox` | Throwaway experiments |
| Budget | `budget-subscription-monthly` | £10 a month, emails at 50%, 80%, 100% actual and 100% forecast |
| Policy (x5) | `pa-require-tag-*` | Blocks resource groups missing any of the five standard tags |
| Policy (x5) | `pa-inherit-tag-*` | Copies the resource group's tags onto resources that lack them |

All of these cost nothing to run.

## Prerequisites

- Azure CLI 2.53 or later (`az version`), which includes Bicep. Run `az bicep upgrade` once.
- Signed in with your personal Microsoft account: `az login`, then `az account set --subscription "<your personal subscription>"`.

## Deploy

```bash
cd infra/foundation
EMPLOYER_DOMAINS="yourworkdomain.com" ./deploy-foundation.sh
```

The script shows who you are signed in as, refuses to run against an employer account, asks for the personal email address that budget alerts go to, previews the changes, then asks before deploying. The email is never written to the repo.

## Notes

- Budgets alert but never stop spend. Treat the first alert as a prompt to look in Cost Management.
- Some subscription offers (for example sponsorships) do not support budgets. Pay As You Go and the Azure free account do.
- To remove tag enforcement temporarily, redeploy with `enforceTags = false`. Existing assignments are not deleted by that alone; remove them with `az policy assignment delete --name pa-require-tag-<tag>`.
- Policy assignments can take up to 30 minutes to take effect after deployment.
