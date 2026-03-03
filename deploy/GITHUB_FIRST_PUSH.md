# Первый раз выкладываем проект на GitHub

Репозиторий на GitHub вы уже создали. Дальше — привязать к нему локальный проект и отправить код.

## 1. Откройте терминал в папке проекта

Перейдите в папку проекта (где лежат `package.json`, папки `src`, `server`):

```bash
cd d:\MyProjects\SushiBar
```

## 2. Инициализация Git (обязательно сделайте первым)

```bash
git init
```

Без этой команды все остальные выдадут «not a git repository».

## 3. Добавьте удалённый репозиторий

Подставьте **ваш** URL репозитория (из GitHub: кнопка **Code** → скопировать HTTPS):

```bash
git remote add origin https://github.com/ВАШ_ЛОГИН/SushiBar.git
```

Пример: если логин `ivanov`, репозиторий `SushiBar`, то:
`https://github.com/ivanov/SushiBar.git`

## 4. Добавьте все файлы и сделайте первый коммит

```bash
git add .
git commit -m "Первый коммит: приложение Good Fish и бэкенд"
```

## 5. Отправьте код на GitHub

Имя ветки по умолчанию может быть `main` или `master`. Если GitHub создал репозиторий с веткой `main`:

```bash
git branch -M main
git push -u origin main
```

Введите логин и пароль (или токен) GitHub, если спросит.

---

**Готово.** После этого в cloud-init в поле `YOUR_REPO_URL` подставляйте этот же URL (например `https://github.com/ivanov/SushiBar.git`), и VPS сможет склонировать проект при развёртывании.
