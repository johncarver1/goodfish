# Исправление ошибок установки

## Проблемы:

1. Конфликт версий @types/react
2. Старая версия expo-cli не поддерживает `--fix`
3. Нужно использовать правильные команды

## Решение:

### Шаг 1: Установите зависимости с --legacy-peer-deps

```powershell
cd d:\MyProjects\SushiBar
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item package-lock.json -ErrorAction SilentlyContinue

npm install --legacy-peer-deps
```

Флаг `--legacy-peer-deps` позволит установить зависимости, игнорируя конфликты peer dependencies.

### Шаг 2: Обновите Expo пакеты вручную

Вместо `npx expo install --fix` (который не работает), используйте:

```powershell
npx expo install expo-status-bar react-native-safe-area-context react-native-screens
```

Или установите все Expo пакеты по отдельности:

```powershell
npx expo install expo-status-bar
npx expo install react-native-safe-area-context
npx expo install react-native-screens
```

### Шаг 3: Проверьте версию Expo CLI

Убедитесь, что используете новый Expo CLI:

```powershell
npm install -g @expo/cli@latest
```

Или используйте локально:

```powershell
npx @expo/cli@latest install expo-status-bar
```

### Шаг 4: Запустите проект

```powershell
npm start
```

## Альтернативное решение (если не работает):

Если проблемы продолжаются, попробуйте использовать точные версии из официальной документации Expo SDK 54:

1. Удалите package.json и создайте новый проект:
```powershell
npx create-expo-app@latest temp-project --template blank-typescript
```

2. Скопируйте версии зависимостей из нового проекта

3. Или используйте готовый шаблон и перенесите код

## Проверка после установки:

```powershell
# Проверьте версии
npm list expo react react-native

# Должно показать:
# expo@54.x.x
# react@19.1.0
# react-native@0.81.x
```

## Если все еще ошибка SDK 51:

Проверьте, что в package.json действительно указано:

```json
"expo": "~54.0.0"
```

И перезапустите Metro bundler с очисткой кэша:

```powershell
npm start -- --clear
```
