#!/usr/bin/env bash
# Runs on the VPS: installs /opt/codelava/incoming/release.tgz as the live app, with rollback.
set -euo pipefail
cd /opt/codelava
REL=incoming/release.tgz
[ -f "$REL" ] || { echo "no release"; exit 1; }

rm -rf app-new && mkdir app-new
tar xzf "$REL" -C app-new
mkdir -p app-new/storage

# Reuse node_modules when dependencies are unchanged; otherwise npm install (pnpm-traced modules break).
if [ -d app/node_modules ] && cmp -s app-new/package.json app/package.json; then
  cp -al app/node_modules app-new/node_modules
else
  docker run --rm -v "$PWD/app-new:/app" -w /app node:22-bookworm-slim \
    npm install --omit=dev --no-audit --no-fund --loglevel=error
fi
rm -rf app-new/node_modules/@img/sharp-wasm32

# Turbopack links externals as .next/node_modules/<pkg>-<hash>; point them at the real packages.
shopt -s nullglob
for e in app-new/.next/node_modules/* app-new/.next/node_modules/@*/*; do
  base=$(basename "$e")
  [[ "$base" =~ ^(.+)-[0-9a-f]{16}$ ]] || continue
  name=${BASH_REMATCH[1]}
  parent=$(basename "$(dirname "$e")")
  rm -rf "$e"
  if [[ "$parent" == @* ]]; then ln -s "../../../node_modules/$parent/$name" "$e"
  else ln -s "../../node_modules/$name" "$e"; fi
done

rm -rf app-prev
mv app app-prev
mv app-new app
docker compose up -d --force-recreate web

for i in $(seq 1 30); do
  sleep 2
  code=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3100/en || true)
  if [ "$code" = 200 ]; then
    echo "deploy ok"; rm -f "$REL"
    # Pre-encode every optimised image (AVIF + WebP) through nginx so visitors never wait on sharp.
    # Already-cached variants return instantly, so only new images cost CPU. Sequential = gentle.
    [ -f warm-images.sh ] && setsid nohup nice -n 10 bash warm-images.sh < /dev/null > warm-images.log 2>&1 &
    exit 0
  fi
done

echo "health check failed ($code) — rolling back"
rm -rf app-failed && mv app app-failed && mv app-prev app
docker compose up -d --force-recreate web
exit 1
