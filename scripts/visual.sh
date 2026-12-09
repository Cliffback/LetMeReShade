#!/usr/bin/env bash
# Run the Playwright visual tests inside the official Playwright image so
# screenshots match CI. Extra args go to `playwright test`, for example:
#   scripts/visual.sh --update-snapshots=changed
#   scripts/visual.sh tests/steam-games.spec.ts
# Set CONTAINER_ENGINE=docker or podman to choose; podman is preferred.
set -euo pipefail

cd "$(dirname "$0")/.."

PW_VERSION=$(node -p "require('./node_modules/@playwright/test/package.json').version")
IMAGE="mcr.microsoft.com/playwright:v${PW_VERSION}-noble"

ENGINE=${CONTAINER_ENGINE:-}
if [ -z "$ENGINE" ]; then
  if command -v podman >/dev/null 2>&1; then
    ENGINE=podman
  elif command -v docker >/dev/null 2>&1; then
    ENGINE=docker
  else
    echo "Need podman or docker to run visual tests." >&2
    exit 1
  fi
fi

# Docker runs as root, so outputs need handing back to the host user.
# Rootless podman already maps container root to the host user.
CHOWN_TO=""
if [ "$ENGINE" = docker ]; then
  CHOWN_TO="$(id -u):$(id -g)"
fi

# node_modules and the pnpm store live in named volumes so the container's
# install doesn't replace the host's node_modules.
# shellcheck disable=SC2016 # expanded inside the container
"$ENGINE" run --rm --ipc=host \
  -e CI="${CI:-}" \
  -e CHOWN_TO="$CHOWN_TO" \
  -v "$PWD":/work -w /work \
  -v letmereshade-visual-node-modules:/work/node_modules \
  -v letmereshade-visual-pnpm-store:/pnpm-store \
  "$IMAGE" \
  bash -c '
    set -euo pipefail
    npm install -g --silent pnpm@12 >/dev/null
    CI=1 pnpm install --frozen-lockfile --store-dir /pnpm-store --reporter=silent
    status=0
    pnpm exec playwright test -c visual/playwright.config.ts "$@" || status=$?
    if [ -n "$CHOWN_TO" ]; then
      chown -R "$CHOWN_TO" visual/__screenshots__ test-results playwright-report 2>/dev/null || true
    fi
    exit $status
  ' bash "$@"
