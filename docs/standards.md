# Cloud Estate Standards

Naming, tagging and resource group standards for the martyneast.co.uk personal estate. These apply to every Azure resource, GitHub repository and DNS record created for the portfolio and its projects.

Owner: Martyn East
Status: v1.0, adopted in Phase 1 (29 November 2026)

## 1. Ground rules

1. **Personal only.** Every account, subscription, tenant, repository, domain and credential is personally owned. Nothing from an employer (Microsoft 365, Entra ID, Azure tenant, GitHub organisation, VPN, licences, laptops signed in with work identities) is used for any part of this estate.
2. **Synthetic data only.** Demos never contain real personal data.
3. **Everything is tagged.** Untagged resource groups are blocked by Azure Policy (see section 4.3).
4. **One resource group per project per environment.** Deleting the resource group removes the project completely and never touches the portfolio.
5. **Infrastructure as code first.** Bicep in each repository's `infra/` folder is the source of truth. Anything created by hand is tagged `managed-by = manual` and documented in that repository's README.
6. **No secrets in Git.** Secrets live in Azure Key Vault or GitHub Actions secrets. GitHub secret scanning and push protection are switched on for every repository.

## 2. Naming

### 2.1 General pattern

```
<type>-<workload>-<environment>[-<region>][-<instance>]
```

| Part | Rule | Examples |
| :-- | :-- | :-- |
| `type` | Abbreviation from the table in 2.2, based on the Microsoft Cloud Adoption Framework | `rg`, `swa`, `ca` |
| `workload` | Short lowercase project slug, letters and digits only, 3 to 12 characters | `portfolio`, `recipes`, `shared` |
| `environment` | `prod`, `dev` or `sbx` | `prod` |
| `region` | Only when a resource is deliberately pinned somewhere other than the default region | `weu` |
| `instance` | Two digit counter, only when more than one of the same thing exists | `01` |

Default region: **UK South (`uksouth`)**. Exception: Static Web Apps are only offered in a few regions (`westeurope`, `eastus2`, `centralus`, `westus2`, `eastasia`). West Europe refused new subscriptions in November 2026, so they use **East US 2 (`eastus2`)**. Only the control plane lives there; content is served from a global edge network. The resource group can still live in UK South.

### 2.2 Resource type abbreviations

| Resource | Abbreviation | Example |
| :-- | :-- | :-- |
| Resource group | `rg` | `rg-portfolio-prod` |
| Static Web App | `swa` | `swa-portfolio-prod` |
| Container Apps environment | `cae` | `cae-recipes-prod` |
| Container App | `ca` | `ca-recipes-api-prod` |
| Container registry | `cr` | `crmartyneastshared` (no hyphens allowed) |
| Key Vault | `kv` | `kv-recipes-prod` (max 24 characters, globally unique) |
| Storage account | `st` | `strecipesprod` (lowercase, no hyphens, max 24 characters, globally unique) |
| PostgreSQL Flexible Server | `psql` | `psql-recipes-prod` |
| Cosmos DB account | `cosmos` | `cosmos-recipes-prod` |
| Log Analytics workspace | `log` | `log-shared-prod` |
| Application Insights | `appi` | `appi-recipes-prod` |
| User assigned managed identity | `id` | `id-recipes-api-prod` |
| Budget | `budget` | `budget-subscription-monthly`, `budget-recipes-prod` |
| Action group | `ag` | `ag-cost-alerts` |
| Policy assignment | `pa` | `pa-require-tag-owner` |

If a globally unique name is taken, add a short suffix such as `me` (for Martyn East) before the environment, for example `kv-recipes-me-prod`.

### 2.3 Resource groups

| Resource group | Purpose | environment tag |
| :-- | :-- | :-- |
| `rg-portfolio-prod` | Portfolio Static Web App and anything that only exists for the portfolio | `prod` |
| `rg-shared-prod` | Genuinely shared resources only, such as a central Log Analytics workspace, a shared container registry, cost alert action group | `prod` |
| `rg-sandbox` | Short lived experiments. Anything in here can be deleted at any time without notice | `sbx` |
| `rg-<project>-prod` | One per live project: API, database, storage, monitoring, identity | `prod` |
| `rg-<project>-dev` | Only when a project genuinely needs a separate dev environment | `dev` |

