#!/usr/bin/env bash
# Deploys the portfolio hosting and DNS (infra/portfolio/main.bicep) into
# rg-portfolio-prod, then binds martyneast.co.uk and www once the domain's
# nameservers point at Azure DNS. Safe to run again at any time.
#
# Usage:
#   ./deploy-portfolio.sh
#   EMPLOYER_DOMAINS="contoso.com" ./deploy-portfolio.sh
#   SWA_LOCATION=centralus ./deploy-portfolio.sh   # if a region refuses new customers
#
# Run 1: creates the Static Web App and DNS zone and prints the four Azure
#        nameservers to enter at 123-reg.
# Run 2 (after the nameserver switch has propagated): binds www and the
#        apex, waits for Azure to validate them and issue certificates.

set -euo pipefail

cd "$(dirname "$0")"
RG="rg-portfolio-prod"
SWA="swa-portfolio-prod"
DOMAIN="martyneast.co.uk"
WWW="www.$DOMAIN"
DEPLOYMENT_NAME="portfolio-$(date +%Y%m%d%H%M%S)"

say()  { printf '\n== %s\n' "$*"; }
fail() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }

command -v az >/dev/null || fail "Azure CLI not found. Install it: https://learn.microsoft.com/cli/azure/install-azure-cli"
command -v curl >/dev/null || fail "curl not found."
az account show >/dev/null 2>&1 || fail "Not signed in. Run: az login"

# ---------------------------------------------------------------- safety
USER_NAME=$(az account show --query user.name -o tsv)
SUB_NAME=$(az account show --query name -o tsv)
SUB_ID=$(az account show --query id -o tsv)
echo
echo "Signed in as : $USER_NAME"
echo "Subscription : $SUB_NAME ($SUB_ID)"
for domain in ${EMPLOYER_DOMAINS:-}; do
  [[ "${USER_NAME,,}" == *"@${domain,,}" ]] && fail "$USER_NAME is an employer account. Sign in with your personal Microsoft account."
done
read -r -p "Is this your PERSONAL subscription? Type 'personal' to continue: " answer
[[ "$answer" == "personal" ]] || { echo "Cancelled."; exit 1; }

az group show --name "$RG" >/dev/null 2>&1 || fail "$RG not found. Deploy infra/foundation first."

# ------------------------------------------------- keep the apex token
# Bicep owns the apex TXT record set, so the validation token must be
# passed in on every run or a redeploy would remove it.
find_apex_token() {
  local token=""
  if az staticwebapp show -n "$SWA" -g "$RG" >/dev/null 2>&1; then
    token=$(az staticwebapp hostname show -n "$SWA" -g "$RG" --hostname "$DOMAIN" \
      --query "validationToken || properties.validationToken" -o tsv 2>/dev/null || true)
  fi
  if [[ -z "$token" || "$token" == "None" ]]; then
    # Fall back to whatever non SPF value is already published.
    token=$(az network dns record-set txt show -g "$RG" -z "$DOMAIN" -n "@" \
      --query "TXTRecords[].value[] | [?!starts_with(@, 'v=spf1')] | [0]" -o tsv 2>/dev/null || true)
  fi
  [[ "$token" == "None" ]] && token=""
  printf '%s' "$token"
}

deploy() {
  local mode="$1"
  export APEX_VALIDATION_TOKEN
  APEX_VALIDATION_TOKEN=$(find_apex_token)
  if [[ "$mode" == "interactive" ]]; then
    say "Previewing changes (what-if)"
    if ! az deployment group what-if -g "$RG" --name "$DEPLOYMENT_NAME" \
      --template-file main.bicep --parameters main.bicepparam; then
      echo
      echo "If the error says the region is not accepting new customers, try another one:"
      echo "  SWA_LOCATION=centralus ./deploy-portfolio.sh   (or westus2, eastasia, westeurope)"
      exit 1
    fi
    read -r -p "Deploy these changes? (y/N) " go
    [[ "${go,,}" == "y" ]] || { echo "Cancelled."; exit 0; }
  fi
  say "Deploying"
  az deployment group create -g "$RG" --name "$DEPLOYMENT_NAME-$mode" \
    --template-file main.bicep --parameters main.bicepparam --output none
}

