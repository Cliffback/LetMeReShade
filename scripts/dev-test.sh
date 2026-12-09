#!/usr/bin/env bash
set -euo pipefail

PLUGIN_DIR="$HOME/homebrew/plugins/LetMeReShade"
BACKUP_DIR="$HOME/homebrew/plugins/.LetMeReShade.backup"

BACKED_UP=0
SUDO_KEEPALIVE_PID=""

# Ensure we restore the backup even if something goes wrong after deployment
restore_backup() {
  if [ "$BACKED_UP" -ne 1 ]; then
    return
  fi
  if [ -d "$BACKUP_DIR" ]; then
    echo "Restoring original plugin (sudo may be required)..."
    sudo -v
    sudo rm -rf "$PLUGIN_DIR"
    sudo mv "$BACKUP_DIR" "$PLUGIN_DIR"
    sudo systemctl restart plugin_loader.service
    echo "Restored original plugin and restarted Decky Loader."
  fi
}

cleanup() {
  if [ -n "$SUDO_KEEPALIVE_PID" ]; then
    kill "$SUDO_KEEPALIVE_PID" 2>/dev/null || true
  fi
  restore_backup
}

main() {
  # Cache sudo credentials once
  sudo -v

  # Keep the sudo timestamp alive for the whole session so the EXIT trap never
  # prompts for a password after the credential timestamp would have expired.
  while kill -0 "$$" 2>/dev/null; do sudo -n true 2>/dev/null || true; sleep 60; done &
  SUDO_KEEPALIVE_PID=$!

  # Restore backup on exit (covers normal exit and interrupts)
  trap cleanup EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM
  trap 'exit 129' HUP

  # 1. Build the plugin
  pnpm run build

  # 2. Back up existing plugin
  if [ -d "$PLUGIN_DIR" ]; then
    sudo rm -rf "$BACKUP_DIR"
    sudo mv "$PLUGIN_DIR" "$BACKUP_DIR"
    BACKED_UP=1
    echo "Backed up existing plugin to $BACKUP_DIR"
  fi

  # 3. Deploy to plugins directory
  sudo mkdir -p "$PLUGIN_DIR/dist" "$PLUGIN_DIR/defaults"
  sudo cp -r dist/* "$PLUGIN_DIR/dist/"
  sudo cp -r defaults/* "$PLUGIN_DIR/defaults/"
  sudo cp main.py package.json plugin.json "$PLUGIN_DIR/"
  sudo sed -i 's/"version": "\([^"]*\)"/"version": "\1-dev"/' "$PLUGIN_DIR/package.json"
  # Dev builds don't get Decky's downloaded remote binaries; link the installed
  # backup's bin so shader listing/installation works during local testing.
  if [ -d "$BACKUP_DIR/bin" ]; then
    sudo ln -sfnT "$BACKUP_DIR/bin" "$PLUGIN_DIR/bin"
  fi
  echo "Dev build deployed to $PLUGIN_DIR"

  # 4. Restart Decky so it loads the new plugin
  sudo systemctl restart plugin_loader.service
  echo "Decky Loader restarted."

  # 5. Launch gamescope with Steam gamepadui
  echo "Launching gamescope..."
  gamescope -- steam -gamepadui

  # 6. Restore happens automatically via the EXIT trap
  echo "Gamescope exited."
}

main "$@"
