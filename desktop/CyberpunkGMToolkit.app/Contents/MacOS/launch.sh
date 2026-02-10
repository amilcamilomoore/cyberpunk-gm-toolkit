#!/bin/bash
#
# Cyberpunk GM Toolkit — macOS Launcher
# Serves the built app and opens Chrome in app mode (standalone window).
# Cleans up the server when the window is closed.
#

# Resolve paths
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
# Script lives in: desktop/CyberpunkGMToolkit.app/Contents/MacOS/
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../../../.." && pwd)"
DIST_DIR="$PROJECT_ROOT/dist"

# ── Pre-flight checks ──────────────────────────────────────────────

# Check that dist/ exists; if not, try to build
if [ ! -d "$DIST_DIR" ] || [ ! -f "$DIST_DIR/index.html" ]; then
  # Try to build
  if command -v npm >/dev/null 2>&1; then
    osascript -e 'display notification "Building Cyberpunk GM Toolkit..." with title "CP Toolkit"' 2>/dev/null
    cd "$PROJECT_ROOT" && npm run build 2>/tmp/cyberpunk-build.log
    if [ $? -ne 0 ]; then
      osascript -e 'display dialog "Build failed. Check /tmp/cyberpunk-build.log for details." buttons {"OK"} default button "OK" with icon stop with title "Cyberpunk GM Toolkit"'
      exit 1
    fi
  else
    osascript -e 'display dialog "dist/ folder not found and npm is not available.\n\nPlease run: npm run build\nin the project directory first." buttons {"OK"} default button "OK" with icon stop with title "Cyberpunk GM Toolkit"'
    exit 1
  fi
fi

# ── Find available port ────────────────────────────────────────────

PORT=4173
while lsof -i :"$PORT" >/dev/null 2>&1; do
  PORT=$((PORT + 1))
  if [ "$PORT" -gt 4200 ]; then
    osascript -e 'display dialog "Could not find an available port (4173-4200)." buttons {"OK"} default button "OK" with icon stop with title "Cyberpunk GM Toolkit"'
    exit 1
  fi
done

# ── Start static file server ──────────────────────────────────────

SERVER_PID=""

cleanup() {
  if [ -n "$SERVER_PID" ]; then
    kill "$SERVER_PID" 2>/dev/null
    wait "$SERVER_PID" 2>/dev/null
  fi
}
trap cleanup EXIT INT TERM

cd "$DIST_DIR"

if command -v npx >/dev/null 2>&1; then
  # Use 'serve' for proper SPA support (rewrites all routes to index.html)
  npx --yes serve -s -l "$PORT" --no-clipboard >/dev/null 2>&1 &
  SERVER_PID=$!
elif command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "$PORT" >/dev/null 2>&1 &
  SERVER_PID=$!
else
  osascript -e 'display dialog "Neither Node.js (npx) nor Python 3 found.\nPlease install Node.js." buttons {"OK"} default button "OK" with icon stop with title "Cyberpunk GM Toolkit"'
  exit 1
fi

# Wait for server to be ready (up to 15 seconds)
READY=0
for i in $(seq 1 75); do
  if curl -s "http://localhost:$PORT" >/dev/null 2>&1; then
    READY=1
    break
  fi
  sleep 0.2
done

if [ "$READY" -eq 0 ]; then
  osascript -e 'display dialog "Server failed to start within 15 seconds." buttons {"OK"} default button "OK" with icon stop with title "Cyberpunk GM Toolkit"'
  exit 1
fi

# ── Open browser in app mode ──────────────────────────────────────

APP_URL="http://localhost:$PORT"

if [ -d "/Applications/Google Chrome.app" ]; then
  open -na "Google Chrome" --args --app="$APP_URL" --new-window
elif [ -d "/Applications/Chromium.app" ]; then
  open -na "Chromium" --args --app="$APP_URL" --new-window
elif [ -d "/Applications/Microsoft Edge.app" ]; then
  open -na "Microsoft Edge" --args --app="$APP_URL" --new-window
elif [ -d "/Applications/Brave Browser.app" ]; then
  open -na "Brave Browser" --args --app="$APP_URL" --new-window
else
  # Fallback: default browser (won't be app mode, but still works)
  open "$APP_URL"
fi

# ── Monitor and auto-shutdown ─────────────────────────────────────
# Wait for the browser to connect, then watch for disconnection.

sleep 3

# Keep the server alive while someone is connected to it.
# Check every 3 seconds — if no ESTABLISHED connections for 2 consecutive checks, shut down.
MISS_COUNT=0

while true; do
  sleep 3

  # Check if server is still running
  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    break
  fi

  # Check for active connections to our port
  if lsof -i :"$PORT" 2>/dev/null | grep -q ESTABLISHED; then
    MISS_COUNT=0
  else
    MISS_COUNT=$((MISS_COUNT + 1))
    # After 2 misses (6 seconds with no connections), shut down
    if [ "$MISS_COUNT" -ge 2 ]; then
      break
    fi
  fi
done

# Cleanup happens via trap
exit 0
