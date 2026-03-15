# Mock Data Reference - Darrow Submission Enrichment Platform

This document contains all mock data currently displayed across the application screens.

---

## 1. Starting Screen

### Company Suggestions
When user types in the company name search box, these suggestions appear:

```javascript
[
  { name: "Acme Corporation", industry: "Manufacturing", ticker: "ACME" },
  { name: "Globex Industries", industry: "Technology", ticker: "GLBX" },
  { name: "Initech Solutions", industry: "Financial Services", ticker: "INTC" },
  { name: "Umbrella Corp", industry: "Pharmaceuticals", ticker: "UMBR" },
  { name: "Soylent Corp", industry: "Food & Beverage", ticker: "SOYC" },
  { name: "Massive Dynamic", industry: "Conglomerate", ticker: "MSDY" },
  { name: "Wayne Enterprises", industry: "Defense & Tech", ticker: "WAYN" },
  { name: "Stark Industries", industry: "Aerospace", ticker: "STRK" }
]
```

---

## 2. Entity Validation Screen

### Entity Candidates
After searching for "Acme Corporation", these entity match candidates are displayed:

```javascript
[
  {
    id: "acme-1",
    companyName: "Acme Corporation",
    legalName: "Acme Corporation Inc.",
    website: "www.acmecorp.com",
    headquarters: "Wilmington, Delaware",
    confidence: "high"  // Displayed as "High Match" badge
  },
  {
    id: "acme-2",
    companyName: "Acme Corporation",
    legalName: "Acme Corp International Ltd.",
    website: "www.acmecorp-intl.com",
    headquarters: "London, United Kingdom",
    confidence: "moderate"  // Displayed as "Moderate Match" badge
  },
  {
    id: "acme-3",
    companyName: "Acme Corporation",
    legalName: "Acme Corp Holdings LLC",
    website: "www.acmeholdings.com",
    headquarters: "Houston, Texas",
    confidence: "low"  // Displayed as "Low Match" badge
  },
  {
    id: "acme-4",
    companyName: "Acme Corporation",
    legalName: "Acme Corporation of America S.A.",
    website: "www.acmeamerica.com",
    headquarters: "São Paulo, Brazil",
    confidence: "low"
  }
]
```

**Additional Option:**
- "None of these" option available at bottom of list

---

## 3. Entity Tree Screen

### Corporate Hierarchy
Displays the organizational structure for Acme Corporation:

```javascript
{
  id: "parent-1",
  name: "Acme Global Holdings Inc.",
  legalName: "Acme Global Holdings Inc.",
  relation: "parent",
  jurisdiction: "Delaware",
  headquarters: "Wilmington, Delaware",
  revenueEstimate: "Est. $4.1B",
  employees: "28,500",
  children: [
    {
      id: "named-1",
      name: "Acme Corporation Inc.",
      legalName: "Acme Corporation Inc.",
      relation: "named",  // Named Entity badge
      jurisdiction: "Delaware",
      headquarters: "Wilmington, Delaware",
      revenueEstimate: "Est. $2.4B",
      employees: "12,400",
      children: [
        {
          id: "sub-1",
          name: "Acme Manufacturing Co.",
          legalName: "Acme Manufacturing Co.",
          relation: "subsidiary",
          jurisdiction: "Ohio",
          headquarters: "Cleveland, Ohio",
          revenueEstimate: "Est. $680M",
          employees: "3,200"
        },
        {
          id: "sub-2",
          name: "Acme Materials Inc.",
          legalName: "Acme Materials Inc.",
          relation: "subsidiary",
          jurisdiction: "Texas",
          headquarters: "Houston, Texas",
          revenueEstimate: "Est. $420M",
          employees: "1,800"
        }
      ]
    },
    {
      id: "sub-4",
      name: "Acme Technologies Corp.",
      legalName: "Acme Technologies Corporation",
      relation: "subsidiary",
      jurisdiction: "California",
      headquarters: "San Jose, California",
      revenueEstimate: "Est. $890M",
      employees: "5,600"
    },
    {
      id: "sub-5",
      name: "Acme Industrial Solutions Ltd.",
      legalName: "Acme Industrial Solutions Limited",
      relation: "subsidiary",
      jurisdiction: "United Kingdom",
      headquarters: "London, United Kingdom",
      revenueEstimate: "Est. $540M",
      employees: "3,400"
    },
    {
      id: "sub-6",
      name: "Acme Asia-Pacific Pty Ltd.",
      legalName: "Acme Asia-Pacific Proprietary Limited",
      relation: "subsidiary",
      jurisdiction: "Australia",
      headquarters: "Sydney, Australia",
      revenueEstimate: "Est. $280M",
      employees: "1,900"
    }
  ]
}
```

