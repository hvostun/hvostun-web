# Хвостун: Дома Спокойно

## Локальный запуск

```bash
bun install
bun run dev
```

Сайт откроется на http://localhost:5173.

Продакшен-сборка (Node-сервер, тот же порт 5173):

```bash
bun run build
bun run start
```

После правок в коде снова запусти `bun run build` и перезапусти `bun run start`.

## Доступ снаружи через tuna

Cloudflare / Wrangler не нужны. Локально tuna пробрасывает сервер на порту 5173: `dev` или прод-сборку через `start`. На облачном сервере туннель работает отдельным контейнером, см. раздел про деплой.

CLI для локального запуска ставится отдельно: [установка tuna](https://tuna.am/docs/guides/install/install-cli/).

Скопируй пример и заполни `.env`:

```bash
cp .env.example .env
```

Нужен `TUNA_API_KEY` (ключ с набором «Для туннелей»; устаревший `TUNA_TOKEN` тоже подойдет) и **один** из вариантов:

- `TUNA_DOMAIN` — свой домен (`tuna http 5173 --domain=…`)
- `TUNA_SUBDOMAIN` — поддомен tuna (`tuna http 5173 --subdomain=…`)

Опционально: `TUNA_LOCATION` (`ru` или `nl`).

В одном терминале подними сайт, в другом — туннель:

```bash
bun run build && bun run start
bun run tunnel
```

Пока оба процесса работают, сайт открывается по адресу tuna. Остановил их — адрес перестаёт отвечать.

## Автодеплой на сервер (GitHub Actions)

Прод крутится в Docker на облачном Ubuntu. GitHub Actions собирает образ, публикует его в GHCR (`ghcr.io/hvostun/hvostun-web:<коммит>`) и по SSH переключает сервер. Сервер ничего не собирает: bun, Node и клон репозитория ему не нужны.

На сервере в `/opt/hvostun-web` два контейнера сайта, `web-blue` и `web-green`. Перед ними Caddy, наружу его порт не открыт (`127.0.0.1:8080`; другой порт задается `PROXY_PORT` в `.env`). Tuna смотрит только на Caddy. Деплой поднимает новую версию во втором контейнере, ждет, пока Docker отметит ее как healthy, и только потом останавливает старую. Пока старая еще работает, Caddy отдает ее. На переключении сайт не пропадает. Если новая версия не ответила, старая остается, а деплой в GitHub помечается упавшим.

Один раз, при переносе туннеля из pm2 в Docker, сайт будет недоступен около минуты.

```text
/opt/hvostun-web/
  .env            # TUNA_API_KEY и TUNA_DOMAIN, только на сервере
  images.env      # какой образ у какого цвета, пишет deploy.sh
  compose.yml
  Caddyfile
  deploy.sh
```

### 1. Подготовить сервер, сайт в pm2 продолжает работать

```bash
scp deploy/server-setup.sh root@SERVER_IP:/tmp/
ssh root@SERVER_IP 'bash /tmp/server-setup.sh'
```

Скрипт ставит Docker Engine и плагин compose, включает сжатую подкачку zram на 512 МБ (диск она не занимает) и ограничивает логи контейнеров: 3 файла по 10 МБ. Повторный запуск безопасен.

### 2. Ключ tuna и вход в GHCR

В кабинете tuna создайте API-ключ с набором «Для туннелей». На сервере:

```bash
ssh root@SERVER_IP
cat > /opt/hvostun-web/.env <<'EOF'
TUNA_API_KEY=ключ
TUNA_DOMAIN=hvostun.com
EOF
chmod 600 /opt/hvostun-web/.env
```

Если пакет в GHCR будет приватным, создайте classic PAT с правом `read:packages` и выполните на сервере `docker login ghcr.io`. Для публичного пакета вход не нужен.

### 3. Ключ для GitHub Actions

```bash
ssh-keygen -t ed25519 -f hvostun-deploy -N "" -C "github-actions"
cat hvostun-deploy.pub | ssh root@SERVER_IP 'cat >> /root/.ssh/authorized_keys'
ssh -i hvostun-deploy root@SERVER_IP 'echo ok'
```

Пока сайт работает под root, секрет `DEPLOY_USER` равен `root`. Ключ дает полный доступ к серверу, позже лучше перенести деплой на отдельного пользователя.

### 4. Секреты и переменная в GitHub

Settings → Secrets and variables → Actions → **Secrets**:

| Секрет | Значение |
| --- | --- |
| `DEPLOY_HOST` | IP сервера |
| `DEPLOY_PORT` | SSH-порт, если не 22 (необязательно) |
| `DEPLOY_USER` | `root` |
| `DEPLOY_SSH_KEY` | приватный ключ `hvostun-deploy` целиком, вместе со строками `BEGIN`/`END` |
| `DEPLOY_PATH` | `/opt/hvostun-web` |

Там же → **Variables**: `VITE_YANDEX_METRIKA_ENABLED` = `true` или `false`. Значение вшивается в образ при сборке. Если переменную не задать, счетчик включен.

В организации `hvostun` откройте Settings → GitHub Apps и уберите у Lovable доступ к этому репозиторию, если приложение еще установлено.

### 5. Первый образ рядом со старым сайтом, без простоя

Закоммитьте изменения и запушьте в `main` (или Actions → Deploy → Run workflow). Поднимутся `web-blue` и Caddy. Tuna в Docker не стартует, пока ее не запустить отдельно, поэтому текущий туннель в pm2 не прерывается.

Проверка на сервере:

```bash
curl -I http://127.0.0.1:8080/          # HTTP 200
cd /opt/hvostun-web && docker compose --env-file images.env ps
```

У `web-blue` должно быть `healthy`.

### 6. Перевести туннель, простой около минуты

```bash
pm2 stop hvostun-tunnel
cd /opt/hvostun-web
docker compose --env-file .env --env-file images.env up -d tuna
docker compose --env-file .env --env-file images.env logs tuna
```

В логе tuna найдите публичный адрес и откройте его в браузере. Если что-то не так:

```bash
docker compose --env-file .env --env-file images.env stop tuna
pm2 start hvostun-tunnel
```

### 7. Проверить деплой без простоя

Сделайте тестовый коммит. Пока идет деплой:

```bash
while true; do curl -s -o /dev/null -w "%{http_code}\n" https://hvostun.com/; sleep 0.5; done
```

Все ответы должны быть 200.

### 8. Убрать со сервера старый способ запуска

Когда сайт уже открывается из Docker, от root:

```bash
bash /opt/hvostun-web/server-cleanup.sh
```

Скрипт сначала проверяет, что контейнер сайта запущен и `/opt/hvostun-web/.env` на месте. Затем удаляет pm2 и его службу, клон `/root/hvostun-web`, bun, Node.js, tuna на хосте, snapd (только если нет своих snap-пакетов), неиспользуемые пакеты облачного образа и старые ядра, ограничивает системные логи 50 МБ и удаляет `/swapfile`, если он был. Образы Docker без контейнеров тоже удаляются. Тома не трогаются: `docker volume prune` здесь нет, базу будущего `hvostun-core` это не сотрет.

Если скрипт меняет настройки логов Docker, он перезапускает Docker на несколько секунд. Контейнеры с `restart: unless-stopped` поднимаются сами.

До и после скрипт печатает `df -h /` и `free -m`. После уборки свободно должно быть около 2,5–3 ГБ из 5 ГБ. Этого хватает на образы `hvostun-core` (PostgreSQL, backend и Traefik, примерно 1 ГБ) и базу. Точную цифру покажет скрипт.

Повторять уборку можно. Повседневная чистка образов после деплоя уже есть в `deploy.sh`: неиспользуемые образы старше 72 часов удаляются, предыдущая версия остается для отката.

### Откат

Actions → Deploy → Run workflow → в поле sha полный коммит, который уже собирался. Либо на сервере, подставив образ, который еще есть локально:

```bash
cd /opt/hvostun-web
docker images ghcr.io/hvostun/hvostun-web
bash deploy.sh ghcr.io/hvostun/hvostun-web:<прежний-sha>
```

Откат идет тем же переключением: новая (то есть предыдущая) версия поднимается рядом, старая останавливается только после проверки.

### Полезные команды

```bash
cd /opt/hvostun-web
docker compose --env-file .env --env-file images.env ps
docker compose --env-file .env --env-file images.env logs -f proxy
docker compose --env-file .env --env-file images.env logs -f tuna
grep ACTIVE images.env
```

## Яндекс Метрика

Перед включением проверьте, что опубликованная политика конфиденциальности описывает использование аналитики и что применимые требования к согласию выполнены. В коде Вебвизор не включен, форма и контакты в события не передаются.

1. Сайт настроен на счетчик `114251928`. Счетчик выключен, только если `VITE_YANDEX_METRIKA_ENABLED=false`. Локально задайте переменную в `.env` до `bun run build`. На сервере она вшивается в образ: переменная GitHub `VITE_YANDEX_METRIKA_ENABLED` (Settings → Secrets and variables → Actions → Variables). Если ее не задать, счетчик включен. С флагом он работает только на `hvostun.com` и `www.hvostun.com`.
2. В разделе [«Цели» Яндекс Метрики](https://yandex.ru/support/metrica/ru/general/goal-js-event) создайте три цели типа «Целевое событие», с условием точного совпадения идентификатора:

   | Цель | Идентификатор | Что считается |
   | --- | --- | --- |
   | Помочь исследованию | `research_click` | Клик по кнопке перехода к исследованию |
   | Участвовать в пилоте | `pilot_click` | Клик по кнопке перехода в Telegram, не отправленная заявка |
   | Условное дочитывание статьи | `article_read` | Не менее 30 секунд на видимой вкладке и достижение конца текста, один раз за открытие |

3. Открытия статей смотрите по адресам отдельных материалов `/polezno/...` в [отчете «Популярное»](https://yandex.ru/support/metrica/content/popular.html). В целях есть параметры `placement` для кнопок и `article_slug` для дочитывания.
4. На опубликованном сайте [проверьте загрузку счетчика](https://mobi.yandex.com/support/metrica/ru/general/check-counter) и отдельно каждую цель. Изменение только якоря в адресе не должно создавать просмотр, а быстрый уход со страницы статьи не должен засчитываться как дочитывание.
