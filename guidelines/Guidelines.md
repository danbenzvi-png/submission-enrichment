**Add your own guidelines here**
<!--

System Guidelines

Use this file to provide the AI with rules and guidelines you want it to follow.
This template outlines a few examples of things you can add. You can add your own sections and format it to suit your needs

TIP: More context isn't always better. It can confuse the LLM. Try and add the most important rules you need

# General guidelines

Any general rules you want the AI to follow.
For example:

* Only use absolute positioning when necessary. Opt for responsive and well structured layouts that use flexbox and grid by default
* Refactor code as you go to keep code clean
* Keep file sizes small and put helper functions and components in their own files.

--------------

# Design system guidelines
Rules for how the AI should make generations look like your company's design system

Additionally, if you select a design system to use in the prompt box, you can reference
your design system's components, tokens, variables and components.
For example:

* Use a base font-size of 14px
* Date formats should always be in the format “Jun 10”
* The bottom toolbar should only ever have a maximum of 4 items
* Never use the floating action button with the bottom toolbar
* Chips should always come in sets of 3 or more
* Don't use a dropdown if there are 2 or fewer options

You can also create sub sections and add more specific details
For example:


## Button
The Button component is a fundamental interactive element in our design system, designed to trigger actions or navigate
users through the application. It provides visual feedback and clear affordances to enhance user experience.

### Usage
Buttons should be used for important actions that users need to take, such as form submissions, confirming choices,
or initiating processes. They communicate interactivity and should have clear, action-oriented labels.

### Variants
* Primary Button
  * Purpose : Used for the main action in a section or page
  * Visual Style : Bold, filled with the primary brand color
  * Usage : One primary button per section to guide users toward the most important action
* Secondary Button
  * Purpose : Used for alternative or supporting actions
  * Visual Style : Outlined with the primary color, transparent background
  * Usage : Can appear alongside a primary button for less important actions
* Tertiary Button
  * Purpose : Used for the least important actions
  * Visual Style : Text-only with no border, using primary color
  * Usage : For actions that should be available but not emphasized
-->

# General Guidelines

* Use Inter as the sole font family for all UI elements
* Use flexbox and grid for all layouts — never absolute positioning except overlays
* All components must be imported from `@darrow-ai/ruby`
* Date format: "Mar 12, 2024" — never numeric (01/12/24)
* Monetary values: abbreviated with M/K suffix ($91.1M, $5.3K)
* Always prefix estimated financial values with "Est."
* Truncate overflowing text with ellipsis — never let text break its container
* Never hardcode raw color, spacing, or radius values — always use tokens from the design system

---

# Design Tokens

## Color — Text
* `text-primary (900)` → #181d27
* `text-secondary (700)` → #373a41
* `text-tertiary (600)` → #535862
* `text-quaternary (500)` → #717680
* `text-disabled` → #717680
* `text-placeholder` → #717680
* `text-white` → #ffffff
* `text-brand-tertiary (600)` → #634c9f
* `text-brand-secondary (700)` → #4f3d7f
* `text-error-primary (600)` → #d92d20
* `text-warning-primary (600)` → #dc6803
* `text-success-primary (600)` → #079455

## Color — Background
* `bg-primary` → #ffffff
* `bg-secondary` → #fdfdfc (Gray warm 25)
* `bg-primary_alt` → #f5f5f4 (Gray warm 100)
* `bg-secondary_alt` → #fafafa
* `bg-tertiary` → #f5f5f5
* `bg-quaternary` → #f5f5f4
* `bg-disabled` → #f5f5f5
* `bg-brand-primary` → #ebe9f2 (Brand 50)
* `bg-brand-secondary` → #dedae9 (Brand 100)
* `bg-brand-solid` → #4f3d7f (Brand 700)
* `bg-brand-solid_hover` → #634c9f (Brand 600)
* `bg-error-primary` → #fef3f2
* `bg-error-secondary` → #fee4e2
* `bg-error-solid` → #d92d20
* `bg-warning-primary` → #fffaeb
* `bg-warning-secondary` → #fef0c7
* `bg-success-primary` → #ecfdf3
* `bg-success-secondary` → #dcfae6

## Color — Border
* `border-primary` → #e7e5e4 (Gray warm 200)
* `border-secondary` → #d7d3d0 (Gray warm 300)
* `border-tertiary` → #f5f5f5
* `border-disabled` → #d5d7da
* `border-brand` → #7d5ebb (Brand 500)
* `border-brand_alt` → #634c9f (Brand 600)
* `border-error` → #f04438
* `border-error_subtle` → #fda29b

## Color — Foreground (Icons)
* `fg-primary (900)` → #181d27
* `fg-secondary (700)` → #414651
* `fg-tertiary (600)` → #535862
* `fg-quaternary (400)` → #a4a7ae
* `fg-disabled` → #a4a7ae
* `fg-brand-primary (600)` → #634c9f
* `fg-brand-secondary (500)` → #7d5ebb
* `fg-error-primary` → #d92d20
* `fg-warning-primary` → #dc6803
* `fg-success-primary` → #079455

