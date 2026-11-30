// Phase 2: hosting and DNS for the portfolio at martyneast.co.uk.
// Deploys into rg-portfolio-prod (resource group scope):
//   * Azure Static Web App, Free plan
//   * Azure DNS zone for the domain (123-reg nameservers point here)
//   * apex alias A record to the Static Web App, www CNAME
//   * TXT records: SPF and DMARC that say "this domain sends no email",
//     plus the Static Web Apps apex validation token once there is one
//   * MX records for incoming mail, handed to a free forwarding service
//     (ImprovMX) that passes hello@ on to a private inbox
//
// Custom domains are bound by deploy-portfolio.sh after the nameservers
// have switched, because Azure validates them over public DNS.

targetScope = 'resourceGroup'

@description('The site domain (apex).')
param domainName string = 'martyneast.co.uk'

@description('Where the Static Web App\'s control plane lives. Static content is served from a global edge network whatever the region. Static Web Apps are only offered in these regions, and some refuse new subscriptions at times.')
@allowed([
  'westeurope'
  'westus2'
  'centralus'
  'eastus2'
  'eastasia'
])
param staticSiteLocation string = 'eastus2'

@description('Validation token Static Web Apps issues for the apex domain. Empty until the apex is first bound; deploy-portfolio.sh looks it up and passes it in on every run so it is never lost.')
param apexValidationToken string = ''

@description('Mail servers that receive email for the domain. ImprovMX forwards hello@ to a private inbox that is set in ImprovMX only, never in this repository. Use an empty list for no MX record.')
param mailExchanges array = [
  { exchange: 'mx1.improvmx.com', preference: 10 }
  { exchange: 'mx2.improvmx.com', preference: 20 }
]

@description('Time to live for DNS records, in seconds.')
param dnsTtl int = 3600

var tags = {
  owner: 'personal'
  environment: 'prod'
  project: 'portfolio'
  'cost-centre': 'personal-portfolio'
  'managed-by': 'bicep'
  repo: 'miltonbeast/portfolio-site'
}

resource site 'Microsoft.Web/staticSites@2023-12-01' = {
  name: 'swa-portfolio-prod'
  location: staticSiteLocation
  tags: tags
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {
    // Deployed from GitHub Actions with a deployment token, so no repo link here.
    allowConfigFileUpdates: true
    stagingEnvironmentPolicy: 'Disabled'
  }
}

resource zone 'Microsoft.Network/dnsZones@2018-05-01' = {
  name: domainName
  location: 'global'
  tags: tags
  properties: {
    zoneType: 'Public'
  }
}

// Apex: an alias record follows the Static Web App, so there is no IP to maintain.
resource apex 'Microsoft.Network/dnsZones/A@2018-05-01' = {
  parent: zone
  name: '@'
  properties: {
    TTL: dnsTtl
    targetResource: {
      id: site.id
    }
  }
}

resource www 'Microsoft.Network/dnsZones/CNAME@2018-05-01' = {
  parent: zone
  name: 'www'
  properties: {
    TTL: dnsTtl
    CNAMERecord: {
      cname: site.properties.defaultHostname
    }
  }
}

// Incoming mail only: MX records point at the forwarding service.
resource mx 'Microsoft.Network/dnsZones/MX@2018-05-01' = if (!empty(mailExchanges)) {
  parent: zone
  name: '@'
  properties: {
    TTL: dnsTtl
    MXRecords: mailExchanges
  }
}

// The domain receives mail through the forwarder but never sends any.
// SPF and DMARC tell receivers to reject anything claiming to come from
// it, which stops spoofing. Forwarded mail keeps its original sender, so
// these records do not affect it.
var spf = [
  'v=spf1 -all'
]
var apexTxtValues = empty(apexValidationToken) ? [spf] : [spf, [apexValidationToken]]

resource apexTxt 'Microsoft.Network/dnsZones/TXT@2018-05-01' = {
  parent: zone
  name: '@'
  properties: {
    TTL: dnsTtl
    TXTRecords: [for value in apexTxtValues: {
      value: value
    }]
  }
}

resource dmarc 'Microsoft.Network/dnsZones/TXT@2018-05-01' = {
  parent: zone
  name: '_dmarc'
  properties: {
    TTL: dnsTtl
    TXTRecords: [
      {
        value: [
          'v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s'
        ]
      }
    ]
  }
}

output staticSiteName string = site.name
output defaultHostname string = site.properties.defaultHostname
output nameServers array = zone.properties.nameServers
