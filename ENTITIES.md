# Entity Data Reference - Darrow Submission Enrichment Platform

This document contains all entity-related mock data, including entity validation candidates and corporate hierarchy structures.

---

## Entity Validation Candidates

### Search Query: "Acme Corporation"

When searching for "Acme Corporation", the system returns multiple entity matches ranked by confidence level:

#### Entity 1: Acme Corporation Inc. (High Match)
```javascript
{
  id: "acme-1",
  companyName: "Acme Corporation",
  legalName: "Acme Corporation Inc.",
  website: "www.acmecorp.com",
  headquarters: "Wilmington, Delaware",
  confidence: "high"
}
```
**Confidence Level:** High (90-100%)  
**Badge Color:** Success (Green)  
**Match Reasoning:** Exact name match, US headquarters, verified corporate website

---

#### Entity 2: Acme Corp International Ltd. (Moderate Match)
```javascript
{
  id: "acme-2",
  companyName: "Acme Corporation",
  legalName: "Acme Corp International Ltd.",
  website: "www.acmecorp-intl.com",
  headquarters: "London, United Kingdom",
  confidence: "moderate"
}
```
**Confidence Level:** Moderate (70-89%)  
**Badge Color:** Pending (Yellow)  
**Match Reasoning:** Similar name, international subsidiary possibility, different domain

---

#### Entity 3: Acme Corp Holdings LLC (Low Match)
```javascript
{
  id: "acme-3",
  companyName: "Acme Corporation",
  legalName: "Acme Corp Holdings LLC",
  website: "www.acmeholdings.com",
  headquarters: "Houston, Texas",
  confidence: "low"
}
```
**Confidence Level:** Low (<70%)  
**Badge Color:** Neutral (Gray)  
**Match Reasoning:** Partial name match, different legal structure, separate domain

---

#### Entity 4: Acme Corporation of America S.A. (Low Match)
```javascript
{
  id: "acme-4",
  companyName: "Acme Corporation",
  legalName: "Acme Corporation of America S.A.",
  website: "www.acmeamerica.com",
  headquarters: "São Paulo, Brazil",
  confidence: "low"
}
```
**Confidence Level:** Low (<70%)  
**Badge Color:** Neutral (Gray)  
**Match Reasoning:** Name similarity, Latin American entity, S.A. legal structure

---

#### Special Option: None of These
```javascript
{
  id: "none-of-these",
  displayText: "None of these — return to search"
}
```
**Behavior:** Returns user to starting screen with original search term pre-filled  
**Use Case:** When correct entity is not in the candidate list

---

## Corporate Entity Hierarchy

### Acme Corporation - Full Entity Tree

**Overview:**
- **Total Entities:** 7
- **Levels:** 3 (Parent → Named Entity → Subsidiaries)
- **Geographic Spread:** 5 jurisdictions (USA, UK, Australia)
- **Combined Revenue:** ~$4.1B
- **Combined Employees:** 28,500

---

### Level 1: Parent Company

#### Acme Global Holdings Inc.
```javascript
{
  id: "parent-1",
  name: "Acme Global Holdings Inc.",
  legalName: "Acme Global Holdings Inc.",
  relation: "parent",
  jurisdiction: "Delaware",
  headquarters: "Wilmington, Delaware",
  revenueEstimate: "Est. $4.1B",
  employees: "28,500"
}
```

**Badge:** Parent (Info - Blue)  
**Role:** Ultimate parent entity  
**Incorporation:** Delaware (common for US corporations)  
**Scope:** Global holding company consolidating all subsidiaries

---

### Level 2: Named Entity

#### Acme Corporation Inc.
```javascript
{
  id: "named-1",
  name: "Acme Corporation Inc.",
  legalName: "Acme Corporation Inc.",
  relation: "named",
  jurisdiction: "Delaware",
  headquarters: "Wilmington, Delaware",
  revenueEstimate: "Est. $2.4B",
  employees: "12,400",
  parentId: "parent-1"
}
```

