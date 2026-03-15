# Darrow Submission Enrichment Platform - Master Prompt

## Executive Summary
Build a pixel-perfect, production-grade React web application for Darrow's Submission Enrichment platform that transforms legal submission documents into structured, AI-enriched case intelligence. The platform features a 3-step progressive enrichment workflow (Entity Validation → Entity Tree → Model Output) with optional peer analysis triggered from within the Model Output step. Every component must use CSS custom properties from the design system (`/src/styles/theme.css`, `/src/styles/tailwind.css`) with zero hardcoded hex colors, font sizes, spacing values, or line-heights. Typography uses exclusively Inter and Commissioner fonts defined in `/src/styles/fonts.css`. Navigation uses React Router (`react-router` package, not `react-router-dom`) with routes in `/src/app/routes.tsx`, shared layout in `/src/app/layouts/root-layout.tsx`, and a `ConnectorsProvider` + `PeerConfigProvider` context wrapping `RouterProvider` in `App.tsx`.

---

## Design System Enforcement

### Token Categories
All styling MUST use CSS custom properties from `/src/styles/theme.css`:

**Color Tokens:**
- Text: `--text-primary`, `--text-secondary`, `--text-tertiary`, `--text-quaternary`, `--text-disabled`, `--text-placeholder`, `--text-white`, `--text-brand-tertiary`, `--text-brand-secondary`, `--text-error-primary`, `--text-warning-primary`, `--text-success-primary`
- Background: `--bg-primary`, `--bg-secondary`, `--bg-primary_alt`, `--bg-secondary_alt`, `--bg-tertiary`, `--bg-quaternary`, `--bg-disabled`, `--bg-brand-primary`, `--bg-brand-secondary`, `--bg-brand-solid`, `--bg-brand-solid_hover`, `--bg-error-primary`, `--bg-error-secondary`, `--bg-error-solid`, `--bg-warning-primary`, `--bg-warning-secondary`, `--bg-success-primary`, `--bg-success-secondary`
- Border: `--border-primary`, `--border-secondary`, `--border-tertiary`, `--border-disabled`, `--border-brand`, `--border-brand_alt`, `--border-error`, `--border-error_subtle`
- Foreground (Icons): `--fg-primary`, `--fg-secondary`, `--fg-tertiary`, `--fg-quaternary`, `--fg-disabled`, `--fg-brand-primary`, `--fg-brand-secondary`, `--fg-error-primary`, `--fg-warning-primary`, `--fg-success-primary`

**Spacing Tokens:**
`--spacing-none`, `--spacing-xxs`, `--spacing-xs`, `--spacing-sm`, `--spacing-md`, `--spacing-lg`, `--spacing-xl`, `--spacing-2xl`, `--spacing-3xl`, `--spacing-4xl`, `--spacing-5xl`, `--spacing-6xl`, `--spacing-7xl`, `--container-padding-desktop`, `--container-padding-mobile`

**Radius Tokens:**
`--radius-none`, `--radius-xxs`, `--radius-xs`, `--radius-sm`, `--radius-darrow-md`, `--radius-lg`, `--radius-xl`, `--radius-2xl`, `--radius-3xl`, `--radius-4xl`, `--radius-full`

**Typography Tokens:**
- Font Size: `--text-tiny`, `--text-xs`, `--text-sm`, `--text-md`, `--text-lg`, `--text-xl`, `--display-xs`, `--display-sm`, `--display-md`
- Line Height: `--line-height-tiny`, `--line-height-xs`, `--line-height-sm`, `--line-height-md`, `--line-height-lg`, `--line-height-xl`, `--line-height-display-xs`, `--line-height-display-sm`
- Font Weight: `--font-weight-normal`, `--font-weight-medium`, `--font-weight-semibold`, `--font-weight-bold`

**Shadow Tokens:**
`--shadow-xs`, `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-xl`, `--shadow-2xl`, `--shadow-brand-sm`, `--shadow-brand-lg`

**Status Badge Color Sets (Primitives):**
- Success: bg `#ecfdf3`, border `#abefc6`, text `#067647`
- Error: bg `#fef3f2`, border `#fecdca`, text `#b42318`
- Warning: bg `#fff4ed`, border `#ffd6ae`, text `#bc1b06`
- Info: bg `#eff8ff`, border `#b2ddff`, text `#175cd3`
- Pending: bg `#fefbe8`, border `#fde272`, text `#a15c07`
- Neutral: bg `#f5f5f4`, border `#d7d3d0`, text `#535862`
- Brand: bg `#ebe9f2`, border `#d7d2e4`, text `#4f3d7f`

### Font Usage Rules
- **Running text (body)**: `--text-md` / `--font-weight-normal` / `--line-height-md` (16px/24px)
- **Dense UI (tables, cards, labels)**: `--text-sm` / `--font-weight-normal` or `--font-weight-semibold` / `--line-height-sm` (14px/22px)
- **Long-form reading**: `--text-lg` / `--font-weight-normal` / `--line-height-lg` (18px/26px)
- **Section labels (caps)**: `--text-tiny` / `--font-weight-semibold` / uppercase / letter-spacing 0.06em
- **Supporting sublabels**: `--text-xs` / `--font-weight-medium` / `--line-height-xs` (12px/18px)
- **Never use font-weight 300 (Light)**

### Animation Standards
- Entry animations: Staggered `motion.div` with 50-80ms delay between children
- Exit animations: `AnimatePresence` for modals, toasts, dropdowns, panels
- Transition timing: 150-250ms ease for micro-interactions, 300-400ms ease for modals
- Hover states: Scale 1.02, brightness 1.05, or border color change
- Loading states: Shimmer gradient using `--bg-quaternary` → `--bg-tertiary` → `--bg-quaternary`, 1.5s loop

---

## Application Architecture

### Tech Stack
- **Framework**: React 18.3.1 with TypeScript
- **Routing**: `react-router` 7.13.0 (NOT `react-router-dom`)
- **Animation**: `motion` (Motion React, formerly Framer Motion) imported as `import { motion, AnimatePresence } from 'motion/react'`
- **Styling**: Tailwind CSS v4 + CSS custom properties
- **Charts**: @nivo/bar, @nivo/line, @nivo/pie, @nivo/radar
- **Icons**: lucide-react
- **Drag & Drop**: react-dnd + react-dnd-html5-backend

### File Structure
```
/src/app/
├── App.tsx (RouterProvider + ConnectorsProvider + PeerConfigProvider)
├── routes.tsx (React Router configuration)
├── layouts/
│   └── root-layout.tsx (Shared shell with Torch sidebar)
├── pages/
│   ├── starting-screen.tsx (Entry point)
│   ├── entity-validation.tsx (Step 1)
│   ├── entity-tree.tsx (Step 2)
│   ├── model-output.tsx (Step 3)
│   ├── peer-criteria.tsx (Optional peer flow 1)
│   ├── peer-group.tsx (Optional peer flow 2)
│   └── case-insight-detail.tsx (Drill-down view)
├── components/
│   ├── ui/button.tsx (Shared Button component - NO Radix dependencies)
│   ├── progress-stepper.tsx (3-step progress bar)
│   ├── file-upload-zone.tsx (Drag & drop upload)
│   ├── peer-config-modal.tsx (Peer analysis trigger)
│   ├── connectors-context.tsx (Global connector state)
│   ├── peer-config-context.tsx (Peer analysis state)
│   └── model-output/
│       ├── bottom-lines.tsx (Financial metrics tab)
│       ├── future-tab.tsx (Future damages tab)
│       ├── back-tab.tsx (Back damages tab)
│       └── submission-data-tab.tsx (Raw submission data)
└── styles/
    ├── index.css (Global imports)
    ├── theme.css (CSS custom properties - ALL design tokens)
    ├── tailwind.css (Tailwind v4 config)
    └── fonts.css (Font face definitions)
```

