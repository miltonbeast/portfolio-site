# Phase 2: go live checklist

Getting martyneast.co.uk live. Steps marked **you** need your accounts; everything else is in this repository. Expect about 30 minutes of hands on time, plus waiting for DNS.

## 1. Merge the Phase 2 pull request (you)

The site, infrastructure and workflows arrive in one pull request. Merging it does not deploy anything yet, because `DEPLOY_ENABLED` is not set.

Then update your local copy in Git Bash:

```bash
cd ~/portfolio-site
git checkout main && git pull
```

## 2. Create the Static Web App and DNS zone (you)

```bash
az login                                   # personal account
az account set --subscription "sub-personal-prod"
cd infra/portfolio
EMPLOYER_DOMAINS="yourworkdomain.com" ./deploy-portfolio.sh
```

Type `personal`, check the what-if preview (one Static Web App, one DNS zone, four records), then `y`. Answer `y` when it offers to copy the deployment token to your clipboard; you need it in step 3. The script ends by printing four nameservers like `ns1-01.azure-dns.com`.

## 3. Turn on deployments (you)

With the token on your clipboard from step 2 (or from the Azure portal at https://portal.azure.com: search for `swa-portfolio-prod`, then Overview > Manage deployment token), go to GitHub [Settings > Secrets and variables > Actions](https://github.com/miltonbeast/portfolio-site/settings/secrets/actions):

1. **Secrets** tab > New repository secret: `AZURE_STATIC_WEB_APPS_API_TOKEN`, paste the token.
2. **Variables** tab > New repository variable: `DEPLOY_ENABLED` = `true`.
3. Actions > Deploy > Run workflow.

When it finishes, the site is live at the `*.azurestaticapps.net` address the script printed. Have a look before the domain points at it.

## 4. Switch the nameservers at 123-reg (you)

1. Sign in to 123-reg > Control panel > `martyneast.co.uk` > Manage DNS (or Manage domain) > **Nameservers**.
2. Choose custom nameservers and replace the existing ones with the four Azure nameservers, exactly as printed, without a trailing dot.
3. Save.

There is no email on the domain, so nothing else moves with it. The change usually shows within an hour, occasionally up to 48.

## 5. Bind the domain (you)

Once some time has passed, run the script again:

```bash
cd ~/portfolio-site/infra/portfolio && ./deploy-portfolio.sh
```

If the nameservers have not propagated it says so and stops; try again later. Otherwise it binds `www`, then the apex, and waits while Azure validates the domain and issues certificates (usually 5 to 20 minutes, sometimes up to an hour).

## 6. Make the apex the default domain (you)

Azure portal > `swa-portfolio-prod` > Custom domains > select `martyneast.co.uk` > **Set default**. From then on `www.martyneast.co.uk` and the `azurestaticapps.net` address redirect to `https://martyneast.co.uk`.

## 7. Switch on uptime monitoring (you)

GitHub > Settings > Secrets and variables > Actions > Variables: `MONITOR_ENABLED` = `true`. Then Actions > Uptime > Run workflow, and check it passes. From then on it runs every 30 minutes and opens an issue (which emails you) if anything breaks.

## 8. Check

- [ ] https://martyneast.co.uk loads with a padlock
- [ ] https://www.martyneast.co.uk redirects to https://martyneast.co.uk
- [ ] http://martyneast.co.uk redirects to https
- [ ] https://martyneast.co.uk/nope shows the custom 404 page
- [ ] [securityheaders.com](https://securityheaders.com/?q=martyneast.co.uk) grades A or better
- [ ] The Uptime workflow passes

## 9. Fill in your details

Edit `src/data/profile.ts` on a branch and open a pull request. Empty fields stay hidden, so you can add things gradually: experience, qualifications, LinkedIn, location and a public email address. New projects are one Markdown file each in `src/content/projects/`, using `portfolio-site.md` as the template.
