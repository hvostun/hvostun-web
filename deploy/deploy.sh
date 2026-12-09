#!/usr/bin/env bash
# Переключает сайт на новый образ без простоя: поднимает второй контейнер,
# дожидается healthcheck и только потом останавливает предыдущий.
# Запуск из каталога с compose.yml: bash deploy.sh ghcr.io/hvostun/hvostun-web:<sha>
# Tuna перезапускается только если уже была запущена.
set -euo pipefail

IMAGE="${1:?Укажите образ: bash deploy.sh ghcr.io/hvostun/hvostun-web:<sha>}"
APP_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$APP_DIR"

if ! [[ "$IMAGE" =~ ^[a-zA-Z0-9][a-zA-Z0-9._:/-]*$ ]]; then
  echo "Некорректное имя образа: $IMAGE" >&2
  exit 1
fi

for cmd in docker curl; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "$cmd не найден" >&2
    exit 1
  fi
done

if ! mkdir "$APP_DIR/.deploy.lock" 2>/dev/null; then
  echo "Другой деплой уже идет. Если это не так, удалите $APP_DIR/.deploy.lock" >&2
  exit 1
fi
trap 'rmdir "$APP_DIR/.deploy.lock"' EXIT

compose() {
  local -a env_args=(--env-file "$APP_DIR/images.env")
  if [[ -f "$APP_DIR/.env" ]]; then
    env_args=(--env-file "$APP_DIR/.env" "${env_args[@]}")
  fi
  docker compose "${env_args[@]}" "$@"
}

service_running() {
  compose ps --status running --services 2>/dev/null | grep -qx "$1"
}

write_images() {
  cat >"$APP_DIR/images.env" <<EOF
WEB_BLUE_IMAGE=$1
WEB_GREEN_IMAGE=$2
ACTIVE=$3
EOF
}

wait_healthy() {
  local service="$1"
  local cid=""
  local status=""
  local _i
  for _i in $(seq 1 30); do
    cid="$(compose ps -aq "$service" 2>/dev/null | head -n 1 || true)"
    if [[ -n "$cid" ]]; then
      status="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$cid")"
      case "$status" in
        healthy) return 0 ;;
        unhealthy)
          echo "Контейнер $service unhealthy" >&2
          docker logs --tail 40 "$cid" >&2 || true
          return 1
          ;;
      esac
      if [[ "$(docker inspect -f '{{.State.Status}}' "$cid")" == "exited" ]]; then
        echo "Контейнер $service завершился" >&2
        docker logs --tail 40 "$cid" >&2 || true
        return 1
      fi
    fi
    sleep 2
  done
  echo "Контейнер $service не стал healthy за 60 секунд (статус: ${status:-нет контейнера})" >&2
  [[ -n "$cid" ]] && docker logs --tail 40 "$cid" >&2 || true
  return 1
}

proxy_ok() {
  local _i
  local url="http://127.0.0.1:${PROXY_PORT:-8080}/"
  for _i in $(seq 1 10); do
    curl -fsS -o /dev/null --max-time 5 "$url" && return 0
    sleep 1
  done
  echo "Прокси не ответил 200 на $url" >&2
  return 1
}

if [[ "${ALLOW_LOCAL_IMAGE:-}" == 1 ]]; then
  docker image inspect "$IMAGE" >/dev/null
else
  docker pull "$IMAGE"
fi

active=""
if [[ -f images.env ]]; then
  # shellcheck disable=SC1091
  source images.env
  active="${ACTIVE:-}"
  if service_running web-green && ! service_running web-blue; then
    active=green
  elif service_running web-blue && ! service_running web-green; then
    active=blue
  fi
fi

blue_image="${WEB_BLUE_IMAGE:-$IMAGE}"
green_image="${WEB_GREEN_IMAGE:-$IMAGE}"

if [[ "$active" == "green" ]]; then
  next=blue
  prev=green
elif [[ "$active" == "blue" ]]; then
  next=green
  prev=blue
else
  next=blue
  prev=""
fi

if [[ "$next" == "blue" ]]; then
  blue_image="$IMAGE"
else
  green_image="$IMAGE"
fi

old_blue="${WEB_BLUE_IMAGE:-$IMAGE}"
old_green="${WEB_GREEN_IMAGE:-$IMAGE}"
old_active="${active:-blue}"

rollback() {
  echo "✗ Откат на web-${prev:-none}" >&2
  compose stop "web-$next" >/dev/null 2>&1 || true
  if [[ -n "$prev" ]]; then
    write_images "$old_blue" "$old_green" "$old_active"
    service_running "web-$prev" || compose up -d --no-deps "web-$prev"
  else
    rm -f images.env
  fi
  exit 1
}

tuna_was_running=0
if [[ -f images.env ]]; then
  service_running tuna && tuna_was_running=1
fi

echo "→ Поднимаю web-$next ($IMAGE)"
write_images "$blue_image" "$green_image" "${prev:-$next}"
compose up -d --no-deps --force-recreate "web-$next"
if ! compose up -d --no-deps proxy; then
  echo "Не удалось поднять прокси" >&2
  rollback
fi
if ((tuna_was_running)); then
  compose up -d --no-deps tuna
fi

if ! wait_healthy "web-$next"; then
  rollback
fi

if ! proxy_ok; then
  rollback
fi

if [[ -n "$prev" ]]; then
  echo "→ Останавливаю web-$prev"
  compose stop "web-$prev"
  if ! proxy_ok; then
    echo "После остановки web-$prev сайт не отвечает" >&2
    compose up -d --no-deps "web-$prev" || true
    rollback
  fi
fi

write_images "$blue_image" "$green_image" "$next"

if [[ "$IMAGE" == ghcr.io/* ]]; then
  docker image prune -af --filter "until=72h" >/dev/null || true
fi

echo "✓ Задеплоен $IMAGE на web-$next"