**Total entities:** 7 (1 parent + 1 named entity + 5 subsidiaries)

---

## 4. Model Output - Bottom Lines Tab

### Domain: General Litigation Risk

**Risk Score:** 72/100

**Summary:**
"Acme Corporation faces elevated litigation risk primarily driven by ERISA and securities class action exposure. The company shows above-average CIPA wiretapping vulnerability due to its online retail presence. Employment practices claims are trending upward relative to peer group median."

**KPIs:**
```javascript
[
  { 
    label: "Est. Total Exposure", 
    value: "Est. $91.1M", 
    subtext: "18% above peer avg", 
    trend: "up" 
  },
  { 
    label: "Avg Cost / Year", 
    value: "Est. $18.2M", 
    subtext: "Across the past 5 years" 
  },
  { 
    label: "Peak Single Exposure", 
    value: "Est. $34.5M", 
    subtext: "ERISA class action — Pending", 
    trend: "up" 
  }
]
```

**Key Insights:**
1. **ERISA concentration risk** - "4 of 6 active matters relate to ERISA benefit claims, significantly above the peer median of 1.2 cases. Recommend loading premium by 15–20% for this sub-line."
2. **CIPA exposure trending** - "Online session-recording practices on acme.com are flagged by Darrow's privacy radar. Two peer companies with similar practices faced class actions in the past 18 months."
3. **Jurisdictional concentration** - "68% of active cases are filed in California and New York. Both states have plaintiff-friendly litigation environments, which increases expected defense costs."
4. **Positive signal — Employment practices** ✓ - "Wage & hour claims are 30% below peer median, suggesting effective HR compliance. Consider this a mitigating factor in employment-practices pricing."

---

### Domain: Privacy

**Risk Score:** 78/100

**Summary:**
"Privacy-related litigation risk is elevated, driven by CIPA wiretapping exposure from session-recording technology and pending CCPA class actions. The company's digital footprint and data collection practices create significant vulnerability in California and Illinois jurisdictions."

**KPIs:**
```javascript
[
  { 
    label: "Est. Total Exposure", 
    value: "Est. $42.3M", 
    subtext: "32% above peer avg", 
    trend: "up" 
  },
  { 
    label: "Avg Cost / Year", 
    value: "Est. $8.5M", 
    subtext: "Privacy-related matters only" 
  },
  { 
    label: "Peak Single Exposure", 
    value: "Est. $18.7M", 
    subtext: "CIPA class action — Active", 
    trend: "up" 
  }
]
```

**Key Insights:**
1. **CIPA session-recording exposure** - "Acme's website uses session-replay tools that capture user interactions without explicit consent. This practice has triggered 12 class actions against similar companies in the past 24 months."
2. **CCPA compliance gaps** - "Data subject access requests show 18-day average response time, exceeding California's recommended 10-day standard. This creates regulatory risk and class action vulnerability."
3. **Biometric data collection flagged** - "Mobile app collects facial recognition data for authentication. Illinois BIPA class actions against similar features have resulted in settlements averaging $12M–$25M."
4. **Positive signal — Data breach history** ✓ - "No material data breaches reported in past 5 years. Strong cybersecurity posture reduces secondary privacy litigation risk."

---

### Domain: Finance

**Risk Score:** 68/100

