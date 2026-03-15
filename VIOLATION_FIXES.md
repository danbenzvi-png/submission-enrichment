# Design Token Violation Fixes

## Current Status Report

Based on the violation detection, here are the immediate fixes needed:

### 🔴 CRITICAL VIOLATIONS (Must Fix Before Next Commit)

#### 1. `/src/app/components/export-dropdown.tsx` - 7 violations
**Lines 121-130: HTML template with hardcoded styles**

**Current violations:**
```css
color: #181d27          → Replace with var(--text-primary)
color: #535862          → Replace with var(--text-tertiary)  
color: #717680          → Replace with var(--text-quaternary)
border: 1px solid #e7e5e4  → Replace with var(--border-primary)
border: 1px solid #f5f5f5  → Replace with var(--border-tertiary)
font-size: 20px         → Replace with var(--text-xl)
font-size: 14px         → Replace with var(--text-sm)
font-size: 13px         → Replace with var(--text-sm)
font-size: 10px         → Replace with var(--text-tiny)
padding: 40px           → Replace with var(--spacing-5xl)
padding: 20px           → Replace with var(--spacing-2xl)
margin: 32px            → Replace with var(--spacing-4xl)
```

**FIX:**
```typescript
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
  body { 
    font-family: 'Inter', sans-serif; 
    padding: var(--spacing-5xl); 
    color: var(--text-primary); 
    max-width: 720px; 
    margin: 0 auto; 
  }
  h1 { 
    font-size: var(--text-xl); 
    font-weight: var(--font-weight-semibold); 
    margin-bottom: var(--spacing-xs); 
  }
  .subtitle { 
    font-size: var(--text-sm); 
    color: var(--text-tertiary); 
    margin-bottom: var(--spacing-4xl); 
  }
  .section-title { 
    font-size: var(--text-tiny); 
    font-weight: var(--font-weight-semibold); 
    color: var(--text-quaternary); 
    text-transform: uppercase; 
    letter-spacing: 0.06em; 
    margin-top: var(--spacing-3xl); 
    margin-bottom: var(--spacing-lg); 
    padding-bottom: var(--spacing-md); 
    border-bottom: 1px solid var(--border-primary); 
  }
  .field-row { 
    display: flex; 
    padding: var(--spacing-md) 0; 
    border-bottom: 1px solid var(--border-tertiary); 
  }
  .field-label { 
    width: 180px; 
    font-size: var(--text-sm); 
    font-weight: var(--font-weight-medium); 
    color: var(--text-tertiary); 
    flex-shrink: 0; 
  }
  .field-value { 
    flex: 1; 
    font-size: var(--text-sm); 
    color: var(--text-primary); 
  }
  .ai-tag { 
    font-size: var(--text-tiny); 
    color: var(--text-quaternary); 
    margin-left: var(--spacing-md); 
  }
  .footer { 
    margin-top: var(--spacing-4xl); 
    padding-top: var(--spacing-xl); 
    border-top: 1px solid var(--border-primary); 
    font-size: var(--text-tiny); 
    color: var(--text-quaternary); 
  }
  @media print { 
    body { padding: var(--spacing-2xl); } 
  }
`;
```

---

#### 2. `/src/app/components/connector-logos.tsx` - 1 violation
**Line 57: Hardcoded fontSize**

**Current:**
```typescript
fontSize: "11px",
```

**FIX:**
```typescript
fontSize: "var(--text-xs)",
```

---

#### 3. `/src/app/components/torch-panel.tsx` - 1 violation
**Line 1550: Hardcoded fontSize**

**Current:**
```typescript
fontSize: "9px",
```

**FIX:**
```typescript
fontSize: "var(--text-tiny)",
```

---

#### 4. `/src/app/pages/model-output.tsx` - 1 violation
**Line 321: Hardcoded fontSize**

**Current:**
```typescript
fontSize: "10px",
```

**FIX:**
```typescript
fontSize: "var(--text-tiny)",
```

---

#### 5. `/src/app/components/entity-comparison-modal.tsx` - 1 violation
**Line 566: Hardcoded padding with 0px**

**Current:**
```typescript
padding: "0px var(--spacing-sm)",
```

**FIX:**
```typescript
padding: "0 var(--spacing-sm)",
```

---

#### 6. `/src/app/components/entity-hierarchy-diagram.tsx` - 2 violations
**Lines 342, 362: Hardcoded padding with 0px**

**Current:**
```typescript
padding: "0px var(--spacing-sm)",
```

**FIX:**
```typescript
padding: "0 var(--spacing-sm)",
```

---

## Execution Plan

### Step 1: Run Violation Script
```bash
bash scripts/token-violations.sh
```

Expected output:
```
Font size violations: 3
Color violations: 7
Padding violations: 3
Total violations: 13
```

### Step 2: Fix Each File
Use the fixes documented above to update each file.

### Step 3: Verify Fixes
```bash
bash scripts/token-violations.sh
```

Expected output:
```
✅ PASS: No design token violations detected!
```

### Step 4: Enable Pre-Commit Hook
```bash
# Create the hook
cat > .git/hooks/pre-commit << 'EOF'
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
EOF

