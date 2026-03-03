# Как исправить ошибку «could not lock config file»

## Вариант 1: Удалить только lock-файл

1. **Закройте Cursor** (и все окна с этим проектом).
2. Откройте **PowerShell от имени администратора** (правый клик по «Пуск» → Windows PowerShell (администратор)).
3. Выполните:
   ```powershell
   Remove-Item -Force "D:\MyProjects\SushiBar\.git\config.lock" -ErrorAction SilentlyContinue
   cd D:\MyProjects\SushiBar
   git init
   ```
4. Если снова ошибка — переходите к варианту 2.

---

## Вариант 2: Полностью удалить папку .git

1. **Закройте Cursor** и все программы, которые могут использовать эту папку (Git GUI, другой терминал в SushiBar).
2. Откройте **Проводник** и перейдите в `D:\MyProjects\SushiBar`.
3. Включите отображение скрытых папок: «Вид» → поставьте галочку «Скрытые элементы».
4. Найдите папку **`.git`**, щёлкните правой кнопкой → **Удалить**.  
   Если не удаляется — откройте PowerShell **от имени администратора** и выполните:
   ```powershell
   Remove-Item -Recurse -Force "D:\MyProjects\SushiBar\.git"
   ```
5. Снова откройте обычный PowerShell в папке проекта и выполните:
   ```powershell
   cd D:\MyProjects\SushiBar
   git init
   git remote add origin https://github.com/johncarver1/goodfish.git
   git add .
   git commit -m "Первый коммит: приложение Good Fish и бэкенд"
   git branch -M main
   git push -u origin main
   ```

---

Если папка `.git` не удаляется: проверьте, не открыт ли проект в другой программе (другой Cursor, VS Code, Git Bash). Закройте их и попробуйте снова. Иногда помогает перезагрузка компьютера, после чего сразу удалить `.git` и выполнить `git init`.