**Summary:**
"Financial litigation risk centers on ERISA benefit claims and shareholder derivative actions. The company's recent stock volatility and pension fund restructuring create elevated exposure in securities and employee benefits domains."

**KPIs:**
```javascript
[
  { 
    label: "Est. Total Exposure", 
    value: "Est. $56.8M", 
    subtext: "24% above peer avg", 
    trend: "up" 
  },
  { 
    label: "Avg Cost / Year", 
    value: "Est. $11.4M", 
    subtext: "Finance-related matters only" 
  },
  { 
    label: "Peak Single Exposure", 
    value: "Est. $34.5M", 
    subtext: "ERISA class action — Pending", 
    trend: "up" 
  }
]
```

**Key Insights:**
1. **ERISA fiduciary breach exposure** - "Pension fund restructuring in 2024 triggered 3 participant complaints. Peer companies with similar restructurings faced class actions averaging $22M in settlements."
2. **Securities disclosure timing** - "Q3 2025 earnings restatement came 4 weeks after initial filing. Shareholder derivative action likelihood increased 40% based on peer comparisons."
3. **Stock volatility correlation** - "28% stock price decline in Q4 2025 correlates with increased securities litigation risk. Similar patterns preceded 65% of peer company class actions."
4. **Positive signal — Audit controls** ✓ - "No material weaknesses reported in internal controls over financial reporting. Strong SOX compliance reduces securities litigation vulnerability."

---

### Domain: Consumer Protection

**Risk Score:** 64/100

**Summary:**
"Consumer protection litigation risk is moderate, primarily driven by product labeling claims and false advertising allegations. The company's consumer-facing business model creates exposure to state consumer protection statutes and FTC enforcement."

**KPIs:**
```javascript
[
  { 
    label: "Est. Total Exposure", 
    value: "Est. $28.6M", 
    subtext: "12% above peer avg", 
    trend: "up" 
  },
  { 
    label: "Avg Cost / Year", 
    value: "Est. $5.7M", 
    subtext: "Consumer matters only" 
  },
  { 
    label: "Peak Single Exposure", 
    value: "Est. $12.3M", 
    subtext: "False advertising — Pending", 
    trend: "up" 
  }
]
```

**Key Insights:**
1. **Product labeling vulnerability** - "'Natural' and 'eco-friendly' marketing claims lack substantiation in 4 product categories. Peer companies with similar claims faced class actions settling for $8M–$15M."
2. **Pricing practices scrutiny** - "Dynamic pricing algorithm flagged for potential discrimination. California and Massachusetts regulators have increased enforcement in this area by 45% year-over-year."
3. **Subscription cancellation friction** - "Average cancellation process requires 3.2 steps vs. industry standard of 1.5. FTC's 'Click-to-Cancel' rule creates elevated enforcement risk."
4. **Positive signal — Warranty claims** ✓ - "Product warranty claims 22% below peer median. Strong quality control reduces product defect litigation exposure."

---

## 5. Peer Group Screen

### Peer Companies (Industrial Manufacturing Focus)

**Top 10 Matched Peer Companies:**