# ---------------------------------------------------- deployment token
offer_token() {
  read -r -p "Copy the GitHub deployment token to your clipboard? (y/N) " copy
  if [[ "${copy,,}" == "y" ]]; then
    command -v clip >/dev/null || fail "clip not found (it ships with Windows). Get the token in the portal: $SWA > Overview > Manage deployment token."
    az staticwebapp secrets list -n "$SWA" -g "$RG" --query "properties.apiKey" -o tsv | tr -d '\r\n' | clip
    echo "Copied. Save it as the GitHub secret AZURE_STATIC_WEB_APPS_API_TOKEN, then copy something else to clear it."
  fi
}

deploy interactive
echo "Site address before the domain is live: https://$(az staticwebapp show -n "$SWA" -g "$RG" --query defaultHostname -o tsv | tr -d '\r')"
offer_token

# --------------------------------------------------- nameserver check
mapfile -t AZURE_NS < <(az network dns zone show -g "$RG" -n "$DOMAIN" --query "nameServers[]" -o tsv | tr -d '\r' | sed 's/\.$//' | tr '[:upper:]' '[:lower:]' | sort)
PUBLIC_NS=$(curl -fsS "https://dns.google/resolve?name=$DOMAIN&type=NS" \
  | grep -o '"data":"[^"]*"' | cut -d'"' -f4 | sed 's/\.$//' | tr '[:upper:]' '[:lower:]' | sort || true)

if [[ "$PUBLIC_NS" != "$(printf '%s\n' "${AZURE_NS[@]}")" ]]; then
  say "Next: switch the nameservers at 123-reg"
  echo "In 123-reg: Control panel > $DOMAIN > Manage DNS > Nameservers > Use custom nameservers."
  echo "Replace the existing ones with these four, exactly as shown:"
  echo
  printf '    %s\n' "${AZURE_NS[@]}"
  echo
  echo "The internet currently sees:"
  # shellcheck disable=SC2001
  sed 's/^/    /' <<< "${PUBLIC_NS:-(nothing)}"
  echo
  echo "Changes usually show within an hour but can take up to 48. Run this script again after that."
  exit 0
fi
say "Nameservers point at Azure DNS"

# ------------------------------------------------------ custom domains
domain_status() {
  az staticwebapp hostname show -n "$SWA" -g "$RG" --hostname "$1" \
    --query "status || properties.status" -o tsv 2>/dev/null || true
}

if [[ "$(domain_status "$WWW")" != "Ready" ]]; then
  say "Binding $WWW (Azure checks the CNAME, a few minutes)"
  az staticwebapp hostname set -n "$SWA" -g "$RG" --hostname "$WWW" --output none
fi
echo "$WWW: $(domain_status "$WWW")"

if [[ "$(domain_status "$DOMAIN")" != "Ready" ]]; then
  if [[ -z "$(domain_status "$DOMAIN")" ]]; then
    say "Requesting the apex domain $DOMAIN"
    az staticwebapp hostname set -n "$SWA" -g "$RG" --hostname "$DOMAIN" \
      --validation-method dns-txt-token --no-wait --output none
  fi
  say "Waiting for the apex validation token"
  for _ in $(seq 1 30); do
    [[ -n "$(find_apex_token)" ]] && break
    sleep 10
  done
  [[ -n "$(find_apex_token)" ]] || fail "No validation token after 5 minutes. Run the script again."
  echo "Publishing the token as a TXT record"
  deploy auto
  say "Waiting for Azure to validate $DOMAIN (can take up to an hour)"
  for _ in $(seq 1 60); do
    status=$(domain_status "$DOMAIN")
    echo "  $(date +%H:%M) $status"
    [[ "$status" == "Ready" || "$status" == "Failed" ]] && break
    sleep 60
  done
fi
echo "$DOMAIN: $(domain_status "$DOMAIN")"

# ------------------------------------------------------------- finish
say "What is left"
echo "Azure portal > $SWA > Custom domains > select $DOMAIN > Set default."
echo "www and the azurestaticapps.net address then redirect to $DOMAIN."
echo
echo "Done."