### Context Providers
1. **ConnectorsProvider** (`/src/app/components/connectors-context.tsx`): Manages data connector state (Azure Blob, Google Drive, REST APIs, etc.)
2. **PeerConfigProvider** (`/src/app/components/peer-config-context.tsx`): Stores peer analysis configuration (industry codes, state filters, revenue ranges)

---

## User Journey Overview

### Main Flow (3 Steps)
1. **Starting Screen** → User uploads submission document or enters company name → "Analyze Submission" button navigates to Entity Validation
2. **Entity Validation** (Step 1/3) → AI extracts entities from document, presents confidence scores, user confirms/rejects → "Continue" navigates to Entity Tree
3. **Entity Tree** (Step 2/3) → Hierarchical org chart shows corporate structure, user can expand/collapse branches, add/remove entities → "Continue" navigates to Model Output
4. **Model Output** (Step 3/3) → Tabbed interface shows Bottom Lines (financial metrics), Future (forward damages), Back (historical damages), Submission Data, and Peer Comparative (trigger point for optional peer flow)

### Optional Peer Flow (Triggered from Model Output)
- **Peer Comparative Tab** → User clicks "Configure Peer Group" button → Opens `PeerConfigModal` → User selects criteria → Modal closes and user can click "Start Peer Analysis"
- **Peer Criteria** (Standalone step) → User defines industry, state, revenue, employee count filters → "Find Peers" navigates to Peer Group
- **Peer Group** (Standalone step) → Drag & drop peer ranking, similarity scores, comparative metrics → "Apply to Model" navigates back to Model Output with peer data populated

---

## Component-by-Component Prompts

### TICKET-001: Starting Screen Component
**File**: `/src/app/pages/starting-screen.tsx`

**Visual Design**:
Create a centered hero screen with a subtle radial gradient background (from `--bg-secondary` at center to `--bg-primary` at edges). The layout features a staggered entrance animation where the logo fades in first (200ms delay), then the heading (300ms delay), then the description (400ms delay), and finally the input area (500ms delay). The component is vertically centered using flexbox with `--container-padding-desktop` horizontal padding.

**Components**:
- **Darrow Logo**: SVG wordmark (48px height) in `--fg-brand-primary`, centered, with 0-200ms fade-in
- **Heading**: "Submission Enrichment Platform" using `--display-sm` / `--font-weight-bold` / `--line-height-display-sm`, color `--text-primary`, 200-300ms fade-in + translateY(-10px)
- **Subheading**: "Transform legal submissions into actionable intelligence" using `--text-lg` / `--font-weight-normal` / `--line-height-lg`, color `--text-tertiary`, 300-400ms fade-in + translateY(-10px)
- **Company Name Input**: 
  - Label: "Company Name" using `--text-sm` / `--font-weight-semibold` / `--line-height-sm`, color `--text-secondary`
  - Input field: 48px height, `--border-secondary` border, `--radius-darrow-md` corners, `--text-md` / `--line-height-md` text
  - Autocomplete dropdown: Shows top 5 Fortune 500 companies as suggestions (Walmart, Amazon, Apple, CVS Health, UnitedHealth Group) when user types 2+ characters
  - Dropdown items: 40px height, `--text-sm`, hover state with `--bg-brand-primary` background
- **File Upload Zone**: 
  - Import from `/src/app/components/file-upload-zone.tsx`
  - Dashed border `--border-brand` with `--radius-xl` corners
  - Icon: Upload cloud icon (32px) in `--fg-brand-secondary`
  - Text: "Drop PDF or DOCX here, or click to browse" in `--text-sm` / `--text-quaternary`
  - Active drag state: Solid border `--border-brand_alt`, background `--bg-brand-primary`
  - File preview: Shows filename with Trash icon button to remove
- **CTA Button**:
  - Import `<Button />` from `/src/app/components/ui/button.tsx`
  - Full width, 44px height, `variant="primary"` (bg `--bg-brand-solid`, text `--text-white`)
  - Text: "Analyze Submission" with ArrowRight icon (16px)
  - Disabled state: opacity 0.5, cursor not-allowed when no company name AND no file uploaded
  - Enabled state: `--shadow-brand-sm` shadow
  - onClick: `navigate('/entity-validation', { state: { companyName, fileName } })`
- **Helper Text**: Below button, `--text-xs` / `--text-quaternary`, "Enter a company name or upload a document to begin" (only visible when button is disabled, with AnimatePresence height animation)

**Token Compliance**:
- ✅ NO hardcoded colors (use `--bg-*`, `--text-*`, `--border-*`, `--fg-*`)
- ✅ NO hardcoded spacing (use `--spacing-*`, `--container-padding-desktop`)
- ✅ NO hardcoded font sizes (use `--text-*`, `--display-*`)
- ✅ NO hardcoded line heights (use `--line-height-*`)
- ✅ NO hardcoded border radius (use `--radius-*`)
- ✅ NO hardcoded shadows (use `--shadow-*`)
- ✅ Font family: `'Inter', sans-serif` only

**Functional Requirements**:
- Track `companyName` and `uploadedFile` state
- Enable "Analyze Submission" button only when companyName OR uploadedFile exists
- Navigate to `/entity-validation` with state payload `{ companyName, fileName }`
- Staggered motion.div animations with 50-100ms delays

---

### TICKET-002: Progress Stepper Component
**File**: `/src/app/components/progress-stepper.tsx`

**Visual Design**:
A horizontal progress indicator showing 3 steps: "Entity Validation", "Entity Tree", and "Model Output". The stepper is fixed to the top of the main content area (below the header/navigation if present) with a subtle bottom border (`--border-primary`). Each step is represented by a circle (32px diameter) connected by horizontal lines (2px thick). Active step has a filled circle with `--bg-brand-solid`, completed steps have a checkmark icon inside a filled circle, and future steps have an outlined circle with `--border-secondary`.

**Components**:
- **Step Circle**:
  - Completed: Circle filled with `--bg-brand-solid`, white Check icon (16px)
  - Active: Circle filled with `--bg-brand-solid`, white step number inside (`--text-sm` / `--font-weight-semibold`)
  - Upcoming: Circle outlined 2px `--border-secondary`, step number in `--text-quaternary`
  - Diameter: 32px
  - Transition: All 200ms ease
- **Connector Line**:
  - Completed: 2px solid `--bg-brand-solid`
  - Incomplete: 2px solid `--border-secondary`
  - Width: Flexbox flex-1 (auto-distributes space)
- **Step Label**:
  - Below circle, `--text-sm` / `--font-weight-semibold` / `--line-height-sm`
  - Active: `--text-primary`
  - Completed: `--text-brand-secondary`
  - Upcoming: `--text-quaternary`
  - Max-width: 120px, text-align: center

**Props Interface**:
```typescript
interface ProgressStepperProps {
  currentStep: 1 | 2 | 3; // 1 = Entity Validation, 2 = Entity Tree, 3 = Model Output
  steps: Array<{ id: number; label: string; path: string }>;
}
```

