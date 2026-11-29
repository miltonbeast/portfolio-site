using './main.bicep'

param location = 'uksouth'
param monthlyBudget = 10

// Replace with your personal email address before deploying.
param alertEmails = [
  'REPLACE_WITH_PERSONAL_EMAIL'
]

param enforceTags = true
