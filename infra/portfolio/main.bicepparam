using './main.bicep'

param domainName = 'martyneast.co.uk'
// West Europe refused new subscriptions in November 2026 (RequestDisallowedByAzure).
// Override for one run with: SWA_LOCATION=centralus ./deploy-portfolio.sh
param staticSiteLocation = readEnvironmentVariable('SWA_LOCATION', 'eastus2')

// Set by deploy-portfolio.sh from the live Static Web App, never typed by hand.
param apexValidationToken = readEnvironmentVariable('APEX_VALIDATION_TOKEN', '')