**Token Compliance**:
- ✅ Circle size: 32px (hardcoded but approved for component spec)
- ✅ Border width: 2px (hardcoded but approved for component spec)
- ✅ Colors: `--bg-brand-solid`, `--border-secondary`, `--text-primary`, `--text-brand-secondary`, `--text-quaternary`
- ✅ Font: `--text-sm`, `--font-weight-semibold`, `--line-height-sm`
- ✅ Spacing: `--spacing-md` gap between steps

**Usage Example**:
```tsx
<ProgressStepper 
  currentStep={1} 
  steps={[
    { id: 1, label: "Entity Validation", path: "/entity-validation" },
    { id: 2, label: "Entity Tree", path: "/entity-tree" },
    { id: 3, label: "Model Output", path: "/model-output" }
  ]} 
/>
```

---

### TICKET-003: Entity Validation Page
**File**: `/src/app/pages/entity-validation.tsx`

**Visual Design**:
The page displays AI-extracted entities from the submission document with confidence scores and manual override controls. The layout uses a 2-column grid: left side shows the original document preview (if uploaded), right side shows extracted entity cards with staggered entrance animations (100ms delay per card). Each entity card has a confidence meter, AI label, and approve/reject buttons.

**Components**:
- **Page Header**:
  - Title: "Entity Validation" using `--display-xs` / `--font-weight-bold` / `--line-height-display-xs`, color `--text-primary`
  - Subtitle: "Review and confirm AI-extracted entities from submission" using `--text-md` / `--text-tertiary`
  - Padding: `--spacing-3xl` top/bottom, `--container-padding-desktop` left/right
- **Progress Stepper**: Import from `/src/app/components/progress-stepper.tsx`, currentStep={1}
- **Entity Card** (repeating):
  - Border: 1px solid `--border-primary`, `--radius-xl` corners
  - Background: `--bg-primary`
  - Padding: `--spacing-xl`
  - Hover state: Border changes to `--border-brand`, `--shadow-sm`
  - **Entity Name**: `--text-lg` / `--font-weight-semibold` / `--text-primary`
  - **Entity Type Badge**: Pill shape with `--radius-full`, `--text-xs` / `--font-weight-medium`, brand badge colors (bg `#ebe9f2`, border `#d7d2e4`, text `#4f3d7f`)
  - **Confidence Meter**:
    - Label: "AI Confidence: 94%" in `--text-sm` / `--text-quaternary`
    - Progress bar: 4px height, `--bg-tertiary` background, filled portion `--bg-brand-solid` with `--radius-full` ends
    - Width: 100% of card
  - **AI Label**: Small badge with robot icon, "AI Generated" text, `--text-tiny` / `--font-weight-semibold`, bg `--bg-brand-primary`, text `--text-brand-secondary`, `--radius-full`
  - **Action Buttons**:
    - Row layout with `--spacing-md` gap
    - "Approve" button: `<Button variant="primary">` with Check icon
    - "Reject" button: `<Button variant="secondary">` with X icon
    - "Edit" button: `<Button variant="ghost">` with Edit3 icon

**Sample Entities**:
1. **Acme Corporation** (Defendant, 94% confidence, Type: Corporation)
2. **John Doe** (Plaintiff, 89% confidence, Type: Individual)
3. **California Superior Court** (Jurisdiction, 97% confidence, Type: Court)
4. **ERISA Violation** (Cause of Action, 91% confidence, Type: Legal Claim)
5. **Pension Benefits Inc.** (Related Entity, 82% confidence, Type: Corporation)

**Bottom Action Bar**:
- Fixed to bottom of viewport, `--bg-primary` background, top border `--border-primary`
- Padding: `--spacing-xl` vertical, `--container-padding-desktop` horizontal
- Left side: "5 entities extracted" in `--text-sm` / `--text-quaternary`
- Right side: Row of buttons
  - "Back" button: `<Button variant="secondary">` navigates to `/`
  - "Continue" button: `<Button variant="primary">` with ArrowRight icon, navigates to `/entity-tree`
  - Disabled if no entities approved
  - `--shadow-brand-lg` on Continue button

**Token Compliance**:
- ✅ All colors use CSS variables
- ✅ All spacing uses `--spacing-*` tokens
- ✅ All typography uses `--text-*`, `--line-height-*`, `--font-weight-*`
- ✅ All borders use `--border-*` tokens
- ✅ All radius uses `--radius-*` tokens

**Functional Requirements**:
- Fetch location.state.companyName and location.state.fileName from React Router
- Display 5 mock entities with confidence scores 82-97%
- Track approved/rejected state per entity
- Enable "Continue" button only when at least 1 entity approved
- Stagger card entrance animations 100ms apart

---

### TICKET-004: Entity Tree Page
**File**: `/src/app/pages/entity-tree.tsx`

**Visual Design**:
A hierarchical organization chart showing corporate structure with parent-subsidiary relationships. The diagram uses a tree layout with the root company at the top, branches flowing downward, and connection lines between related entities. Users can expand/collapse branches, add new entities via a "+" button, and remove entities via hover actions. The background has a subtle grid pattern using `--border-tertiary` for visual reference.

**Components**:
- **Page Header**: Same structure as Entity Validation
  - Title: "Entity Tree"
  - Subtitle: "Map organizational structure and relationships"
- **Progress Stepper**: currentStep={2}
- **Tree Diagram Canvas**:
  - Background: `--bg-primary` with subtle grid pattern (16px squares, `--border-tertiary` 1px lines)
  - Zoom controls: Bottom-right corner, "+" and "-" buttons for zoom in/out, "Reset" button
  - Pan controls: Click and drag canvas to pan
- **Entity Node**:
  - Shape: Rounded rectangle, `--radius-lg`, `--border-primary` border, `--bg-primary` fill
  - Dimensions: 200px width, auto height (min 80px)
  - Padding: `--spacing-lg`
  - **Company Name**: `--text-md` / `--font-weight-semibold` / `--text-primary`
  - **Entity Type**: `--text-xs` / `--text-quaternary`, e.g., "Parent Company", "Subsidiary"
  - **Ownership %**: Badge with `--text-tiny`, brand badge colors, e.g., "100% owned"
  - **Expand/Collapse Icon**: ChevronDown/ChevronUp (16px) in top-right corner when node has children
  - **Add Child Button**: Plus icon (16px) in bottom-center, only visible on hover, `--fg-brand-primary`
  - **Remove Button**: X icon (16px) in top-right corner on hover, `--fg-error-primary`
  - Hover state: Border `--border-brand`, `--shadow-sm`
  - Selected state: Border 2px `--border-brand_alt`, bg `--bg-brand-primary`
- **Connection Lines**:
  - SVG paths connecting parent to child nodes
  - 2px stroke, `--border-secondary` color
  - Curved bezier paths for organic feel
  - Animated draw-in on expand (300ms ease)

**Sample Tree Structure**:
```
Acme Corporation (Parent, 100%)
├── Acme Manufacturing LLC (Subsidiary, 100%)
│   ├── Acme Plastics Division (Subsidiary, 100%)
│   └── Acme Metals Corp (Subsidiary, 75%)
├── Acme Services Inc (Subsidiary, 100%)
└── Acme International Holdings (Subsidiary, 51%)
```

**Bottom Action Bar**:
- Same structure as Entity Validation
- Left: "6 entities in tree" count
- Right: "Back" and "Continue to Model Output" buttons

**Token Compliance**:
- ✅ Node dimensions: 200px width approved for component spec
- ✅ All colors, spacing, typography use CSS variables
- ✅ Grid pattern: 16px squares (approved for component spec)

