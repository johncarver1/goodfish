# Развёртывание Good Fish на VPS

Скрипт **cloud-init** поднимает на Ubuntu 22.04/24.04:

- Node.js 20 LTS  
- PostgreSQL (пользователь и БД `sushibar`)  
- Бэкенд приложения из репозитория (папка `server`)  
- PM2 для запуска API  
- Nginx как reverse proxy на порт 80  

## Перед запуском

1. Откройте `cloud-init.yaml` и замените **только** `YOUR_REPO_URL` на URL вашего репозитория (например `https://github.com/username/SushiBar.git` или `git@github.com:username/SushiBar.git`). Пароль БД и JWT-секрет генерируются автоматически при первом запуске; пароль сохраняется в `/root/sushibar-credentials.txt` на сервере.

2. При создании VPS в панели хостинга (Selectel, Timeweb, REG.RU, VDSina и т.п.) укажите этот файл как **User Data** / **Cloud-init** (часто в разделе «Дополнительно» или «Скрипт при первом запуске»).  
   Либо после первой загрузки сервера скопируйте отредактированный `cloud-init.yaml` на сервер и выполните:
   ```bash
   sudo cloud-init init --local
   sudo cloud-init single -n config
   ```

## После первого запуска

1. Пароль от БД PostgreSQL лежит в `/root/sushibar-credentials.txt` (сгенерирован автоматически).

2. Подключитесь по SSH и проверьте:
   ```bash
   sudo -u sushibar pm2 status
   curl -s http://localhost:3000/health
   curl -s http://ВАШ_IP/health
   ```

3. В **приложении** (Expo) задайте URL бэкенда:
   - В `.env` в корне проекта или в настройках сборки:  
     `EXPO_PUBLIC_BACKEND_URL=https://ваш-домен.ru` или `http://IP_СЕРВЕРА`
   - Без HTTPS мобильные приложения могут блокировать запросы — для продакшена лучше настроить домен и SSL (см. ниже).

## Домен и HTTPS

Если у вас есть домен, привязанный к IP VPS:

1. В Nginx замените `server_name _;` на `server_name ваш-домен.ru;` в `/etc/nginx/sites-available/sushibar-api`.
2. Установите сертификат:
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d ваш-домен.ru
   ```
3. В приложении используйте `EXPO_PUBLIC_BACKEND_URL=https://ваш-домен.ru`.

## Если репозиторий приватный

На VPS нужно настроить доступ к Git (SSH-ключ или токен). Например, после создания пользователя `sushibar`:

```bash
sudo -u sushibar bash
mkdir -p ~/.ssh
# Вставьте приватный ключ в ~/.ssh/id_rsa и настройте git clone по SSH
```

Либо клонируйте репозиторий вручную в `/opt/sushibar` под своим пользователем, затем:

```bash
sudo chown -R sushibar:sushibar /opt/sushibar
cd /opt/sushibar/server
sudo -u sushibar npm ci && sudo -u sushibar node src/initDb.js
sudo -u sushibar pm2 start src/index.js --name sushibar-api
sudo -u sushibar pm2 save
```

## Обновление кода на сервере

```bash
cd /opt/sushibar
sudo -u sushibar git pull
cd server && sudo -u sushibar npm ci
sudo -u sushibar pm2 restart sushibar-api
```
