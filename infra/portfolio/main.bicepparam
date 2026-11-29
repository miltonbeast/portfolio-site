using './main.bicep'

param domainName = 'martyneast.co.uk'
param staticSiteLocation = 'westeurope'

// Set by deploy-portfolio.sh from the live Static Web App, never typed by hand.
param apexValidationToken = readEnvironmentVariable('APEX_VALIDATION_TOKEN', '')