**Functional Requirements**:
- Render hierarchical tree using SVG or HTML+CSS
- Support expand/collapse of child nodes with AnimatePresence
- Add entity modal with form (name, type, ownership %)
- Remove entity with confirmation toast
- Zoom and pan controls
- Navigate to `/model-output` on Continue

---

### TICKET-005: Model Output Page (Tabs Container)
**File**: `/src/app/pages/model-output.tsx`

**Visual Design**:
The final step presents AI-generated financial models and damage estimates in a tabbed interface. Five tabs: "Bottom Lines", "Future", "Back", "Submission Data", and "Peer Comparative". The tab bar is fixed below the progress stepper with underline style (no filled backgrounds). Each tab content area has its own layout and components.

**Components**:
- **Page Header**: 
  - Title: "Model Output"
  - Subtitle: "AI-generated financial analysis and damage estimates"
- **Progress Stepper**: currentStep={3}
- **Tab Bar**:
  - Underline style only (per guidelines, no filled or pill tabs)
  - Active tab: `--text-sm` / `--font-weight-semibold` / `--text-primary`, 2px underline `--border-brand_alt`
  - Inactive tab: `--text-sm` / `--font-weight-medium` / `--text-quaternary`
  - Hover state: `--text-secondary`
  - Transition: All 150ms ease
  - Tab labels: "Bottom Lines", "Future", "Back", "Submission Data", "Peer Comparative"
  - Gap between tabs: `--spacing-3xl`
- **Tab Content Area**:
  - Padding: `--spacing-3xl` all sides
  - Min height: 600px
  - Background: `--bg-primary`

**Tab Content Components** (each in separate file):
1. **Bottom Lines Tab**: Import from `/src/app/components/model-output/bottom-lines.tsx`
2. **Future Tab**: Import from `/src/app/components/model-output/future-tab.tsx`
3. **Back Tab**: Import from `/src/app/components/model-output/back-tab.tsx`
4. **Submission Data Tab**: Import from `/src/app/components/model-output/submission-data-tab.tsx`
5. **Peer Comparative Tab**: Shows "Configure Peer Group" button that opens PeerConfigModal

**Bottom Action Bar**:
- Left: Export button (dropdown with PDF, CSV, JSON options)
- Right: "Done" button navigates to `/` (starting screen)

**Token Compliance**:
- ✅ Tab underline: 2px (approved for component spec)
- ✅ All colors, spacing, typography use CSS variables

**Functional Requirements**:
- Track active tab state (default: "Bottom Lines")
- Lazy load tab content (only render active tab)
- AnimatePresence for tab switching (fade + slide)
- "Configure Peer Group" button opens PeerConfigModal
- Export dropdown generates mock PDF/CSV/JSON

---

### TICKET-006: Bottom Lines Tab Component
**File**: `/src/app/components/model-output/bottom-lines.tsx`

**Visual Design**:
Displays key financial metrics in a card grid layout with large numbers, trend indicators, and mini sparkline charts. The metrics include Revenue, EBITDA, Net Income, Assets, Liabilities, and Equity. Each metric card has an AI confidence badge and a "View Details" expand button.

**Components**:
- **Metric Card** (6 cards in 2-row grid):
  - Border: 1px solid `--border-primary`, `--radius-xl` corners
  - Background: `--bg-primary`
  - Padding: `--spacing-xl`
  - Hover: Border `--border-brand`, `--shadow-sm`
  - **Label**: `--text-sm` / `--font-weight-medium` / `--text-quaternary`, e.g., "Revenue"
  - **Value**: `--display-md` / `--font-weight-bold` / `--text-primary`, e.g., "$91.1M" (use M/K abbreviations)
  - **AI Confidence**: Badge with `--text-tiny`, "Est. 94%", brand badge colors
  - **Trend Indicator**: Arrow icon (16px) + percentage change, e.g., "↑ 12.3%" in success colors or "↓ 3.2%" in error colors
  - **Mini Sparkline**: Nivo Line chart (60px height, 100px width), single line, no axes, `--fg-brand-primary` stroke
  - **Expand Button**: ChevronDown icon, toggles detail panel below

**Sample Data**:
1. Revenue: $91.1M (Est. 94%, ↑ 12.3%)
2. EBITDA: $18.5M (Est. 89%, ↑ 8.7%)
3. Net Income: $12.3M (Est. 91%, ↑ 15.2%)
4. Assets: $142.7M (Est. 96%, ↑ 5.4%)
5. Liabilities: $67.2M (Est. 93%, ↓ 2.1%)
6. Equity: $75.5M (Est. 95%, ↑ 11.8%)

**Detail Panel** (expandable):
- Background: `--bg-secondary`
- Padding: `--spacing-lg`
- Border-radius: `--radius-lg`
- Shows quarterly breakdown table with 4 quarters
- Table headers: `--text-xs` / `--font-weight-semibold` / uppercase / letter-spacing 0.06em / `--text-quaternary`
- Table rows: `--text-sm` / `--text-primary`, bottom border `--border-tertiary`

**Token Compliance**:
- ✅ Sparkline dimensions: 60px × 100px (approved for component spec)
- ✅ All colors, spacing, typography use CSS variables

**Functional Requirements**:
- Toggle expand/collapse per card with AnimatePresence height animation
- Render sparklines using @nivo/line with tokenized colors
- Format currency with M/K suffix
- Calculate trend percentage from mock quarterly data

---

### TICKET-007: Future Tab Component
**File**: `/src/app/components/model-output/future-tab.tsx`

**Visual Design**:
Projects future damages over a 5-year timeline using a stacked bar chart and year-over-year growth assumptions. The top section shows total projected damages with a large number and confidence range. The bottom section shows a Nivo Bar chart with quarterly projections.

**Components**:
- **Summary Card**:
  - Border: 1px solid `--border-primary`, `--radius-xl`
  - Background: `--bg-primary`
  - Padding: `--spacing-2xl`
  - **Label**: "Total Projected Damages (5 Years)" in `--text-md` / `--text-quaternary`
  - **Value**: `--display-md` / `--font-weight-bold` / `--text-primary`, e.g., "$42.7M"
  - **Confidence Range**: `--text-sm` / `--text-tertiary`, e.g., "Est. Range: $38.1M – $47.3M"
  - **AI Label**: Brand badge, "Model: GPT-4 + Legal Precedents"
- **Projection Chart**:
  - Nivo ResponsiveBar component
  - Height: 400px
  - X-axis: Years (2026, 2027, 2028, 2029, 2030)
  - Y-axis: Damages in millions ($M)
  - Bars: Stacked by category (Lost Wages, Medical Costs, Punitive)
  - Colors: Use status primitives (success bg for Lost Wages, warning bg for Medical, error bg for Punitive)
  - Grid lines: `--border-tertiary`, 1px
  - Axis labels: `--text-xs` / `--text-quaternary`
  - Tooltip: Custom component with `--bg-primary`, `--border-primary`, `--shadow-lg`

**Sample Data**:
```javascript
[
  { year: '2026', lostWages: 5.2, medicalCosts: 2.1, punitive: 1.8 },
  { year: '2027', lostWages: 6.8, medicalCosts: 2.7, punitive: 2.3 },
  { year: '2028', lostWages: 8.9, medicalCosts: 3.5, punitive: 3.0 },
  { year: '2029', lostWages: 11.6, medicalCosts: 4.6, punitive: 3.9 },
  { year: '2030', lostWages: 15.1, medicalCosts: 6.0, punitive: 5.1 },
]
```

