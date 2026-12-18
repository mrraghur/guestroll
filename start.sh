#!/usr/bin/env bash
set -euo pipefail

# Deploy Guestroll at https://www.krashy.com/eventpics.
# Set ADMIN_PASSWORD before running this script.
: "${ADMIN_PASSWORD:?Set ADMIN_PASSWORD before deploying}"

IMAGE="${IMAGE:-guestroll-exif-test}"
CONTAINER="${CONTAINER:-guestroll-eventpics}"

docker build \
  --build-arg NEXT_PUBLIC_BASE_PATH=/eventpics \
  -t "$IMAGE" .

docker rm -f "$CONTAINER" 2>/dev/null || true

docker run -d \
  --name "$CONTAINER" \
  -p 127.0.0.1:3000:3000 \
  -v guestroll-data:/data \
  -e PORT=3000 \
  -e DATA_DIR=/data \
  -e TRUST_PROXY=true \
  -e SECURE_COOKIES=true \
  -e FONTCONFIG_FILE=/app/fonts.conf \
  -e NODE_ENV=production \
  -e HOSTNAME=0.0.0.0 \
  -e PUBLIC_URL=https://www.krashy.com/eventpics \
  -e TZ=UTC \
  -e ADMIN_PASSWORD="$ADMIN_PASSWORD" \
  "$IMAGE"

echo "Deployed $CONTAINER. Check with: docker ps --filter name=$CONTAINER"