```javascript
[
  {
    id: "1",
    name: "Emerson Electric Co.",
    ticker: "EMR",
    industry: "Industrial Automation",
    revenue: "Est. $15.3B",
    employees: "86K",
    location: "St. Louis, MO",
    matchScore: 94,
    included: true,
    ownership: "Public",
    matchBreakdown: { 
      industry: 98, 
      revenueProximity: 90, 
      geography: 96, 
      employees: 92, 
      legalExposure: 94 
    },
    sicCode: "3823",
    naicsCode: "334513",
    litigationSummary: "8 active cases; product liability, patent infringement, wage & hour class actions.",
    marketCap: "Est. $64.2B",
    founded: "1890"
  },
  {
    id: "2",
    name: "Parker-Hannifin Corporation",
    ticker: "PH",
    industry: "Motion & Control",
    revenue: "Est. $17.9B",
    employees: "55K",
    location: "Cleveland, OH",
    matchScore: 93,
    included: true,
    ownership: "Public",
    matchBreakdown: { 
      industry: 97, 
      revenueProximity: 85, 
      geography: 95, 
      employees: 88, 
      legalExposure: 91 
    },
    sicCode: "3492",
    naicsCode: "332912",
    litigationSummary: "6 active cases; environmental remediation, asbestos liability, securities class action.",
    marketCap: "Est. $82.3B",
    founded: "1917"
  },
  {
    id: "3",
    name: "Dover Corporation",
    ticker: "DOV",
    industry: "Industrial Equipment",
    revenue: "Est. $8.4B",
    employees: "25K",
    location: "Downers Grove, IL",
    matchScore: 91,
    included: true,
    ownership: "Public",
    matchBreakdown: { 
      industry: 96, 
      revenueProximity: 92, 
      geography: 93, 
      employees: 86, 
      legalExposure: 88 
    },
    sicCode: "3559",
    naicsCode: "333249",
    litigationSummary: "4 active cases; product liability, patent dispute, wage & hour collective action.",
    marketCap: "Est. $24.6B",
    founded: "1955"
  },
  {
    id: "4",
    name: "Nordson Corporation",
    ticker: "NDSN",
    industry: "Special Industry Machinery",
    revenue: "Est. $2.7B",
    employees: "8.1K",
    location: "Westlake, OH",
    matchScore: 89,
    included: true,
    ownership: "Public",
    matchBreakdown: { 
      industry: 95, 
      revenueProximity: 94, 
      geography: 90, 
      employees: 82, 
      legalExposure: 84 
    },
    sicCode: "3559",
    naicsCode: "333249",
    litigationSummary: "2 active cases; patent infringement, shareholder derivative suit.",
    marketCap: "Est. $14.8B",
    founded: "1954"
  },
  {
    id: "5",
    name: "Roper Technologies Inc.",
    ticker: "ROP",
    industry: "Diversified Industrials",
    revenue: "Est. $6.3B",
    employees: "18K",
    location: "Sarasota, FL",
    matchScore: 86,
    included: true,
    ownership: "Public",
    matchBreakdown: { 
      industry: 88, 
      revenueProximity: 89, 
      geography: 86, 
      employees: 80, 
      legalExposure: 85 
    },
    sicCode: "3559",
    naicsCode: "333249",
    litigationSummary: "3 active cases; securities class action, antitrust, employment discrimination.",
    marketCap: "Est. $57.2B",
    founded: "1981"
  },
  {
    id: "6",
    name: "Graco Inc.",
    ticker: "GGG",
    industry: "Fluid Handling Equipment",
    revenue: "Est. $2.2B",
    employees: "4.1K",
    location: "Minneapolis, MN",
    matchScore: 84,
    included: true,
    ownership: "Public",
    matchBreakdown: { 
      industry: 90, 
      revenueProximity: 93, 
      geography: 88, 
      employees: 72, 
      legalExposure: 78 
    },
    sicCode: "3561",
    naicsCode: "333911",
    litigationSummary: "1 active case; product liability claim related to industrial equipment failure.",
    marketCap: "Est. $15.9B",
    founded: "1926"
  },
  {
    id: "7",
    name: "Kennametal Inc.",
    ticker: "KMT",
    industry: "Cutting Tools & Tooling",
    revenue: "Est. $2.0B",
    employees: "8.9K",
    location: "Pittsburgh, PA",
    matchScore: 81,
    included: true,
    ownership: "Public",
    matchBreakdown: { 
      industry: 85, 
      revenueProximity: 94, 
      geography: 82, 
      employees: 78, 
      legalExposure: 68 
    },
    sicCode: "3545",
    naicsCode: "333515",
    litigationSummary: "2 active cases; environmental compliance, ERISA fiduciary duty claim.",
    marketCap: "Est. $3.4B",
    founded: "1938"
  },
  {
    id: "8",
    name: "Danaher Corporation",
    ticker: "DHR",
    industry: "Diversified Industrials",
    revenue: "Est. $23.9B",
    employees: "63K",
    location: "Washington, DC",
    matchScore: 78,
    included: false,  // Not included in peer group
    ownership: "Public",
    matchBreakdown: { 
      industry: 82, 
      revenueProximity: 72, 
      geography: 85, 
      employees: 74, 
      legalExposure: 80 
    },
    sicCode: "3559",
    naicsCode: "333249",
    litigationSummary: "9 active cases; environmental remediation, securities fraud, product liability multi-district litigation.",
    marketCap: "Est. $186.4B",
    founded: "1969"
  },
  {
    id: "9",
    name: "IDEX Corporation",
    ticker: "IEX",
    industry: "Pumps & Flow Control",
    revenue: "Est. $3.3B",
    employees: "8.5K",
    location: "Lake Forest, IL",
    matchScore: 76,
    included: true,
    ownership: "Public",
    matchBreakdown: { 
      industry: 86, 
      revenueProximity: 90, 
      geography: 80, 
      employees: 70, 
      legalExposure: 62 
    },
    sicCode: "3561",
    naicsCode: "333911",
    litigationSummary: "2 active cases; trade secret misappropriation, wage & hour dispute.",
    marketCap: "Est. $16.7B",
    founded: "1988"
  },
  {
    id: "10",
    name: "Lincoln Electric Holdings",
    ticker: "LECO",
    industry: "Welding & Cutting Equipment",
    revenue: "Est. $4.2B",
    employees: "12K",
    location: "Cleveland, OH",
    matchScore: 73,
    included: false,  // Not included in peer group
    ownership: "Public",
    matchBreakdown: { 
      industry: 80, 
      revenueProximity: 88, 
      geography: 78, 
      employees: 76, 
      legalExposure: 58 
    },
    sicCode: "3548",
    naicsCode: "333992",
    litigationSummary: "1 active case; asbestos-related personal injury claim.",
    marketCap: "Est. $11.8B",
    founded: "1895"
  }
]
```

