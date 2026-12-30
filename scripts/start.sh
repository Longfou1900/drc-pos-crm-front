
#!/bin/bash

set -e

### Project root directory
# Find the real script directory
SCRIPT_DIR="$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")"

## Find the project root (one level above script/)
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "=================================="
echo "   Starting DRC POS CRM Frontend   "
echo "=================================="

# Check frontend directory
if [ ! -d "$PROJECT_DIR/web" ]; then
    echo "ERROR: Frontend directory not found: $PROJECT_DIR/web"
    exit 1
fi

# Start Front
echo "[1/1] Starting Frontend..."
cd "$PROJECT_DIR/web"

npm run dev