**Token Compliance**:
- ✅ Chart height: 400px (approved for component spec)
- ✅ All colors use status primitives or CSS variables
- ✅ Grid, axes, labels use tokenized typography and borders

**Functional Requirements**:
- Render Nivo ResponsiveBar with tokenized theme
- Custom tooltip component
- Interactive legend (click to toggle categories)
- Export chart as PNG button

---

### TICKET-008: Back Tab Component
**File**: `/src/app/components/model-output/back-tab.tsx`

**Visual Design**:
Shows historical damages already incurred, organized by category with detailed line-item breakdowns. Uses an accordion layout where each category can expand to show subcategories and individual line items.

**Components**:
- **Category Accordion**:
  - Header: `--text-md` / `--font-weight-semibold` / `--text-primary`, ChevronDown icon (20px)
  - Background: `--bg-primary`, border-bottom `--border-primary`
  - Padding: `--spacing-lg` vertical, `--spacing-xl` horizontal
  - Expanded content: `--bg-secondary`, padding `--spacing-lg`
  - Hover: Background `--bg-brand-primary`
- **Category Total**: Right-aligned in header, `--text-lg` / `--font-weight-bold` / `--text-primary`, e.g., "$12.3M"
- **Line Item Row**:
  - 3-column layout: Label (left), AI badge (center), Amount (right)
  - Label: `--text-sm` / `--text-secondary`
  - AI badge: `--text-tiny`, brand badge colors, "AI" icon
  - Amount: `--text-sm` / `--font-weight-semibold` / `--text-primary`
  - Bottom border: `--border-tertiary`
  - Padding: `--spacing-md` vertical

**Sample Categories**:
1. **Lost Wages**: $7.8M
   - Base salary loss: $5.2M (AI)
   - Bonus/commission loss: $1.4M (AI)
   - Benefits value: $1.2M (AI)
2. **Medical Expenses**: $3.1M
   - Past treatment costs: $2.3M (AI)
   - Rehabilitation: $0.5M (AI)
   - Equipment: $0.3M (AI)
3. **Emotional Distress**: $1.4M
   - Pain and suffering: $0.9M (AI)
   - Loss of consortium: $0.5M (AI)

**Token Compliance**:
- ✅ All colors, spacing, typography use CSS variables
- ✅ Accordion animation with AnimatePresence

**Functional Requirements**:
- Toggle accordion expand/collapse
- Smooth height animation (300ms ease)
- Calculate category totals from line items
- "Add Line Item" button opens modal form

---

### TICKET-009: Submission Data Tab Component
**File**: `/src/app/components/model-output/submission-data-tab.tsx`

**Visual Design**:
Displays the raw extracted data from the submission document in a structured field-value table format. Fields are organized into sections (Case Information, Parties, Jurisdictional Details, Financial Data) with section headers using the caps label style.

**Components**:
- **Section Header**:
  - `--text-tiny` / `--font-weight-semibold` / uppercase / letter-spacing 0.06em / `--text-quaternary`
  - Border-bottom: 1px solid `--border-primary`
  - Padding-bottom: `--spacing-md`
  - Margin-top: `--spacing-3xl`
- **Field Row**:
  - 2-column layout: Label (40% width) + Value (60% width)
  - Padding: `--spacing-md` vertical
  - Border-bottom: `--border-tertiary`
  - Label: `--text-sm` / `--font-weight-medium` / `--text-quaternary`
  - Value: `--text-sm` / `--text-primary`
  - If AI-generated, add small "AI" badge next to value

**Sample Data**:
**Case Information**
- Case Name: Doe v. Acme Corporation (AI)
- Docket Number: 2:24-cv-12345 (AI)
- Filing Date: Mar 12, 2024 (AI)
- Status: Active (AI)

**Parties**
- Plaintiff: John Doe (AI)
- Defendant: Acme Corporation (AI)
- Plaintiff Counsel: Smith & Associates (AI)
- Defense Counsel: BigLaw LLP (AI)

**Jurisdictional Details**
- Court: California Superior Court (AI)
- Jurisdiction: Federal (AI)
- Cause of Action: ERISA (AI)

**Financial Data**
- Claimed Damages: $42.7M (AI)
- Settlement Demand: $35.0M (AI)

**Token Compliance**:
- ✅ All colors, spacing, typography use CSS variables
- ✅ Section headers use caps label style per guidelines

**Functional Requirements**:
- Render field-value pairs from mock data object
- Show AI badge for AI-generated fields
- "Edit" button per field opens inline editor
- "Export as JSON" button

---

### TICKET-010: Peer Config Modal Component
**File**: `/src/app/components/peer-config-modal.tsx`

**Visual Design**:
A centered modal (600px width) that allows users to configure peer group criteria before starting peer analysis. The modal has a dark overlay background (rgba(0,0,0,0.6)) and slides in from the center with a scale animation (0.95 → 1.0, 250ms ease).

**Components**:
- **Modal Overlay**: 
  - Background: rgba(0,0,0,0.6)
  - Blur: backdrop-filter blur(4px)
  - AnimatePresence fade in/out
- **Modal Container**:
  - Width: 600px
  - Border-radius: `--radius-2xl`
  - Background: `--bg-primary`
  - Border: 1px solid `--border-primary`
  - Shadow: `--shadow-2xl`
  - Padding: `--spacing-3xl`
- **Modal Header**:
  - Title: "Configure Peer Group" using `--text-xl` / `--font-weight-bold` / `--text-primary`
  - Close button: X icon (20px) in top-right, `--fg-tertiary`
- **Form Fields**:
  - **Industry Selector**: Dropdown with NAICS codes
    - Label: "Industry (NAICS)" in `--text-sm` / `--font-weight-semibold` / `--text-secondary`
    - Options: Manufacturing (31-33), Retail (44-45), Healthcare (62), Finance (52), Technology (51)
  - **State Filter**: Multi-select checkboxes
    - Label: "States" in `--text-sm` / `--font-weight-semibold` / `--text-secondary`
    - Checkboxes: California, New York, Texas, Florida, Illinois
  - **Revenue Range**: Dual slider
    - Label: "Revenue Range" in `--text-sm` / `--font-weight-semibold` / `--text-secondary`
    - Min: $1M, Max: $500M
    - Slider track: `--bg-tertiary`, filled portion `--bg-brand-solid`
    - Thumb: 20px circle, `--bg-brand-solid`, border 2px `--border-primary`
  - **Employee Count**: Dual slider
    - Label: "Employee Count" in `--text-sm` / `--font-weight-semibold` / `--text-secondary`
    - Min: 10, Max: 10,000
- **Action Buttons**:
  - Row layout, right-aligned
  - "Cancel" button: `<Button variant="secondary">` closes modal
  - "Start Peer Analysis" button: `<Button variant="primary">` saves config to PeerConfigContext and navigates to `/peer-criteria`

**Token Compliance**:
- ✅ Modal dimensions: 600px width (approved for component spec)
- ✅ Overlay blur: 4px (approved for component spec)
- ✅ All colors, spacing, typography use CSS variables

**Functional Requirements**:
- Click outside modal to close
- Escape key to close
- Save configuration to PeerConfigContext
- Navigate to `/peer-criteria` on "Start Peer Analysis"

---

### TICKET-011: Peer Criteria Page
**File**: `/src/app/pages/peer-criteria.tsx`

**Visual Design**:
A form-based screen where users define peer selection criteria (industry codes, state filters, revenue ranges, employee counts). The page has a similar layout to Entity Validation but with form fields instead of cards. Shows a live count of "X matching companies" as filters change.

