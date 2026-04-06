#!/bin/bash
set -e

BINARY_FILES=$(git diff --cached --numstat --find-renames --diff-filter=ACMR | awk -F '\t' '$1 == "-" && $2 == "-" {print $3}')

if [ -n "$BINARY_FILES" ]; then
  echo "❌ Binary files are not allowed in commits:"
  echo "$BINARY_FILES" | while IFS= read -r file; do
    [ -n "$file" ] && echo "   - $file"
  done
  exit 1
fi

echo "✅ No staged binary files detected."