The handover suggested `rg-shared-personal` and `rg-demo-projectname-prod`. They are simplified here to `rg-shared-prod` and `rg-<project>-prod` so every group follows the same pattern and tagging already makes the estate's personal ownership explicit.

### 2.4 GitHub repositories

All repositories live under the personal account **miltonbeast** (or a personal GitHub organisation owned by it, if one is created later).

| Repository | Purpose |
| :-- | :-- |
| `portfolio-site` | The live CV at martyneast.co.uk |
| `<project>-web` | Front end of a project, if it has one |
| `<project>-api` | Backend API of a project, including its `infra/` folder |
| `<project>` | A single repository is fine for small projects with both parts together |

Branch model: `main` is protected (pull request required, status checks must pass). Work happens on short lived feature branches.

### 2.5 DNS

| Record | Purpose |
| :-- | :-- |
| `martyneast.co.uk` | Portfolio (apex) |
| `www.martyneast.co.uk` | Redirect to apex |
| `<project>.martyneast.co.uk` | Project front end |
| `api.<project>.martyneast.co.uk` | Project API |
| `status.martyneast.co.uk` | Optional status page |

The project slug in DNS must match the `workload` part of the Azure names and the `project` tag.

## 3. Tagging

### 3.1 Required tags

Every resource group carries all five tags. Resources inside a group inherit them automatically through Azure Policy.

| Tag | Allowed values | Meaning |
| :-- | :-- | :-- |
| `owner` | `personal` | Confirms this is personal, not employer, estate |
| `environment` | `prod`, `dev`, `sbx` | Lifecycle stage |
| `project` | `portfolio`, `shared`, `sandbox`, or the project slug | Cost attribution |
| `cost-centre` | `personal-portfolio` | Groups all spend for Cost Management views |
| `managed-by` | `bicep`, `github-actions`, `manual` | How the resource is maintained |

Tag names are lowercase with hyphens. Values are lowercase.

### 3.2 Optional tags

| Tag | Example | Use |
| :-- | :-- | :-- |
| `repo` | `miltonbeast/portfolio-site` | Where the IaC lives |
| `expires` | `2026-12-31` | Required in practice for anything in `rg-sandbox` |
| `data-classification` | `synthetic` | Confirms demo data is not real |

## 4. Governance

### 4.1 Budgets and alerts

| Budget | Scope | Monthly amount | Alerts |
| :-- | :-- | :-- | :-- |
| `budget-subscription-monthly` | Whole subscription | £10 to start | 50%, 80%, 100% actual; 100% forecast |
| `budget-<project>-prod` | Project resource group | £5 to start | 80%, 100% actual |

The amount is a tripwire, not a cap. Azure budgets alert but do not stop spending. Increase only when a project justifies it.

### 4.2 Review cadence

| When | Check |
| :-- | :-- |
| Weekly for the first month, and the week after each new deployment | Cost Management, cost by `project` tag |
| Monthly | Azure Advisor, Defender for Cloud free recommendations, unused resources, `rg-sandbox` clear out |
| Each new project | README and case study follow the documentation standard in the handover (section 13) |

### 4.3 Policy

Assigned at subscription scope by `infra/foundation`:

- **Require a tag on resource groups** for each of the five required tags (deny).
- **Inherit a tag from the resource group if missing** for each of the five required tags (modify), so resources pick up tags without repeating them in every template.

### 4.4 Access

- The personal Microsoft account is the subscription Owner. Routine deployments use a GitHub Actions identity with OpenID Connect (no stored client secret) scoped to the relevant resource group only, with Contributor rather than Owner.
- Multi factor authentication is on for the Microsoft account and GitHub account.
- No shared or employer accounts are ever added to the subscription.
