#!/bin/bash
set -euo pipefail

# Resolve the real script path (important when using symlinks)
SCRIPT_PATH="$(readlink -f "${BASH_SOURCE[0]}")"

# Get project root (parent directory of script/)
SCRIPT_DIR="$(dirname "$SCRIPT_PATH")"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_ROOT"

## Get commit message
# message="$1" 
message="${1:-}"

if [ -z "$message" ]; then 
    echo "USAGE: $0 <commit-message> 🔥" 
    exit 1 
fi 

echo "========== Project Root =========="
echo "$PROJECT_ROOT"

echo "========== Git Status =========="
git status

echo "========== Staging Changes =========="
# git add .
git add -A

if git diff --cached --quiet; then
    echo "No changes to commit."
    exit 0
fi


echo "========== Committing =========="
git commit -m "$message" 

echo "========== Pushing to GitHub =========="
git push -u origin "$(git branch --show-current)"

echo "========== SUCCESS =========="
echo "Successfully committed and pushed to GitHub!"