# site

Личный сайт: `bjork`. Две статические страницы, без сборки и фреймворков.

## Посмотреть локально

Можно открыть `index.html` двойным кликом или поднять сервер:

```sh
python3 -m http.server 8000
```

Открыть <http://127.0.0.1:8000/>. Обе страницы работают и по `file://`.

## Файлы

```
index.html            русская страница
en/index.html         английская
assets/style.css      все стили, палитра в :root
assets/background.js  ASCII-фон: топографические линии на 2D canvas, без зависимостей
assets/fonts/         JetBrains Mono, два subset'а (latin, cyrillic)
favicon.svg           знак
```

## Что менять

- **Текст** — прямо в `index.html` и `en/index.html`. Секции: шапка, проекты, стек, контакты.
- **Цвета** — переменные в начале `assets/style.css`: `--bg`, `--ink`, `--amber` и т. д.
- **Фон** — `assets/background.js`: локальный рендер, без CDN и WebGL. Крутится
  `CELL`, `SPEED`, `COLORS`, `opacity`. Алгоритм топографических линий портирован из
  [asciify-engine](https://github.com/ayangabryl/asciify-engine) (MIT).
- **Шрифт** — `@font-face` в начале `style.css`. JetBrains Mono, лицензия OFL.

## Публикация

Любой статический хостинг. Для GitHub Pages достаточно положить содержимое папки
в ветку `main` и включить Pages в настройках репозитория. Сборка не нужна.