**Badge:** Named Entity (Brand - Purple)  
**Role:** Primary operating entity matching user's search  
**Revenue Share:** 58.5% of total corporate revenue  
**Employee Share:** 43.5% of total workforce  
**Direct Subsidiaries:** 2 (Acme Manufacturing Co., Acme Materials Inc.)

---

### Level 3: Subsidiaries

#### Subsidiary 1: Acme Manufacturing Co.
```javascript
{
  id: "sub-1",
  name: "Acme Manufacturing Co.",
  legalName: "Acme Manufacturing Co.",
  relation: "subsidiary",
  jurisdiction: "Ohio",
  headquarters: "Cleveland, Ohio",
  revenueEstimate: "Est. $680M",
  employees: "3,200",
  parentId: "named-1"
}
```

**Badge:** Subsidiary (Neutral - Gray)  
**Industry Focus:** Industrial manufacturing  
**Region:** Midwest USA  
**Revenue Contribution:** 16.6% of total corporate revenue

---

#### Subsidiary 2: Acme Materials Inc.
```javascript
{
  id: "sub-2",
  name: "Acme Materials Inc.",
  legalName: "Acme Materials Inc.",
  relation: "subsidiary",
  jurisdiction: "Texas",
  headquarters: "Houston, Texas",
  revenueEstimate: "Est. $420M",
  employees: "1,800",
  parentId: "named-1"
}
```

**Badge:** Subsidiary (Neutral - Gray)  
**Industry Focus:** Raw materials and supply chain  
**Region:** South-Central USA  
**Revenue Contribution:** 10.2% of total corporate revenue

---

#### Subsidiary 3: Acme Technologies Corp.
```javascript
{
  id: "sub-4",
  name: "Acme Technologies Corp.",
  legalName: "Acme Technologies Corporation",
  relation: "subsidiary",
  jurisdiction: "California",
  headquarters: "San Jose, California",
  revenueEstimate: "Est. $890M",
  employees: "5,600",
  parentId: "parent-1"
}
```

**Badge:** Subsidiary (Neutral - Gray)  
**Industry Focus:** Technology and R&D  
**Region:** Silicon Valley, West Coast USA  
**Revenue Contribution:** 21.7% of total corporate revenue  
**Note:** Direct child of parent (not under named entity)

---

#### Subsidiary 4: Acme Industrial Solutions Ltd.
```javascript
{
  id: "sub-5",
  name: "Acme Industrial Solutions Ltd.",
  legalName: "Acme Industrial Solutions Limited",
  relation: "subsidiary",
  jurisdiction: "United Kingdom",
  headquarters: "London, United Kingdom",
  revenueEstimate: "Est. $540M",
  employees: "3,400",
  parentId: "parent-1"
}
```

**Badge:** Subsidiary (Neutral - Gray)  
**Industry Focus:** Industrial services and solutions  
**Region:** Europe (UK)  
**Revenue Contribution:** 13.2% of total corporate revenue  
**Legal Structure:** UK Limited company

---

#### Subsidiary 5: Acme Asia-Pacific Pty Ltd.
```javascript
{
  id: "sub-6",
  name: "Acme Asia-Pacific Pty Ltd.",
  legalName: "Acme Asia-Pacific Proprietary Limited",
  relation: "subsidiary",
  jurisdiction: "Australia",
  headquarters: "Sydney, Australia",
  revenueEstimate: "Est. $280M",
  employees: "1,900",
  parentId: "parent-1"
}
```

**Badge:** Subsidiary (Neutral - Gray)  
**Industry Focus:** Regional operations (Asia-Pacific)  
**Region:** Australia (APAC headquarters)  
**Revenue Contribution:** 6.8% of total corporate revenue  
**Legal Structure:** Australian Proprietary Limited

---

## Entity Relationship Types