**Match Score Breakdown Components:**
- Industry similarity (0-100)
- Revenue proximity (0-100)
- Geographic overlap (0-100)
- Employee count similarity (0-100)
- Legal exposure pattern match (0-100)

**Included in Peer Group:** 8 companies (IDs: 1-7, 9)  
**Excluded:** 2 companies (IDs: 8, 10)

---

## 6. Submission Data Tab

### Extracted Document Fields

**Case Information:**
```javascript
{
  caseName: "Doe v. Acme Corporation",
  docketNumber: "2:24-cv-12345",
  filingDate: "Mar 12, 2024",
  status: "Active"
}
```

**Parties:**
```javascript
{
  plaintiff: "John Doe",
  defendant: "Acme Corporation",
  plaintiffCounsel: "Smith & Associates",
  defenseCounsel: "BigLaw LLP"
}
```

**Jurisdictional Details:**
```javascript
{
  court: "California Superior Court",
  jurisdiction: "Federal",
  causeOfAction: "ERISA"
}
```

**Financial Data:**
```javascript
{
  claimedDamages: "$42.7M",
  settlementDemand: "$35.0M"
}
```

All fields marked with AI badge indicator

---

## 7. Case Insight Detail Page

### Sample Case Data

**Case Header:**
```javascript
{
  caseName: "Doe v. Acme Corporation",
  docketNumber: "2:24-cv-12345",
  status: "Settled",  // Badge: success color
  filedDate: "Mar 12, 2024"
}
```

**Case Metadata:**
```javascript
{
  jurisdiction: "Federal",
  court: "California Superior Court",
  causeOfAction: "ERISA",
  outcome: "Settled",
  settlementAmount: "$35.0M"
}
```

**Timeline Events:**
```javascript
[
  { date: "Mar 12, 2024", event: "Initial complaint filed" },
  { date: "Apr 3, 2024", event: "Defendant's motion to dismiss" },
  { date: "May 15, 2024", event: "Discovery begins" },
  { date: "Jul 22, 2024", event: "Mediation scheduled" },
  { date: "Aug 30, 2024", event: "Settlement reached ($35M)" }
]
```

