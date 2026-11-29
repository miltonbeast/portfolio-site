#!/usr/bin/env bash
# Deploys the Phase 1 foundation (resource groups, budget, tag policy)
# to the currently selected Azure subscription, after safety checks.
#
# Usage:
#   ./deploy-foundation.sh            # preview (what-if), then ask to deploy
#   EMPLOYER_DOMAINS="contoso.com" ./deploy-foundation.sh
#
# EMPLOYER_DOMAINS: optional space separated list of work email domains.
# If the signed in account matches one, the script stops.

set -euo pipefail

cd "$(dirname "$0")"
LOCATION="${LOCATION:-uksouth}"
DEPLOYMENT_NAME="foundation-$(date +%Y%m%d%H%M%S)"

command -v az >/dev/null || { echo "Azure CLI not found. Install it: https://learn.microsoft.com/cli/azure/install-azure-cli"; exit 1; }

if grep -q 'REPLACE_WITH_PERSONAL_EMAIL' main.bicepparam; then
  echo "Edit main.bicepparam and set alertEmails to your personal email address first."
  exit 1
fi

if ! az account show >/dev/null 2>&1; then
  echo "Not signed in. Run: az login"
  exit 1
fi

USER_NAME=$(az account show --query user.name -o tsv)
SUB_NAME=$(az account show --query name -o tsv)
SUB_ID=$(az account show --query id -o tsv)
TENANT_ID=$(az account show --query tenantId -o tsv)

echo
echo "Signed in as : $USER_NAME"
echo "Subscription : $SUB_NAME ($SUB_ID)"
echo "Tenant       : $TENANT_ID"
echo

for domain in ${EMPLOYER_DOMAINS:-}; do
  if [[ "${USER_NAME,,}" == *"@${domain,,}" ]]; then
    echo "STOP: $USER_NAME is an employer account. Sign in with your personal Microsoft account."
    exit 1
  fi
done

read -r -p "Is this your PERSONAL subscription, with no link to your employer? Type 'personal' to continue: " answer
[[ "$answer" == "personal" ]] || { echo "Cancelled."; exit 1; }

echo
echo "Previewing changes (what-if)..."
az deployment sub what-if \
  --name "$DEPLOYMENT_NAME" \
  --location "$LOCATION" \
  --template-file main.bicep \
  --parameters main.bicepparam

read -r -p "Deploy these changes? (y/N) " go
[[ "${go,,}" == "y" ]] || { echo "Cancelled."; exit 0; }

az deployment sub create \
  --name "$DEPLOYMENT_NAME" \
  --location "$LOCATION" \
  --template-file main.bicep \
  --parameters main.bicepparam \
  --output table

echo
echo "Done. Check: az group list --query \"[].{name:name, tags:tags}\" -o table"