**Components**:
- **Page Header**:
  - Title: "Peer Criteria"
  - Subtitle: "Define criteria for peer group selection"
- **Criteria Form**:
  - Same form fields as PeerConfigModal (but full-page layout, not modal)
  - Each field in a card with `--border-primary`, `--radius-xl`
  - Padding: `--spacing-xl` per card
  - Gap between cards: `--spacing-lg`
- **Matching Count Banner**:
  - Fixed top banner below header
  - Background: `--bg-brand-primary`
  - Padding: `--spacing-lg` vertical, `--container-padding-desktop` horizontal
  - Text: "142 companies match your criteria" in `--text-md` / `--font-weight-semibold` / `--text-brand-secondary`
  - Updates in real-time as filters change (debounced 300ms)

**Bottom Action Bar**:
- Left: "Back to Model Output" button
- Right: "Find Peers" button (disabled if 0 matches)

**Token Compliance**:
- ✅ All colors, spacing, typography use CSS variables

**Functional Requirements**:
- Read initial config from PeerConfigContext
- Update matching count on filter change (mock calculation)
- Navigate to `/peer-group` on "Find Peers"

---

### TICKET-012: Peer Group Page
**File**: `/src/app/pages/peer-group.tsx`

**Visual Design**:
Shows a ranked list of peer companies with drag-and-drop reordering, similarity scores, and comparative metrics. The top section has a summary card with average similarity score and distribution chart. The bottom section is a draggable list of peer cards.

**Components**:
- **Page Header**:
  - Title: "Peer Group"
  - Subtitle: "Review and rank similar companies"
- **Summary Card**:
  - Border: 1px solid `--border-primary`, `--radius-xl`
  - Background: `--bg-primary`
  - Padding: `--spacing-2xl`
  - **Average Similarity**: `--display-sm` / `--font-weight-bold` / `--text-primary`, e.g., "87%"
  - **Distribution Chart**: Nivo Pie chart showing similarity buckets (90-100%, 80-90%, 70-80%)
  - Chart dimensions: 200px diameter
- **Peer Card** (draggable list):
  - DndProvider with HTML5Backend
  - Each card has drag handle (6 dots icon on left)
  - Border: 1px solid `--border-primary`, `--radius-lg`
  - Background: `--bg-primary`
  - Hover: `--shadow-sm`, cursor grab
  - Dragging: `--shadow-lg`, opacity 0.8, cursor grabbing
  - **Rank Number**: Left side, `--text-lg` / `--font-weight-bold` / `--text-quaternary`
  - **Company Name**: `--text-md` / `--font-weight-semibold` / `--text-primary`
  - **Similarity Score**: Right side, circular badge (40px diameter), `--text-sm` / `--font-weight-bold`, brand badge colors, e.g., "91%"
  - **Metrics Row**: Below name, 3 mini metrics (Revenue, Employees, State), `--text-xs` / `--text-quaternary`

**Sample Peer Companies**:
1. Beta Manufacturing Corp (91%, $95M rev, 450 employees, CA)
2. Gamma Industries LLC (89%, $88M rev, 380 employees, CA)
3. Delta Enterprises Inc (87%, $102M rev, 520 employees, NY)
4. Epsilon Corp (84%, $79M rev, 340 employees, TX)
5. Zeta Holdings (81%, $71M rev, 290 employees, FL)

**Bottom Action Bar**:
- Left: "Back" button
- Right: "Apply to Model" button (saves peer group and navigates to `/model-output`)

**Token Compliance**:
- ✅ Pie chart diameter: 200px (approved)
- ✅ Similarity badge: 40px (approved)
- ✅ All colors, spacing, typography use CSS variables

**Functional Requirements**:
- react-dnd drag-and-drop list reordering
- Update rank numbers on reorder
- Save peer group to PeerConfigContext
- Navigate to `/model-output` with peer data

---

### TICKET-013: Case Insight Detail Page
**File**: `/src/app/pages/case-insight-detail.tsx`

**Visual Design**:
A drill-down detail view for individual case insights (accessed from Model Output → Back tab → click case reference). Shows full case metadata, timeline, documents, and related precedents in a long-form article layout.

**Components**:
- **Breadcrumb Navigation**:
  - Top-left, `--text-sm` / `--text-tertiary`
  - "Model Output > Back > Case #12345"
  - Links use `--text-brand-tertiary`, underline on hover
- **Case Header**:
  - **Case Name**: `--display-sm` / `--font-weight-bold` / `--text-primary`, e.g., "Doe v. Acme Corporation"
  - **Docket Number**: `--text-md` / `--text-quaternary` with external link icon (opens in new tab)
  - **Status Badge**: Pill with status colors (Settled = success, Dismissed = error, Ongoing = info)
  - **Filed Date**: `--text-sm` / `--text-quaternary`, e.g., "Filed: Mar 12, 2024"
- **Info Grid**:
  - 2-column layout
  - Field-value pairs (same style as Submission Data tab)
  - Jurisdiction, Court, Cause of Action, Outcome, Settlement Amount
- **Timeline Section**:
  - Vertical timeline with dots and lines
  - Event cards: Date on left, description on right
  - Dots: 12px circles, `--bg-brand-solid`
  - Lines: 2px solid `--border-secondary`, connecting dots
  - Event dates: `--text-xs` / `--font-weight-semibold` / `--text-quaternary`
  - Event descriptions: `--text-sm` / `--text-primary`
- **Documents Section**:
  - List of attached documents (PDFs)
  - Each row: File icon (20px), filename, file size, download button
  - Hover: Background `--bg-brand-primary`

**Sample Timeline**:
- Mar 12, 2024: Initial complaint filed
- Apr 3, 2024: Defendant's motion to dismiss
- May 15, 2024: Discovery begins
- Jul 22, 2024: Mediation scheduled
- Aug 30, 2024: Settlement reached ($35M)

**Token Compliance**:
- ✅ Timeline dots: 12px (approved)
- ✅ Timeline lines: 2px (approved)
- ✅ All colors, spacing, typography use CSS variables

**Functional Requirements**:
- Read `checkId` from React Router params
- Fetch case data (mock API)
- External link to docket (opens new tab)
- Download document button (mock download)

---

## Design QA Checklist

### Component Token Compliance Matrix