**Attached Documents:**
```javascript
[
  { filename: "complaint.pdf", size: "2.3 MB" },
  { filename: "motion-to-dismiss.pdf", size: "1.8 MB" },
  { filename: "settlement-agreement.pdf", size: "856 KB" }
]
```

---

## 8. Data Connectors (Available in various screens)

### Available Connectors

```javascript
[
  {
    id: "guidewire",
    name: "Guidewire",
    description: "Sync enriched submission data and risk assessments directly into your Guidewire ClaimCenter or PolicyCenter workspace.",
    category: "Insurance Platform",
    status: "disconnected"
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description: "Push enriched company profiles and litigation summaries to Salesforce CRM objects for pipeline tracking.",
    category: "CRM",
    status: "disconnected"
  },
  {
    id: "google-drive",
    name: "Google Drive",
    description: "Export PDF and CSV reports directly to a shared Google Drive folder for team access and archival.",
    category: "Cloud Storage",
    status: "disconnected"
  },
  {
    id: "federato",
    name: "Federato",
    description: "Send risk insights to Federato's underwriting platform for automated pricing recommendations.",
    category: "Risk Intelligence",
    status: "disconnected"
  },
  {
    id: "sixfold",
    name: "Sixfold",
    description: "Integrate litigation intelligence with Sixfold's insurance analytics for enhanced loss forecasting.",
    category: "Insurance Analytics",
    status: "disconnected"
  }
]
```

---

## 9. Progress Stepper Data

### Journey Steps

```javascript
[
  { 
    id: 1, 
    label: "Entity Validation", 
    path: "/entity-validation" 
  },
  { 
    id: 2, 
    label: "Entity Tree", 
    path: "/entity-tree" 
  },
  { 
    id: 3, 
    label: "Model Output", 
    path: "/model-output" 
  }
]
```

**Optional Peer Flow Steps (triggered from Model Output):**
```javascript
[
  { 
    id: 1, 
    label: "Peer Criteria", 
    path: "/peer-criteria" 
  },
  { 
    id: 2, 
    label: "Peer Group", 
    path: "/peer-group" 
  }
]
```

---

## 10. Status Badge Color Sets

Used throughout the application for various statuses:

```javascript
{
  success: {
    bg: "#ecfdf3",
    border: "#abefc6",
    text: "#067647"
  },
  error: {
    bg: "#fef3f2",
    border: "#fecdca",
    text: "#b42318"
  },
  warning: {
    bg: "#fff4ed",
    border: "#ffd6ae",
    text: "#bc1b06"
  },
  info: {
    bg: "#eff8ff",
    border: "#b2ddff",
    text: "#175cd3"
  },
  pending: {
    bg: "#fefbe8",
    border: "#fde272",
    text: "#a15c07"
  },
  neutral: {
    bg: "#f5f5f4",
    border: "#d7d3d0",
    text: "#535862"
  },
  brand: {
    bg: "#ebe9f2",
    border: "#d7d2e4",
    text: "#4f3d7f"
  }
}
```

---

## Data Generation Notes

### Revenue Formatting
- Values over $1B: Display as "$4.1B"
- Values over $1M: Display as "$680M"
- Values over $1K: Display as "$5.3K"
- Always prefix estimates with "Est."

### Date Formatting
- Format: "Mar 12, 2024" (never numeric like 01/12/24)
- Short month names (Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec)

### Confidence Levels
- **High**: 90-100% (Green success badge)
- **Moderate**: 70-89% (Yellow pending badge)
- **Low**: Below 70% (Gray neutral badge)

### Legal Terminology
- Jurisdictions: "Federal", "Delaware", "California", "New York", etc. (never abbreviated)
- Causes of action: Exact casing - "ERISA", "CIPA", "CCPA", "BIPA", "SDA"
- Case status: "Active", "Pending", "Settled", "Dismissed", "Ongoing", "Transferred"

---

**This mock data is designed to be realistic, comprehensive, and aligned with the legal/insurance domain context of the Darrow platform.**