## Color — Effects
* `focus-ring` → Brand 500 (#7d5ebb)
* `shadow-xs` → rgba(10,13,18,0.05)
* `shadow-sm_01` → rgba(10,13,18,0.10)
* `shadow-lg_01` → rgba(10,13,18,0.08)
* `shadow-2xl_01` → rgba(10,13,18,0.18)

## Color — Primitives (use for status badges)
* Success bg: `Colors/Success/50` → #ecfdf3 | border: `Colors/Success/200` → #abefc6 | text: `Colors/Success/700` → #067647
* Error bg: `Colors/Error/50` → #fef3f2 | border: `Colors/Error/200` → #fecdca | text: `Colors/Error/700` → #b42318
* Warning bg: `Colors/Orange dark/50` → #fff4ed | border: `Colors/Orange dark/200` → #ffd6ae | text: `Colors/Orange dark/700` → #bc1b06
* Info bg: `Colors/Blue/50` → #eff8ff | border: `Colors/Blue/200` → #b2ddff | text: `Colors/Blue/700` → #175cd3
* Pending bg: `Colors/Yellow/50` → #fefbe8 | border: `Colors/Yellow/300` → #fde272 | text: `Colors/Yellow/700` → #a15c07
* Neutral bg: `Colors/Gray warm/100` → #f5f5f4 | border: `Colors/Gray warm/300` → #d7d3d0 | text: `Colors/Gray (light mode)/600` → #535862
* Brand badge bg: `Colors/Brand/50` → #ebe9f2 | border: `Colors/Brand/200` → #d7d2e4 | text: `Colors/Brand/700` → #4f3d7f

---

# Spacing Tokens

* `spacing-none` → 0px
* `spacing-xxs` → 2px
* `spacing-xs` → 4px
* `spacing-sm` → 6px
* `spacing-md` → 8px
* `spacing-lg` → 12px
* `spacing-xl` → 16px
* `spacing-2xl` → 20px
* `spacing-3xl` → 24px
* `spacing-4xl` → 32px
* `spacing-5xl` → 40px
* `spacing-6xl` → 48px
* `spacing-7xl` → 64px
* `container-padding-desktop` → 32px
* `container-padding-mobile` → 16px
* `paragraph-max-width` → 720px

---

# Radius Tokens

* `radius-none` → 0
* `radius-xxs` → 2px
* `radius-xs` → 4px
* `radius-sm` → 6px
* `radius-md` → 8px
* `radius-lg` → 10px
* `radius-xl` → 12px
* `radius-2xl` → 16px
* `radius-3xl` → 20px
* `radius-4xl` → 24px
* `radius-full` → 9999px

---

# Typography Tokens

## Font Size
* `text-tiny` → 10px
* `text-xs` → 12px
* `text-sm` → 14px
* `text-md` → 16px
* `text-lg` → 18px
* `text-xl` → 20px
* `display-xs` → 24px
* `display-sm` → 30px
* `display-md` → 36px

## Line Height
* `text-tiny` → 12px
* `text-xs` → 18px
* `text-sm` → 22px
* `text-md` → 24px
* `text-lg` → 26px
* `text-xl` → 28px
* `display-xs` → 32px
* `display-sm` → 38px

## Usage rules
* Running text (web app body): `text-md` / regular / line-height `text-md` (16/24)
* Dense UI (tables, cards, labels): `text-sm` / regular or semibold / line-height `text-sm` (14/22)
* Long-form reading (memos, summaries): `text-lg` / regular / line-height `text-lg` (18/26)
* Section labels (caps): `text-tiny` / semibold / uppercase / letter-spacing 0.06em
* Supporting sublabels: `text-xs` / medium (12/18)
* Never use font-weight 300 (Light)

---

# Components

## Button
Import `<Button />` from `@darrow-ai/ruby`.
* `variant="primary"` — bg `bg-brand-solid`, white text, `radius-md`
* `variant="secondary"` — white bg, `border-secondary`, `text-secondary`
* `variant="ghost"` — no border, no bg, `text-brand-tertiary (600)`
* `variant="link"` — inline, `text-brand-tertiary (600)`, underline on hover
* One primary maximum per card or section

## Badge
Import `<Badge />` from `@darrow-ai/ruby`.
* Always `radius-full`, padding `spacing-xxs` `spacing-sm` (2px 6px)
* Font: `text-xs` / medium
* Color sets use primitives defined above — never hardcode
* Never use color alone — always pair with label text

## Input
Import `<Input />` from `@darrow-ai/ruby`.
* Height: 40px
* Background: `bg-primary` (enabled), `bg-disabled` (disabled)
* Border: `border-secondary` (default), `border-brand_alt` (focused), `border-disabled` (disabled)
* Radius: `radius-md`
* Placeholder: `text-placeholder`
* Font: `text-sm` / regular
* Always show a label above — never rely on placeholder as label
* Disabled: opacity 0.6, cursor not-allowed

## Tabs
Import `<Tabs />` from `@darrow-ai/ruby`.
* Underline style only — never filled or pill tabs
* Active: `text-sm` semibold `text-primary`, 2px underline `border-brand_alt`
* Inactive: `text-sm` medium `text-quaternary`

## Card
* Standard: border `border-primary`, `radius-xl`, bg `bg-primary`
* Feature/large: border `border-secondary`, `radius-2xl`
* Hover: border `border-brand` + `shadow-sm_01`
* Selected/active: border 2px `border-brand_alt`, bg `bg-brand-primary`
* Never use shadow alone without a border

## Skeleton / Loading
* Match exact height and radius of target element
* Shimmer: gradient `bg-quaternary` → `bg-tertiary` → `bg-quaternary`, 1.5s loop
* Show 5–8 rows for list views

## Empty State
* Always: icon (48px `fg-quaternary`), heading (`text-md` semibold `text-primary`), subtext (`text-sm` regular `text-tertiary`)
* Always include recovery CTA using `<Button variant="ghost" />`
* Never leave a blank white area

---

# Legal Domain Rules

* Jurisdiction: "Federal" or specific state name. Unknown state: "State" in italic `text-placeholder`. Never abbreviate.
* Case names follow defendant company — not plaintiff
* Cause of action exact casing: ERISA, CIPA (Pen-Register), SDA – Stockholder, CCPA, BIPA
* Docket links: always new tab, always with external-link icon
* Outcome values: Settled, Dismissed, Judgment for Plaintiff, Pending, Ongoing, Transferred