#!/bin/bash

set -euo pipefail

WORKSPACE_DIR="/home/honore/Desktop/relex /Device-Anyware"

cleanup() {
  # Best-effort cleanup of only known dev processes started by this script
  # (avoid killing unrelated pnpm processes).
  pkill -f "node .*artifacts/api-server/" || true
  pkill -f "node .*artifacts/api-server/src/index.ts" || true
  pkill -f "vite --config .*artifacts/cinex/" || true
  pkill -f "vite.*artifacts/cinex" || true
}

echo "🛑 Stopping all services..."
cleanup || true
sleep 2
echo "✅ All services stopped"

echo ""
echo "📂 Navigating to workspace..."
cd "$WORKSPACE_DIR"

echo ""
echo "🔧 Loading environment variables..."
# Note: .env.local loading is blocked in some environments; keep behavior consistent with existing script.
if [ -f .env.local ]; then
  export $(grep -v '^#' .env.local | grep -v '^$' | xargs)
fi

# Choose an available backend port (starting at 8080)
START_PORT="${API_PORT:-8080}"
PORT="$START_PORT"
MAX_TRIES=50

is_port_free() {
  local port="$1"
  # returns 0 if free
  ! (ss -ltn "( sport = :$port )" 2>/dev/null | grep -q ":$port")
}

for i in $(seq 1 "$MAX_TRIES"); do
  if is_port_free "$PORT"; then
    break
  fi
  PORT=$((PORT+1))
done

echo ""
echo "🚀 Starting API Server on port ${PORT}..."
export PORT="${PORT}"

pnpm --filter @workspace/api-server run dev &
API_PID=$!

sleep 2

# Align frontend with chosen backend
export VITE_API_HOST="http://localhost:${PORT}"

echo ""
echo "🚀 Starting Frontend on port 5173 (may fallback if taken)..."
# Vite will auto-select if 5173 is busy.
pnpm -C artifacts/cinex run dev -- --host 0.0.0.0 &
FRONTEND_PID=$!

echo ""
echo "✅ Services Started!"
echo ""
echo "📊 Service Status:"
echo "   API Server:  http://localhost:${PORT}/api/healthz"
echo "   Frontend:    http://localhost:5173 (or next available if 5173 is taken)"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

wait