# Make it executable
chmod +x .git/hooks/pre-commit
```

---

## Token Reference Quick Guide

### Common Replacements

| Hardcoded | Token | Example |
|-----------|-------|---------|
| `#181d27` | `var(--text-primary)` | Primary text color |
| `#535862` | `var(--text-tertiary)` | Tertiary text color |
| `#717680` | `var(--text-quaternary)` | Quaternary text color |
| `#ffffff` | `var(--text-white)` | White text |
| `#634c9f` | `var(--text-brand-tertiary)` | Brand text |
| `#e7e5e4` | `var(--border-primary)` | Primary border |
| `#f5f5f5` | `var(--border-tertiary)` | Tertiary border |
| `10px` | `var(--text-tiny)` | Tiny text (10px) |
| `12px` | `var(--text-xs)` | Extra small text (12px) |
| `14px` | `var(--text-sm)` | Small text (14px) |
| `16px` | `var(--text-md)` | Medium text (16px) |
| `20px` | `var(--text-xl)` | Extra large text (20px) |
| `2px` | `var(--spacing-xxs)` | Extra extra small spacing |
| `4px` | `var(--spacing-xs)` | Extra small spacing |
| `8px` | `var(--spacing-md)` | Medium spacing |
| `12px` | `var(--spacing-lg)` | Large spacing |
| `16px` | `var(--spacing-xl)` | Extra large spacing |
| `20px` | `var(--spacing-2xl)` | 2x extra large spacing |
| `32px` | `var(--spacing-4xl)` | 4x extra large spacing |
| `40px` | `var(--spacing-5xl)` | 5x extra large spacing |

### Font Weight Tokens
- `300` → ❌ NEVER USE (Light weight forbidden)
- `400` → `var(--font-weight-normal)`
- `500` → `var(--font-weight-medium)`
- `600` → `var(--font-weight-semibold)`
- `700` → `var(--font-weight-bold)`

### Line Height Tokens
- `12px` → `var(--line-height-tiny)`
- `18px` → `var(--line-height-xs)`
- `22px` → `var(--line-height-sm)`
- `24px` → `var(--line-height-md)`
- `26px` → `var(--line-height-lg)`
- `28px` → `var(--line-height-xl)`

---

## CI/CD Integration

### GitHub Actions Workflow
Add to `.github/workflows/token-validation.yml`:

```yaml
name: Design Token Validation

on:
  pull_request:
    branches: [ main, develop ]
  push:
    branches: [ main, develop ]

jobs:
  validate-tokens:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Run token violation detection
        run: bash scripts/token-violations.sh
      
      - name: Comment PR with violations
        if: failure()
        uses: actions/github-script@v6
        with:
          script: |
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: '❌ Design token violations detected! Run `bash scripts/token-violations.sh` locally to see details.'
            })
```

---

## Success Metrics

- ✅ 0 hardcoded hex colors in TSX files
- ✅ 0 hardcoded px font sizes (except approved component specs)
- ✅ 0 hardcoded px spacing values (except 0px)
- ✅ 0 hardcoded px border radius values
- ✅ Pre-commit hook blocks violations
- ✅ CI pipeline enforces token compliance
- ✅ All new components use CSS custom properties exclusively

**Current Status:** 13 violations  
**Target:** 0 violations  
**ETA:** 30 minutes (fix all 6 files)
