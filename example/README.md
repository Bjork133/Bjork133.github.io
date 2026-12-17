# example — bjork133 portfolio (Next.js)

Полноэкранная версия портфолио: ASCII-орб слева, панели справа, перелистывание
колесом, стрелками, свайпом или точками у правого края. Одна страница, RU/EN
переключаются на месте. Без аналитики и внешних счётчиков.

## Запуск

```sh
npm install
npm run dev          # http://localhost:3000
npm run build        # статическая сборка в out/
```

Сборка — статический экспорт (`output: 'export'`), сервер не нужен.

## Где что менять

```
components/portfolio/data.ts        весь текст: RU/EN, проекты, ссылки, подписи
components/portfolio/portfolio.tsx  каркас, навигация, жесты, язык
components/portfolio/panels.tsx     разметка панелей
components/portfolio/ascii-orb.tsx  ASCII-орб и бегущее кольцо
app/globals.css                     палитра (графит + янтарь) в :root
app/layout.tsx                      метаданные, шрифты
```

## Публикация

Содержимое `out/` кладётся в корень `Bjork133.github.io` (ветка `main`) —
пути к `_next/...` абсолютные, поэтому сайт должен жить в корне домена.