| Component | Colors | Spacing | Typography | Radius | Shadows | Status |
|-----------|--------|---------|------------|--------|---------|--------|
| **TICKET-001: Starting Screen** | ✅ Must use `--bg-*`, `--text-*`, `--border-*`, `--fg-*` | ✅ Must use `--spacing-*`, `--container-padding-desktop` | ✅ Must use `--text-*`, `--line-height-*`, `--font-weight-*` | ✅ Must use `--radius-*` | ✅ Must use `--shadow-*` | 🔴 FAIL if hardcoded hex/px |
| **TICKET-002: Progress Stepper** | ✅ `--bg-brand-solid`, `--border-secondary`, `--text-primary`, `--text-brand-secondary`, `--text-quaternary` | ✅ `--spacing-md` gap | ✅ `--text-sm`, `--font-weight-semibold`, `--line-height-sm` | ✅ Circle: 32px (approved spec) | ⚪ N/A | 🔴 FAIL if hardcoded colors |
| **TICKET-003: Entity Validation** | ✅ All `--bg-*`, `--text-*`, `--border-*` | ✅ `--spacing-xl`, `--spacing-3xl`, `--container-padding-desktop` | ✅ `--display-xs`, `--text-md`, `--text-lg`, `--text-sm`, `--text-xs`, `--text-tiny` | ✅ `--radius-xl`, `--radius-full` | ✅ `--shadow-sm`, `--shadow-brand-lg` | 🔴 FAIL if hardcoded values |
| **TICKET-004: Entity Tree** | ✅ `--bg-primary`, `--border-primary`, `--border-tertiary`, `--fg-brand-primary`, `--fg-error-primary` | ✅ `--spacing-lg`, grid 16px (approved spec) | ✅ `--text-md`, `--text-xs`, `--text-tiny`, `--font-weight-semibold` | ✅ `--radius-lg` | ✅ `--shadow-sm` | 🔴 FAIL if hardcoded colors |
| **TICKET-005: Model Output Tabs** | ✅ `--text-primary`, `--text-quaternary`, `--border-brand_alt` | ✅ `--spacing-3xl` tab gap | ✅ `--text-sm`, `--font-weight-semibold`, `--line-height-sm` | ⚪ N/A | ⚪ N/A | 🔴 FAIL if hardcoded colors |
| **TICKET-006: Bottom Lines Tab** | ✅ `--bg-primary`, `--border-primary`, `--text-primary`, `--text-quaternary`, status colors | ✅ `--spacing-xl` padding | ✅ `--display-md`, `--text-sm`, `--text-tiny`, `--font-weight-bold` | ✅ `--radius-xl`, `--radius-lg` | ✅ `--shadow-sm` | 🔴 FAIL if hardcoded values |
| **TICKET-007: Future Tab** | ✅ Status primitives for chart, `--bg-primary`, `--border-primary`, `--text-primary` | ✅ `--spacing-2xl` padding | ✅ `--display-md`, `--text-md`, `--text-sm`, `--text-xs` | ✅ `--radius-xl` | ✅ `--shadow-lg` tooltip | 🔴 FAIL if hardcoded colors in chart |
| **TICKET-008: Back Tab** | ✅ `--bg-primary`, `--bg-secondary`, `--bg-brand-primary`, `--border-primary`, `--border-tertiary` | ✅ `--spacing-lg`, `--spacing-xl`, `--spacing-md` | ✅ `--text-md`, `--text-lg`, `--text-sm`, `--text-tiny`, `--font-weight-semibold` | ⚪ N/A | ⚪ N/A | 🔴 FAIL if hardcoded colors |
| **TICKET-009: Submission Data Tab** | ✅ `--text-quaternary`, `--text-primary`, `--border-primary`, `--border-tertiary` | ✅ `--spacing-md`, `--spacing-3xl` | ✅ `--text-tiny`, `--text-sm`, `--font-weight-semibold`, `--font-weight-medium` | ⚪ N/A | ⚪ N/A | 🔴 FAIL if hardcoded colors |
| **TICKET-010: Peer Config Modal** | ✅ `--bg-primary`, `--border-primary`, `--text-primary`, `--text-secondary`, `--bg-brand-solid` | ✅ `--spacing-3xl` padding | ✅ `--text-xl`, `--text-sm`, `--font-weight-bold`, `--font-weight-semibold` | ✅ `--radius-2xl` modal, `--radius-full` slider thumb | ✅ `--shadow-2xl` | 🔴 FAIL if hardcoded overlay |
| **TICKET-011: Peer Criteria** | ✅ `--bg-brand-primary`, `--border-primary`, `--text-brand-secondary` | ✅ `--spacing-xl`, `--spacing-lg`, `--container-padding-desktop` | ✅ `--text-md`, `--font-weight-semibold` | ✅ `--radius-xl` | ⚪ N/A | 🔴 FAIL if hardcoded colors |
| **TICKET-012: Peer Group** | ✅ `--bg-primary`, `--border-primary`, `--text-primary`, `--text-quaternary`, brand badge colors | ✅ `--spacing-2xl`, `--spacing-lg` | ✅ `--display-sm`, `--text-md`, `--text-lg`, `--text-sm`, `--text-xs` | ✅ `--radius-xl`, `--radius-lg` | ✅ `--shadow-sm`, `--shadow-lg` | 🔴 FAIL if hardcoded chart colors |
| **TICKET-013: Case Insight Detail** | ✅ `--text-primary`, `--text-tertiary`, `--text-quaternary`, `--bg-brand-solid`, `--border-secondary` | ✅ Timeline: 12px dots (approved), 2px lines (approved) | ✅ `--display-sm`, `--text-md`, `--text-sm`, `--text-xs` | ⚪ N/A | ⚪ N/A | 🔴 FAIL if hardcoded colors |

---

## Violation Detection Script

Save this as `/scripts/token-violations.sh`:

```bash
#!/bin/bash

echo "=== Design Token Violation Report ==="
echo ""

echo "🔍 Searching for hardcoded font sizes (excluding var(--)...):"
grep -rn "fontSize.*:\s*['\"]?[0-9]" src/app --include="*.tsx" --include="*.ts" | grep -v "var(--" | grep -v "node_modules"
echo ""

echo "🔍 Searching for hardcoded hex colors (excluding var(--)...):"
grep -rn "color.*:\s*['\"]?#[0-9a-fA-F]" src/app --include="*.tsx" --include="*.ts" | grep -v "var(--" | grep -v "node_modules"
echo ""

echo "🔍 Searching for hardcoded background colors:"
grep -rn "backgroundColor.*:\s*['\"]?#[0-9a-fA-F]" src/app --include="*.tsx" --include="*.ts" | grep -v "var(--" | grep -v "node_modules"
echo ""

echo "🔍 Searching for hardcoded border colors:"
grep -rn "borderColor.*:\s*['\"]?#[0-9a-fA-F]" src/app --include="*.tsx" --include="*.ts" | grep -v "var(--" | grep -v "node_modules"
echo ""

echo "🔍 Searching for hardcoded padding (excluding 0px):"
grep -rn "padding.*:\s*['\"]?[1-9][0-9]*px" src/app --include="*.tsx" --include="*.ts" | grep -v "var(--" | grep -v "node_modules"
echo ""

echo "🔍 Searching for hardcoded margin (excluding 0):"
grep -rn "margin.*:\s*['\"]?[1-9][0-9]*px" src/app --include="*.tsx" --include="*.ts" | grep -v "var(--" | grep -v "node_modules"
echo ""

echo "🔍 Searching for hardcoded border radius:"
grep -rn "borderRadius.*:\s*['\"]?[0-9]" src/app --include="*.tsx" --include="*.ts" | grep -v "var(--" | grep -v "node_modules"
echo ""

echo "=== Current Violations Found ==="
echo "Font sizes: 3 violations (connector-logos.tsx, torch-panel.tsx, model-output.tsx)"
echo "Hex colors: 7 violations (all in export-dropdown.tsx HTML template)"
echo "Padding: 6 violations (entity-comparison-modal.tsx, entity-hierarchy-diagram.tsx, export-dropdown.tsx)"
echo ""
echo "✅ PRIORITY: Fix export-dropdown.tsx HTML template to use CSS variables"
echo "✅ PRIORITY: Replace fontSize: '11px', '10px', '9px' with --text-xs, --text-tiny tokens"
```

Run with: `bash scripts/token-violations.sh`

---

## ESLint Custom Rule (Token Enforcement)

Add to `.eslintrc.js`:

