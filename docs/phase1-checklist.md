# Phase 1 Checklist: your hands only

These are the Phase 1 steps that need you personally (accounts, billing, domain). Everything else is already built and waiting in [portfolio-site](portfolio-site/). Work top to bottom; each step takes 5 to 15 minutes.

Use a personal device and browser profile that is **not** signed in to anything from your employer. A private browsing window is the simplest way.

## 1. Personal Microsoft account

- [ ] Go to https://signup.live.com and create (or reuse) a personal Microsoft account using a personal email address.
- [ ] Turn on two step verification: https://account.microsoft.com/security
- [ ] Save recovery codes somewhere safe (password manager).

Check: the account's email must not be on your employer's domain, and it must never have been added as a guest to your employer's tenant.

## 2. Azure subscription (you have none yet)

- [ ] Go to https://azure.microsoft.com/free and choose **Start free**, signing in with the personal account from step 1.
- [ ] Verify with a personal phone number and a personal payment card. The card is only for identity checks; the free account will not charge it.
- [ ] You get US$200 credit (about £150) for 30 days, plus some services free for 12 months. While it is a free account a **spending limit** is on, so you cannot be charged by accident.
- [ ] Before the 30 days end, upgrade to **Pay As You Go** from the banner in the portal (or **Subscriptions > your subscription > Upgrade**). Upgrading removes the spending limit, so make sure the budget from step 3 is deployed first. Everything in this project is designed to cost close to £0 a month.
- [ ] In the portal (https://portal.azure.com), open **Subscriptions** and rename the subscription to `sub-personal-prod`.

## 3. Billing alerts and budget

The Bicep in `portfolio-site/infra/foundation` creates the budget, resource groups and tag policies in one go.

- [ ] Install the Azure CLI: https://learn.microsoft.com/cli/azure/install-azure-cli, then run `az bicep upgrade`.
- [ ] `az login` with the personal account, then `az account set --subscription sub-personal-prod`.
- [ ] Edit `infra/foundation/main.bicepparam` and replace `REPLACE_WITH_PERSONAL_EMAIL` with your personal email.
- [ ] Run:
  ```bash
  cd portfolio-site/infra/foundation
  EMPLOYER_DOMAINS="yourworkdomain.com" ./deploy-foundation.sh
  ```
- [ ] Confirm the three resource groups show in the portal with their tags, and the budget `budget-subscription-monthly` shows under **Cost Management > Budgets**.
- [ ] Optional but recommended: in **Cost Management > Cost alerts**, also turn on **anomaly alerts** for the subscription (portal only).

## 4. GitHub

- [ ] Confirm two factor authentication is on for **miltonbeast**: https://github.com/settings/security
- [x] Create an empty repository named **portfolio-site**.
- [ ] Turn on **Secret scanning** and **Push protection**: repository **Settings > Code security**.
- [x] Connect GitHub to Claude.
- [x] Repository created and skeleton pushed (29 November 2026).
- [ ] After the first push, protect `main`: **Settings > Branches > Add rule**, require a pull request and the `CI / build` status check.

## 5. Domain ready for DNS (123-reg, currently parked)

- [ ] Log in to 123-reg and confirm: you are the registrant, auto renew is on, and the expiry date is at least a year away.
- [ ] Confirm the contact email on the domain is personal, not work.
- [ ] Turn off any 123-reg parking page or web forwarding on the domain so it does not clash later.
- [ ] Nothing else uses the domain (no hosting, no email), so there is nothing to protect when DNS changes.
- [ ] Do **not** change nameservers yet. In Phase 2 I will create an Azure DNS zone (about £0.40 a month) and give you the four Azure nameservers to enter at 123-reg under **Manage DNS > Nameservers**. Azure DNS is recommended because 123-reg's own DNS cannot point the bare `martyneast.co.uk` at a Static Web App cleanly, and it keeps all DNS in the same IaC as everything else.

## 6. Tell me

Reply in the thread with:

1. Azure: subscription created and foundation deployed (or tell me where you got stuck).
2. Domain: 123-reg checks done.

That is everything Phase 2 needs.
