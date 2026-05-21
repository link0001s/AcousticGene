#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE_FILE="$ROOT_DIR/docker-compose.yml"
NGINX_UPSTREAM_CONF="$ROOT_DIR/nginx/conf.d/upstream.conf"
NGINX_CONTAINER_NAME="${NGINX_CONTAINER_NAME:-acousticgene-nginx}"
DRY_RUN="${DRY_RUN:-0}"

HEALTH_ENDPOINT="${HEALTH_ENDPOINT:-/api/health}"
MAX_RETRIES="${MAX_RETRIES:-60}"
SLEEP_SECONDS="${SLEEP_SECONDS:-2}"

log() {
  printf '[%s] %s\n' "$(date '+%F %T')" "$*"
}

fail() {
  log "ERROR: $*"
  exit 1
}

run_cmd() {
  if [[ "$DRY_RUN" == "1" ]]; then
    log "[DRY_RUN] $*"
    return 0
  fi
  "$@"
}

required_cmds=(curl grep sed)
if [[ "$DRY_RUN" != "1" ]]; then
  required_cmds+=(docker)
fi

for cmd in "${required_cmds[@]}"; do
  command -v "$cmd" >/dev/null 2>&1 || fail "Missing required command: $cmd"
done

if [[ "$DRY_RUN" != "1" ]]; then
  docker compose version >/dev/null 2>&1 || fail "docker compose is not available"
fi
[[ -f "$COMPOSE_FILE" ]] || fail "docker-compose.yml not found: $COMPOSE_FILE"
[[ -f "$NGINX_UPSTREAM_CONF" ]] || fail "upstream conf not found: $NGINX_UPSTREAM_CONF"

# 1) 状态判定：当前流量指向 blue 还是 green
if grep -q 'server app-blue:8081; # ACTIVE_BACKEND' "$NGINX_UPSTREAM_CONF"; then
  ACTIVE_COLOR="blue"
  ACTIVE_SERVICE="app-blue"
  ACTIVE_PORT="18081"
  IDLE_COLOR="green"
  IDLE_SERVICE="app-green"
  IDLE_PORT="18082"
elif grep -q 'server app-green:8082; # ACTIVE_BACKEND' "$NGINX_UPSTREAM_CONF"; then
  ACTIVE_COLOR="green"
  ACTIVE_SERVICE="app-green"
  ACTIVE_PORT="18082"
  IDLE_COLOR="blue"
  IDLE_SERVICE="app-blue"
  IDLE_PORT="18081"
else
  fail "Cannot detect active backend from $NGINX_UPSTREAM_CONF"
fi

log "Current live instance: ${ACTIVE_COLOR} (${ACTIVE_SERVICE})"
log "Deploy target instance: ${IDLE_COLOR} (${IDLE_SERVICE})"

# 2) 拉起备用服务：拉镜像并强制重建备用实例
log "Pull latest image for ${IDLE_SERVICE} (skip if local-only build)..."
run_cmd docker compose -f "$COMPOSE_FILE" pull "$IDLE_SERVICE" || log "Pull skipped (likely local build only)."

log "Recreating standby instance: ${IDLE_SERVICE}"
run_cmd docker compose -f "$COMPOSE_FILE" up -d --force-recreate --no-deps --build "$IDLE_SERVICE"

# 3) 健康检查：必须 200 才继续
HEALTH_URL="http://127.0.0.1:${IDLE_PORT}${HEALTH_ENDPOINT}"
log "Health checking: ${HEALTH_URL}"

attempt=1
while true; do
  if [[ "$DRY_RUN" == "1" ]]; then
    status_code="200"
  else
  status_code="$(curl -s -o /dev/null -w '%{http_code}' "$HEALTH_URL" || true)"
  fi
  if [[ "$status_code" == "200" ]]; then
    log "Health check passed for ${IDLE_SERVICE}."
    break
  fi

  if (( attempt >= MAX_RETRIES )); then
    log "Health check failed after ${MAX_RETRIES} attempts. Keep current live instance unchanged."
    run_cmd docker compose -f "$COMPOSE_FILE" logs --tail=120 "$IDLE_SERVICE" || true
    exit 1
  fi

  log "Health check not ready (${status_code:-N/A}) attempt ${attempt}/${MAX_RETRIES}, retry in ${SLEEP_SECONDS}s..."
  sleep "$SLEEP_SECONDS"
  attempt=$((attempt + 1))
done

# 4) 无缝切流：替换 upstream ACTIVE_BACKEND
if [[ "$IDLE_COLOR" == "green" ]]; then
  sed -i.bak 's/server app-blue:8081; # ACTIVE_BACKEND/server app-green:8082; # ACTIVE_BACKEND/' "$NGINX_UPSTREAM_CONF"
else
  sed -i.bak 's/server app-green:8082; # ACTIVE_BACKEND/server app-blue:8081; # ACTIVE_BACKEND/' "$NGINX_UPSTREAM_CONF"
fi
rm -f "$NGINX_UPSTREAM_CONF.bak"

# 5) 平滑重载
log "Reloading nginx for zero-downtime cutover..."
run_cmd docker exec "$NGINX_CONTAINER_NAME" nginx -s reload

# 6) 资源回收：停并删旧实例
log "Stopping old instance: ${ACTIVE_SERVICE}"
run_cmd docker compose -f "$COMPOSE_FILE" stop "$ACTIVE_SERVICE" || true
run_cmd docker compose -f "$COMPOSE_FILE" rm -f "$ACTIVE_SERVICE" || true

log "Deployment finished. Live instance is now: ${IDLE_COLOR}"
