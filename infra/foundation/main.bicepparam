using './main.bicep'

param location = 'uksouth'
param monthlyBudget = 10

// The alert email is not stored in the repo. deploy-foundation.sh asks
// for it and passes it in through the ALERT_EMAIL environment variable.
// To deploy without the script: ALERT_EMAIL=you@example.com az deployment sub create ...
param alertEmails = [
  readEnvironmentVariable('ALERT_EMAIL')
]

param enforceTags = true
