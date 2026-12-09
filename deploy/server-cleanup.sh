#!/usr/bin/env bash
# Убирает со сервера всё, что осталось от запуска сайта через bun и pm2,
# чтобы на диске и в памяти осталось место под hvostun-core.
# Запускать от root, когда сайт уже открывается из Docker (/opt/hvostun-web).
# Повторный запуск безопасен. Тома Docker не удаляются.
set -euo pipefail

if [[ $EUID -ne 0 ]]; then
  echo "Запусти от root: sudo bash $0" >&2
  exit 1
fi

APP_DIR=/opt/hvostun-web
export DEBIAN_FRONTEND=noninteractive

echo "→ До уборки"
df -h /
free -m || true

if [[ -d /root/hvostun-web && ! -f "$APP_DIR/.env" ]]; then
  echo "Есть /root/hvostun-web, но нет $APP_DIR/.env. Перенесите настройки tuna и запустите снова." >&2
  exit 1
fi

if [[ ! -f "$APP_DIR/compose.yml" || ! -f "$APP_DIR/images.env" ]] || ! docker compose --project-directory "$APP_DIR" --env-file "$APP_DIR/images.env" -f "$APP_DIR/compose.yml" ps --status running --services | grep -q '^web-'; then
  echo "Docker-сайт не запущен. Сначала завершите переход на образ, потом уборку." >&2
  exit 1
fi

echo "→ Останавливаю старый pm2"
if command -v pm2 >/dev/null 2>&1; then
  pm2 kill || true
  pm2 unstartup systemd || true
fi
rm -rf /root/.pm2
rm -f /etc/systemd/system/pm2-root.service
systemctl disable pm2-root.service >/dev/null 2>&1 || true
rm -f /etc/systemd/system/multi-user.target.wants/pm2-root.service

if [[ -d /root/hvostun-web ]]; then
  echo "→ Удаляю клон /root/hvostun-web"
  rm -rf /root/hvostun-web
fi

echo "→ bun, Node.js, tuna на хосте"
rm -rf /root/.bun
sed -i '/BUN_INSTALL/d;/# bun/d' /root/.bashrc || true
if command -v npm >/dev/null 2>&1; then
  npm rm -g pm2 >/dev/null 2>&1 || true
fi
if dpkg -s nodejs >/dev/null 2>&1; then
  apt-get purge -y nodejs
fi
rm -f /etc/apt/sources.list.d/nodesource.list
rm -f /etc/apt/keyrings/nodesource.gpg /usr/share/keyrings/nodesource.gpg
rm -rf /root/.npm /usr/lib/node_modules

if dpkg -s tuna-cli >/dev/null 2>&1; then
  apt-get purge -y tuna-cli
fi
rm -f /usr/local/bin/tuna
rm -f /etc/apt/sources.list.d/tuna-forgejo.list /usr/share/keyrings/tuna-forgejo.gpg
rm -rf /root/.config/tuna

rm -rf /root/.cache
rm -rf /tmp/* || true

echo "→ Лишние пакеты облачного образа"
if command -v snap >/dev/null 2>&1; then
  system_snaps='bare|core|core18|core20|core22|core24|snapd|snapd-desktop-integration|gtk-common-themes|gnome-42-2204|gnome-46-2404|firmware-updater|lxd'
  extra="$(snap list 2>/dev/null | awk 'NR>1 {print $1}' | grep -Ev "^(${system_snaps})$" || true)"
  if [[ -z "$extra" ]]; then
    apt-get purge -y snapd || true
    rm -rf /snap /var/snap /var/lib/snapd /root/snap
    cat > /etc/apt/preferences.d/no-snapd <<'EOF'
Package: snapd
Pin: release *
Pin-Priority: -1
EOF
  else
    echo "snapd оставлен: есть несистемные snap-пакеты:"
    echo "$extra"
  fi
fi

remove=()
for pkg in modemmanager udisks2 fwupd packagekit multipath-tools lxd-installer; do
  if dpkg -s "$pkg" >/dev/null 2>&1; then
    remove+=("$pkg")
  fi
done
if ((${#remove[@]})); then
  echo "Удаляю пакеты: ${remove[*]}"
  apt-get purge -y "${remove[@]}"
fi

echo "→ Пакеты и логи"
apt-get autoremove --purge -y
apt-get clean
install -d /etc/systemd/journald.conf.d
cat > /etc/systemd/journald.conf.d/size.conf <<'EOF'
[Journal]
SystemMaxUse=50M
EOF
systemctl restart systemd-journald || true
journalctl --vacuum-size=50M || true
rm -f /var/log/*.gz /var/log/*.[0-9] /var/log/*.[0-9].gz || true

echo "→ Логи Docker и неиспользуемые образы"
if command -v docker >/dev/null 2>&1; then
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
  docker image prune -af
  docker builder prune -af
fi

if [[ -f /swapfile ]]; then
  echo "→ Удаляю /swapfile"
  swapoff /swapfile || true
  rm -f /swapfile
  sed -i '\|/swapfile|d' /etc/fstab
fi

if ! swapon --show | awk '{print $1}' | grep -qx /dev/zram0; then
  echo "→ Включаю zram"
  apt-get install -y systemd-zram-generator
  cat > /etc/systemd/zram-generator.conf <<'EOF'
[zram0]
zram-size = 512M
compression-algorithm = zstd
EOF
  systemctl daemon-reload
  systemctl start systemd-zram-setup@zram0.service
fi

echo "→ После уборки"
df -h /
free -m || true
echo "✓ На сервере остаются Docker и $APP_DIR. Тома Docker не трогались."
