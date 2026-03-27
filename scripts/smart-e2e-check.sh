#!/bin/bash

# ==============================================================================
# Smart E2E Test Trigger Script for Pre-commit
# ==============================================================================

set -e

# Change directory to frontend root if not already there
cd "$(dirname "$0")/.."

echo "--------------------------------------------------------"
echo "🚀 Smart E2E Test Triggering..."
echo "--------------------------------------------------------"

# 1. Check if backend is running, if not, skip E2E (as pre-commit shouldn't wait for server start)
# Note: In a real CI environment, we would start the server. 
# But for local pre-commit, we only run if the dev environment is already up.
if ! lsof -i :8082 > /dev/null; then
    echo "⚠️  Backend (8082) is not running. Skipping E2E tests for pre-commit."
    echo "💡 Recommendation: Run 'npm run test:smoke' manually before pushing."
    exit 0
fi

# 2. Identify changed files in the staged area
STAGED_FILES=$(git diff --cached --name-only --diff-filter=d || true)

# 3. Decision Logic
RUN_FULL=false
RUN_AUTH=false
RUN_LIVENESS=false
RUN_ORG=false
RUN_SMOKE=true # Always run smoke as a baseline
RUN_OCR=false
RUN_FACE=false
RUN_OAUTH=false
RUN_SETTINGS=false
RUN_BILLING=false
RUN_H5=false

if echo "$STAGED_FILES" | grep -E "v-backend/internal/auth|v-frontend/AuthContext.tsx|v-frontend/services/auth.ts" > /dev/null; then
    echo "🔑 Auth-related changes detected."
    RUN_AUTH=true
fi

if echo "$STAGED_FILES" | grep -E "v-frontend/pages/ActionLiveness|v-frontend/services/liveness.ts" > /dev/null; then
    echo "📸 Liveness-related changes detected."
    RUN_LIVENESS=true
    RUN_H5=true
fi

if echo "$STAGED_FILES" | grep -E "v-frontend/pages/Playground|v-frontend/services/ocr.ts" > /dev/null; then
    echo "📄 OCR-related changes detected."
    RUN_OCR=true
fi

if echo "$STAGED_FILES" | grep -E "v-frontend/pages/Playground|v-frontend/services/face.ts" > /dev/null; then
    echo "👤 Face-related changes detected."
    RUN_FACE=true
fi

if echo "$STAGED_FILES" | grep -E "v-backend/internal/api/client|v-frontend/pages/OAuth.tsx" > /dev/null; then
    echo "🔌 OAuth-related changes detected."
    RUN_OAUTH=true
fi

if echo "$STAGED_FILES" | grep -E "v-frontend/pages/Settings.tsx|v-frontend/pages/Profile.tsx" > /dev/null; then
    echo "⚙️  Settings-related changes detected."
    RUN_SETTINGS=true
fi

if echo "$STAGED_FILES" | grep -E "v-frontend/pages/Billing.tsx|v-frontend/pages/Usage.tsx|v-backend/internal/api/billing" > /dev/null; then
    echo "💳 Billing-related changes detected."
    RUN_BILLING=true
fi

if echo "$STAGED_FILES" | grep -E "v-backend/internal/api/organization|v-frontend/services/org.ts" > /dev/null; then
    echo "🏢 Organization-related changes detected."
    RUN_ORG=true
fi

# 4. Construct Grep Pattern
PATTERN="@smoke"
[ "$RUN_AUTH" = true ] && PATTERN="$PATTERN|@auth"
[ "$RUN_LIVENESS" = true ] && PATTERN="$PATTERN|@liveness"
[ "$RUN_OCR" = true ] && PATTERN="$PATTERN|@ocr"
[ "$RUN_FACE" = true ] && PATTERN="$PATTERN|@face"
[ "$RUN_OAUTH" = true ] && PATTERN="$PATTERN|@oauth"
[ "$RUN_SETTINGS" = true ] && PATTERN="$PATTERN|@settings"
[ "$RUN_BILLING" = true ] && PATTERN="$PATTERN|@billing"
[ "$RUN_H5" = true ] && PATTERN="$PATTERN|@h5"
[ "$RUN_ORG" = true ] && PATTERN="$PATTERN|@org"

echo "🎯 Running targeted tests with pattern: ($PATTERN)"

# 5. Execute Playwright
# Use --workers=1 and --reporter=list for clearer local output
if ! npx playwright test --grep "$PATTERN" --project=chromium --workers=1 --reporter=list; then
    echo "❌ E2E Tests failed! Please fix the regressions before committing."
    exit 1
fi

echo "✅ Smart E2E checks passed!"
exit 0
