#!/bin/bash

echo "=== Design Token Violation Report ==="
echo ""

echo "🔍 Searching for hardcoded font sizes (excluding var(--)...):"
grep -rn "fontSize.*:\s*['\"]?[0-9]" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" || echo "  ✅ No violations found"
echo ""

echo "🔍 Searching for hardcoded hex colors (excluding var(--)...):"
grep -rn "color.*:\s*['\"]?#[0-9a-fA-F]" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" || echo "  ✅ No violations found"
echo ""

echo "🔍 Searching for hardcoded background colors:"
grep -rn "backgroundColor.*:\s*['\"]?#[0-9a-fA-F]" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" || echo "  ✅ No violations found"
echo ""

echo "🔍 Searching for hardcoded border colors:"
grep -rn "borderColor.*:\s*['\"]?#[0-9a-fA-F]" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" || echo "  ✅ No violations found"
echo ""

echo "🔍 Searching for hardcoded padding (excluding 0px):"
grep -rn "padding.*:\s*['\"]?[1-9][0-9]*px" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" || echo "  ✅ No violations found"
echo ""

echo "🔍 Searching for hardcoded margin (excluding 0):"
grep -rn "margin.*:\s*['\"]?[1-9][0-9]*px" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" || echo "  ✅ No violations found"
echo ""

echo "🔍 Searching for hardcoded border radius:"
grep -rn "borderRadius.*:\s*['\"]?[0-9]" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" || echo "  ✅ No violations found"
echo ""

echo "=== Summary ==="
FONT_VIOLATIONS=$(grep -rn "fontSize.*:\s*['\"]?[0-9]" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" | wc -l)
COLOR_VIOLATIONS=$(grep -rn "color.*:\s*['\"]?#[0-9a-fA-F]" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" | wc -l)
BG_VIOLATIONS=$(grep -rn "backgroundColor.*:\s*['\"]?#[0-9a-fA-F]" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" | wc -l)
PADDING_VIOLATIONS=$(grep -rn "padding.*:\s*['\"]?[1-9][0-9]*px" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" | wc -l)
MARGIN_VIOLATIONS=$(grep -rn "margin.*:\s*['\"]?[1-9][0-9]*px" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" | wc -l)
RADIUS_VIOLATIONS=$(grep -rn "borderRadius.*:\s*['\"]?[0-9]" src/app --include="*.tsx" --include="*.ts" 2>/dev/null | grep -v "var(--" | grep -v "node_modules" | wc -l)

TOTAL=$((FONT_VIOLATIONS + COLOR_VIOLATIONS + BG_VIOLATIONS + PADDING_VIOLATIONS + MARGIN_VIOLATIONS + RADIUS_VIOLATIONS))

echo "Font size violations: $FONT_VIOLATIONS"
echo "Color violations: $COLOR_VIOLATIONS"
echo "Background color violations: $BG_VIOLATIONS"
echo "Padding violations: $PADDING_VIOLATIONS"
echo "Margin violations: $MARGIN_VIOLATIONS"
echo "Border radius violations: $RADIUS_VIOLATIONS"
echo ""
echo "Total violations: $TOTAL"
echo ""

if [ $TOTAL -eq 0 ]; then
  echo "✅ PASS: No design token violations detected!"
  exit 0
else
  echo "❌ FAIL: $TOTAL design token violations found. Please fix before committing."
  exit 1
fi