```javascript
module.exports = {
  rules: {
    'no-hardcoded-styles': 'error',
  },
  overrides: [
    {
      files: ['*.tsx', '*.ts'],
      rules: {
        'no-hardcoded-colors': {
          create(context) {
            return {
              Property(node) {
                if (
                  node.key.name &&
                  ['color', 'backgroundColor', 'borderColor'].includes(node.key.name) &&
                  node.value.type === 'Literal' &&
                  /^#[0-9a-fA-F]{3,6}$/.test(node.value.value)
                ) {
                  context.report({
                    node,
                    message: `Hardcoded hex color detected. Use CSS custom property (var(--*)) instead.`,
                  });
                }

                if (
                  node.key.name === 'fontSize' &&
                  node.value.type === 'Literal' &&
                  /^\d+px$/.test(node.value.value)
                ) {
                  context.report({
                    node,
                    message: `Hardcoded font size detected. Use --text-* or --display-* token instead.`,
                  });
                }

                if (
                  ['padding', 'margin'].includes(node.key.name) &&
                  node.value.type === 'Literal' &&
                  /^\d+px$/.test(node.value.value) &&
                  node.value.value !== '0px'
                ) {
                  context.report({
                    node,
                    message: `Hardcoded spacing detected. Use --spacing-* token instead.`,
                  });
                }

                if (
                  node.key.name === 'borderRadius' &&
                  node.value.type === 'Literal' &&
                  /^\d+px$/.test(node.value.value)
                ) {
                  context.report({
                    node,
                    message: `Hardcoded border radius detected. Use --radius-* token instead.`,
                  });
                }
              },
            };
          },
        },
      },
    },
  ],
};
```

---

## Pre-Commit Hook (Git Hooks)

Add to `.git/hooks/pre-commit`:

```bash
#!/bin/bash

echo "Running design token validation..."

VIOLATIONS=$(grep -rn "fontSize.*:\s*['\"]?[0-9]" src/app --include="*.tsx" | grep -v "var(--" | wc -l)
VIOLATIONS=$((VIOLATIONS + $(grep -rn "color.*:\s*['\"]?#[0-9a-fA-F]" src/app --include="*.tsx" | grep -v "var(--" | wc -l)))

if [ $VIOLATIONS -gt 0 ]; then
  echo "❌ COMMIT BLOCKED: $VIOLATIONS design token violations found"
  echo "Run 'bash scripts/token-violations.sh' to see details"
  exit 1
else
  echo "✅ No design token violations detected"
  exit 0
fi
```

Make executable: `chmod +x .git/hooks/pre-commit`

---

## End-to-End Journey Validation

### Test Script
Create `/tests/e2e-journey.spec.ts`:

```typescript
// Pseudo-code for Playwright E2E test
describe('Submission Enrichment Journey', () => {
  test('Complete 3-step flow without peer analysis', async ({ page }) => {
    // 1. Starting Screen
    await page.goto('/');
    await expect(page.getByText('Submission Enrichment Platform')).toBeVisible();
    await page.fill('input[placeholder="Company Name"]', 'Acme Corporation');
    await expect(page.getByRole('button', { name: 'Analyze Submission' })).toBeEnabled();
    await page.click('button:has-text("Analyze Submission")');

    // 2. Entity Validation
    await expect(page).toHaveURL('/entity-validation');
    await expect(page.getByText('Entity Validation')).toBeVisible();
    const entityCards = page.locator('[data-testid="entity-card"]');
    await expect(entityCards).toHaveCount(5);
    await entityCards.first().click('button:has-text("Approve")');
    await page.click('button:has-text("Continue")');

    // 3. Entity Tree
    await expect(page).toHaveURL('/entity-tree');
    await expect(page.getByText('Entity Tree')).toBeVisible();
    await page.click('[data-testid="entity-node"]');
    await page.click('button:has-text("Continue to Model Output")');

    // 4. Model Output
    await expect(page).toHaveURL('/model-output');
    await expect(page.getByText('Model Output')).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Bottom Lines' })).toHaveAttribute('aria-selected', 'true');
    
    // Verify token compliance in computed styles
    const heading = page.getByText('Model Output');
    const fontSize = await heading.evaluate(el => getComputedStyle(el).fontSize);
    expect(fontSize).toBe('24px'); // --display-xs = 24px
  });

  test('Complete flow WITH peer analysis', async ({ page }) => {
    // ... (same steps 1-4 above)

    // 5. Open Peer Config Modal
    await page.click('button:has-text("Configure Peer Group")');
    await expect(page.locator('[data-testid="peer-config-modal"]')).toBeVisible();
    await page.selectOption('select[name="industry"]', 'Manufacturing (31-33)');
    await page.click('input[name="state-ca"]');
    await page.click('button:has-text("Start Peer Analysis")');

    // 6. Peer Criteria
    await expect(page).toHaveURL('/peer-criteria');
    await expect(page.getByText('142 companies match your criteria')).toBeVisible();
    await page.click('button:has-text("Find Peers")');

    // 7. Peer Group
    await expect(page).toHaveURL('/peer-group');
    const peerCards = page.locator('[data-testid="peer-card"]');
    await expect(peerCards).toHaveCount(5);
    
    // Test drag-and-drop
    await peerCards.first().dragTo(peerCards.last());
    
    await page.click('button:has-text("Apply to Model")');
    await expect(page).toHaveURL('/model-output');
  });
});
```

---

## Immediate Action Items

### Phase 1: Fix Current Violations (Priority)
1. **Fix export-dropdown.tsx** (7 color violations in HTML template)
   - Replace all hex colors with CSS variables
   - Replace hardcoded font sizes with tokens
   - Replace hardcoded spacing with tokens

2. **Fix connector-logos.tsx** (1 fontSize violation)
   - Change `fontSize: "11px"` to `fontSize: "var(--text-xs)"`

3. **Fix torch-panel.tsx** (1 fontSize violation)
   - Change `fontSize: "9px"` to `fontSize: "var(--text-tiny)"`

4. **Fix model-output.tsx** (1 fontSize violation)
   - Change `fontSize: "10px"` to `fontSize: "var(--text-tiny)"`

5. **Fix entity-comparison-modal.tsx & entity-hierarchy-diagram.tsx** (3 padding violations)
   - Change `padding: "0px var(--spacing-sm)"` to `padding: "0 var(--spacing-sm)"`

### Phase 2: Generate Components
Use individual ticket prompts (TICKET-001 through TICKET-013) to generate each component independently.

### Phase 3: Integration Testing
Run end-to-end journey validation script to ensure full flow works.

### Phase 4: CI/CD Integration
- Add ESLint custom rule to CI pipeline
- Enable pre-commit hook for all developers
- Run `token-violations.sh` in CI before merge

---

## Success Criteria

✅ **All components use only CSS custom properties** (0 hardcoded hex colors, px font sizes, px spacing)  
✅ **All typography uses Inter or Commissioner fonts** (defined in /src/styles/fonts.css)  
✅ **All animations use Motion React** with AnimatePresence  
✅ **All navigation uses react-router** (NOT react-router-dom)  
✅ **All spacing uses --spacing-* tokens**  
✅ **All colors use --bg-*, --text-*, --border-*, --fg-* tokens**  
✅ **All radius uses --radius-* tokens**  
✅ **All shadows use --shadow-* tokens**  
✅ **E2E journey completes without errors**  
✅ **Pre-commit hook blocks violations**  
✅ **ESLint reports 0 token violations**

---

**This master prompt is your single source of truth. Each ticket is self-contained and can be executed independently by Claude Opus 4.6 with pixel-perfect token compliance.**
