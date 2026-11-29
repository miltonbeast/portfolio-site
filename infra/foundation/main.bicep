// Phase 1 foundation for the martyneast.co.uk personal estate.
// Deploys at subscription scope:
//   * standard resource groups with required tags
//   * a monthly subscription budget with email alerts
//   * Azure Policy to require and inherit the five standard tags
//
// Deploy with ./deploy-foundation.sh (which runs safety checks first),
// or directly with:
//   az deployment sub create --location uksouth \
//     --template-file main.bicep --parameters main.bicepparam

targetScope = 'subscription'

@description('Default region for resource groups.')
param location string = 'uksouth'

@description('Monthly subscription budget in the billing currency (GBP for a UK account).')
@minValue(1)
param monthlyBudget int = 10

@description('Email addresses that receive budget alerts. Use a personal address only.')
@minLength(1)
param alertEmails array

@description('First day of the month the budget starts. Must be the first of a month.')
param budgetStartDate string = utcNow('yyyy-MM-01')

@description('Turn off to skip the tag policies (for example while experimenting).')
param enforceTags bool = true

var requiredTagNames = [
  'owner'
  'environment'
  'project'
  'cost-centre'
  'managed-by'
]

var commonTags = {
  owner: 'personal'
  'cost-centre': 'personal-portfolio'
  'managed-by': 'bicep'
  repo: 'miltonbeast/portfolio-site'
}

var resourceGroups = [
  {
    name: 'rg-portfolio-prod'
    environment: 'prod'
    project: 'portfolio'
  }
  {
    name: 'rg-shared-prod'
    environment: 'prod'
    project: 'shared'
  }
  {
    name: 'rg-sandbox'
    environment: 'sbx'
    project: 'sandbox'
  }
]

resource rgs 'Microsoft.Resources/resourceGroups@2024-03-01' = [for rg in resourceGroups: {
  name: rg.name
  location: location
  tags: union(commonTags, {
    environment: rg.environment
    project: rg.project
  })
}]

// Monthly budget for the whole subscription. Budgets alert, they do not stop spend.
resource subscriptionBudget 'Microsoft.Consumption/budgets@2023-11-01' = {
  name: 'budget-subscription-monthly'
  properties: {
    category: 'Cost'
    amount: monthlyBudget
    timeGrain: 'Monthly'
    timePeriod: {
      startDate: budgetStartDate
    }
    notifications: {
      actual50: {
        enabled: true
        operator: 'GreaterThanOrEqualTo'
        threshold: 50
        thresholdType: 'Actual'
        contactEmails: alertEmails
      }
      actual80: {
        enabled: true
        operator: 'GreaterThanOrEqualTo'
        threshold: 80
        thresholdType: 'Actual'
        contactEmails: alertEmails
      }
      actual100: {
        enabled: true
        operator: 'GreaterThanOrEqualTo'
        threshold: 100
        thresholdType: 'Actual'
        contactEmails: alertEmails
      }
      forecast100: {
        enabled: true
        operator: 'GreaterThanOrEqualTo'
        threshold: 100
        thresholdType: 'Forecasted'
        contactEmails: alertEmails
      }
    }
  }
}

// Built in policy: "Require a tag on resource groups" (deny).
var requireTagOnRgPolicyId = tenantResourceId('Microsoft.Authorization/policyDefinitions', '96670d01-0a4d-4649-9c89-2d3abc0a5025')
// Built in policy: "Inherit a tag from the resource group if missing" (modify).
var inheritTagFromRgPolicyId = tenantResourceId('Microsoft.Authorization/policyDefinitions', 'ea3f2387-9b95-492a-a190-fcdc54f7b070')
// Built in role: Tag Contributor, enough for the modify effect to write tags.
var tagContributorRoleId = subscriptionResourceId('Microsoft.Authorization/roleDefinitions', '4a9ae827-6dc8-4573-8ac7-8239d42aa03f')

resource requireTag 'Microsoft.Authorization/policyAssignments@2024-04-01' = [for tag in requiredTagNames: if (enforceTags) {
  name: 'pa-require-tag-${tag}'
  properties: {
    displayName: 'Require tag "${tag}" on resource groups'
    policyDefinitionId: requireTagOnRgPolicyId
    parameters: {
      tagName: {
        value: tag
      }
    }
    nonComplianceMessages: [
      {
        message: 'Resource groups must carry the "${tag}" tag. See standards.md section 3.'
      }
    ]
  }
}]

resource inheritTag 'Microsoft.Authorization/policyAssignments@2024-04-01' = [for tag in requiredTagNames: if (enforceTags) {
  name: 'pa-inherit-tag-${tag}'
  location: location
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    displayName: 'Inherit tag "${tag}" from resource group'
    policyDefinitionId: inheritTagFromRgPolicyId
    parameters: {
      tagName: {
        value: tag
      }
    }
  }
}]

resource inheritTagRole 'Microsoft.Authorization/roleAssignments@2022-04-01' = [for (tag, i) in requiredTagNames: if (enforceTags) {
  name: guid(subscription().id, 'pa-inherit-tag-${tag}', tagContributorRoleId)
  properties: {
    roleDefinitionId: tagContributorRoleId
    principalId: inheritTag[i]!.identity.principalId
    principalType: 'ServicePrincipal'
  }
}]

output resourceGroupNames array = [for (rg, i) in resourceGroups: rgs[i].name]
output budgetName string = subscriptionBudget.name
