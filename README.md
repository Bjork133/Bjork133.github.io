# site

Личный сайт `bjork` — терминальный интерфейс (`CORE.FILE`) в духе exieeez.site.
Две статические страницы, без сборки, фреймворков и внешних CDN.

## Посмотреть локально

Открыть `index.html` двойным кликом или поднять сервер:

```sh
python3 -m http.server 8000
```

Обе страницы работают и по `file://`: шрифты, скрипты и ссылки локальные,
переключатель RU/EN ведёт на конкретные файлы (`en/index.html`, `../index.html`).

## Файлы

```
index.html            русская страница
en/index.html         английская
assets/style.css      все стили, палитры тем в :root / html[data-theme]
assets/site.js        загрузочный экран, конфиг (тема, движение), стек, часы
assets/background.js  ASCII-фон: топографические линии на 2D canvas
assets/fonts/         JetBrains Mono, два subset'а (latin, cyrillic)
favicon.svg           знак
```

## Что менять

- **Текст** — прямо в `index.html` и `en/index.html`: шапка, цитаты, досье,
  ссылки, телеметрия, три карточки проектов.
- **Эффект «дешифровки»** — любой элемент с `data-scramble` при наведении
  мелькает случайными символами и собирается обратно. Отключается пресетом
  движения `reduced` или системной настройкой «уменьшить движение».
- **Цвета** — `:root` задаёт зелёную тему, ниже лежат `amber`, `cyan`, `crimson`.
  Активная тема хранится в `localStorage` (`bjork-theme`) и переключается кнопкой
  `config` в шапке.
- **Фон** — `assets/background.js` берёт цвет из переменной `--topo-rgb`, поэтому
  топографика перекрашивается вместе с темой. Крутится `CELL`, `SPEED`,
  `LEVELS`, `opacity`. Алгоритм линий портирован из
  [asciify-engine](https://github.com/ayangabryl/asciify-engine) (MIT).
- **Шрифт** — `@font-face` в начале `style.css`. JetBrains Mono, лицензия OFL.

## Публикация

GitHub Pages: репозиторий `Bjork133.github.io`, ветка `main`, корень. Сборка не
нужна — обновление сайта это commit + push. Адрес: <https://bjork133.github.io/>.