### Parent
- **Badge Color:** Info (Blue - #eff8ff background, #175cd3 text)
- **Icon:** Building2
- **Definition:** Ultimate parent entity that owns all other entities in the corporate structure
- **Count in Tree:** 1 (Acme Global Holdings Inc.)
- **Legal Significance:** Responsible for consolidated financial reporting

### Named Entity
- **Badge Color:** Brand (Purple - #ebe9f2 background, #4f3d7f text)
- **Icon:** Building2
- **Definition:** The specific entity that matches the user's original search query
- **Count in Tree:** 1 (Acme Corporation Inc.)
- **Legal Significance:** Primary entity of interest for litigation/underwriting analysis

### Subsidiary
- **Badge Color:** Neutral (Gray - #f5f5f4 background, #535862 text)
- **Icon:** Building
- **Definition:** Entities owned and controlled by parent or named entity
- **Count in Tree:** 5 (Manufacturing, Materials, Technologies, Industrial Solutions, Asia-Pacific)
- **Legal Significance:** May be co-defendants or liable parties in corporate litigation

---

## Entity Tree Structure (Visual)

```
Acme Global Holdings Inc. [PARENT]
├─ Acme Corporation Inc. [NAMED ENTITY]
│  ├─ Acme Manufacturing Co. [SUBSIDIARY]
│  └─ Acme Materials Inc. [SUBSIDIARY]
├─ Acme Technologies Corp. [SUBSIDIARY]
├─ Acme Industrial Solutions Ltd. [SUBSIDIARY]
└─ Acme Asia-Pacific Pty Ltd. [SUBSIDIARY]
```

---

## Geographic Distribution

### By Jurisdiction
| Jurisdiction      | Entity Count | Total Revenue  | Total Employees |
|-------------------|--------------|----------------|-----------------|
| Delaware          | 2            | Est. $6.5B     | 40,900          |
| Ohio              | 1            | Est. $680M     | 3,200           |
| Texas             | 1            | Est. $420M     | 1,800           |
| California        | 1            | Est. $890M     | 5,600           |
| United Kingdom    | 1            | Est. $540M     | 3,400           |
| Australia         | 1            | Est. $280M     | 1,900           |

### By Region
| Region            | Entity Count | Revenue Contribution |
|-------------------|--------------|----------------------|
| USA               | 5            | 86.8%                |
| Europe            | 1            | 13.2%                |
| Asia-Pacific      | 1            | 6.8%                 |

---

## Entity Selection Logic

### Entity Validation Screen
1. **User Action:** Select one entity from candidate list
2. **Confirmation:** Click "Confirm Selection" button
3. **Success State:** Green banner appears with check icon
4. **Auto-Navigation:** After 1.5 seconds, proceed to Entity Tree screen
5. **Undo Option:** Press Escape key to undo confirmation before navigation

### Entity Tree Screen
- **Default State:** All entities pre-selected (checkboxes checked)
- **User Control:** Can deselect entities not relevant to analysis
- **Minimum Requirement:** Must have at least 1 entity selected to continue
- **Selection Persistence:** Selected entities carry forward to Model Output

---

## Entity Data Fields Reference

### Required Fields (All Entities)
- `id` - Unique identifier (string)
- `name` - Display name (string)
- `legalName` - Official legal name (string)
- `relation` - Entity type: "parent" | "named" | "subsidiary"
- `jurisdiction` - Incorporation jurisdiction (string, never abbreviated)
- `headquarters` - Physical headquarters location (string, "City, State/Country")

### Optional Fields
- `revenueEstimate` - Estimated annual revenue (string, formatted as "Est. $X.XB/M/K")
- `employees` - Employee count (string, formatted with K for thousands)
- `parentId` - Reference to parent entity's id (string)
- `children` - Array of child entity objects (for hierarchical data)

### Display Fields (Entity Validation Only)
- `website` - Corporate website URL (string, no https://)
- `confidence` - Match confidence: "high" | "moderate" | "low"

---

## Entity Metadata Rules

### Revenue Formatting
- Billions: "Est. $4.1B" (one decimal place)
- Millions: "Est. $680M" (no decimal for whole numbers)
- Always prefix with "Est." to indicate estimated value

### Employee Count Formatting
- Thousands: "28,500" (comma separator) or "28.5K"
- Less than 1,000: "850" (no abbreviation)
- Prefer full numbers over abbreviations for precision

### Jurisdiction Rules
- **Always full state/country names** - Never abbreviate
  - ✅ "Delaware" | ❌ "DE"
  - ✅ "California" | ❌ "CA"
  - ✅ "United Kingdom" | ❌ "UK"
- Exception: Common abbreviations in legal entity names (Inc., Ltd., LLC, S.A., Pty)

### Headquarters Format
- Pattern: "City, State/Country"
- Examples:
  - "Wilmington, Delaware" (US cities include state)
  - "London, United Kingdom" (International cities include country)
  - "São Paulo, Brazil"

---

## Entity State Management

### State Flow Through Application
1. **Starting Screen** → User searches "Acme Corporation"
2. **Entity Validation** → User selects entity → `companyName`, `legalName`, `fileName` stored
3. **Entity Tree** → User selects entities → Selected entity IDs stored
4. **Model Output** → Analysis uses selected entities

### Route State Parameters
```typescript
// Entity Validation → Entity Tree
navigate("/entity-tree", {
  state: {
    companyName: "Acme Corporation",
    legalName: "Acme Corporation Inc.",
    fileName: "submission.pdf" // if uploaded
  }
});

// Entity Tree → Model Output
navigate("/model-output", {
  state: {
    companyName: "Acme Corporation",
    legalName: "Acme Corporation Inc.",
    selectedEntities: ["parent-1", "named-1", "sub-4"], // entity IDs
    fileName: "submission.pdf"
  }
});
```

---

## Alternative Entity Datasets (For Future Use)

### Globex Industries Entity Tree (Template)
```javascript
{
  id: "parent-globex",
  name: "Globex Holdings International",
  relation: "parent",
  jurisdiction: "Delaware",
  headquarters: "New York, New York",
  revenueEstimate: "Est. $8.7B",
  employees: "42,000",
  children: [
    {
      id: "named-globex",
      name: "Globex Industries",
      relation: "named",
      jurisdiction: "Delaware",
      headquarters: "New York, New York",
      revenueEstimate: "Est. $5.2B",
      employees: "24,000"
    }
    // Additional subsidiaries...
  ]
}
```

### Wayne Enterprises Entity Tree (Template)
```javascript
{
  id: "parent-wayne",
  name: "Wayne Enterprises Inc.",
  relation: "parent",
  jurisdiction: "Delaware",
  headquarters: "Gotham City, New Jersey",
  revenueEstimate: "Est. $31.3B",
  employees: "170,000",
  children: [
    {
      id: "named-wayne",
      name: "Wayne Enterprises",
      relation: "named",
      jurisdiction: "Delaware",
      headquarters: "Gotham City, New Jersey",
      revenueEstimate: "Est. $18.5B",
      employees: "95,000"
    }
    // Additional subsidiaries...
  ]
}
```

---

## UI Component Integration

### Entity Card Display
Each entity card shows:
1. **Header:** Entity name + relation badge
2. **Legal Name Row:** Icon + legal name (may differ from display name)
3. **Jurisdiction Row:** Scale icon + jurisdiction (never abbreviated)
4. **Headquarters Row:** MapPin icon + location
5. **Revenue Row:** TrendingUp icon + estimated revenue (if available)
6. **Employees Row:** Users icon + employee count (if available)
7. **Selection:** Checkbox for multi-select (Entity Tree screen only)

### Relation Badge Styling
```javascript
const relationBadgeConfig = {
  parent: {
    label: "Parent",
    bg: "var(--status-info-bg)",
    border: "var(--status-info-border)",
    text: "var(--status-info-text)"
  },
  named: {
    label: "Named Entity",
    bg: "var(--status-brand-bg)",
    border: "var(--status-brand-border)",
    text: "var(--status-brand-text)"
  },
  subsidiary: {
    label: "Subsidiary",
    bg: "var(--status-neutral-bg)",
    border: "var(--status-neutral-border)",
    text: "var(--status-neutral-text)"
  }
};
```

---

**This entity data reference provides complete documentation for all entity-related mock data, relationships, and business rules in the Darrow Submission Enrichment Platform.**
