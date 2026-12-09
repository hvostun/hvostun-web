#!/usr/bin/env bash
# Первичная настройка чистого Ubuntu-сервера под Docker-деплой hvostun-web.
# Запускать от root: bash server-setup.sh
# Повторный запуск безопасен. Сайт, уже работающий в pm2, не останавливается.
set -euo pipefail

if [[ $EUID -ne 0 ]]; then
  echo "Запусти от root: sudo bash $0" >&2
  exit 1
fi

APP_DIR=/opt/hvostun-web

echo "→ Диск и память до настройки"
df -h /
free -m || true

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl gnupg

if ! command -v docker >/dev/null 2>&1; then
  echo "→ Docker Engine и compose"
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
systemctl enable --now docker

echo "→ Ротация логов контейнеров"
install -d /etc/docker
daemon_json='{
  "log-driver": "local",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}'
if [[ ! -f /etc/docker/daemon.json ]] || ! cmp -s <(printf '%s\n' "$daemon_json") /etc/docker/daemon.json; then
  printf '%s\n' "$daemon_json" > /etc/docker/daemon.json
  systemctl restart docker
fi

echo "→ Сжатая подкачка zram, 512 МБ"
if ! swapon --show | awk '{print $1}' | grep -qx /dev/zram0; then
  apt-get install -y systemd-zram-generator
  cat > /etc/systemd/zram-generator.conf <<'EOF'
[zram0]
zram-size = 512M
compression-algorithm = zstd
EOF
  systemctl daemon-reload
  systemctl start systemd-zram-setup@zram0.service
fi

echo "→ Каталог $APP_DIR"
install -d -m 755 "$APP_DIR"

cat <<EOF

✓ Docker готов. Дальше:

1. API-ключ tuna (набор «Для туннелей») и домен запишите в $APP_DIR/.env:
     TUNA_API_KEY=...
     TUNA_DOMAIN=hvostun.com
     chmod 600 $APP_DIR/.env
2. Если пакет GHCR приватный, создайте classic PAT с правом read:packages и выполните:
     docker login ghcr.io
3. Публичный ключ GitHub Actions добавьте в ~/.ssh/authorized_keys
4. Секреты GitHub: DEPLOY_HOST, DEPLOY_USER, DEPLOY_SSH_KEY, DEPLOY_PATH=$APP_DIR
5. Запустите деплой. Tuna в Docker поднимается отдельно, после проверки сайта.
EOF
