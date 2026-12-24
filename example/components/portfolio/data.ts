export type ProjectId = 'raft' | 'encui' | 'libcore'
export type OrbMode = 'intro' | ProjectId | 'contact'
export type Locale = 'ru' | 'en'
export const LOCALES: Locale[] = ['ru', 'en']

export type Project = {
  id: ProjectId
  name: string
  stack: string
  tagline: string
  description: string
  features: string[]
  snippet: { cmd: string; out: string }
  links: { label: string; href: string }[]
}

export type Dictionary = {
  nav: {
    label: string
    intro: string
    contact: string
    pager: string
    switchLanguage: string
    hintDesktop: string
    hintMobile: string
  }
  intro: {
    ariaLabel: string
    kicker: string
    lead: string
    body: string
    projectsLink: string
    skills: string[]
    status: { loading: string; active: string; idle: string }
  }
  contact: {
    ariaLabel: string
    kicker: string
    title: string
    tagline: string
    lead: string
    links: { label: string; href: string }[]
  }
  footer: string
  projects: Project[]
}

export const META: Record<Locale, { title: string; description: string }> = {
  ru: {
    title: 'Bjork133 — криптография на Rust, Python и C++',
    description:
      'Портфолио Bjork133: прикладная криптография, инструменты шифрования encui и RAFT CRYPT, ядро libcore.',
  },
  en: {
    title: 'Bjork133 — cryptography in Rust, Python and C++',
    description:
      'Bjork133 portfolio: applied cryptography, the encui and RAFT CRYPT encryption tools, the libcore core.',
  },
}

export const CAPTIONS: Record<OrbMode, string> = {
  intro: '$ whoami --focus cryptography',
  raft: '$ raft encrypt --kdf pbkdf2 --mac hmac-sha256',
  encui: '$ encui --cipher conway-aes --gens 32',
  libcore: '$ cmake --build libcore && ./libsorter',
  contact: '$ cat ~/contacts.txt',
}

const LINKS = {
  raft: [{ label: 'github.com/Bjork133/raft', href: 'https://github.com/Bjork133/raft' }],
  encui: [
    { label: 'github.com/Bjork133/encui', href: 'https://github.com/Bjork133/encui' },
    { label: 'github.com/Bjork133/encui-py', href: 'https://github.com/Bjork133/encui-py' },
  ],
  libcore: [{ label: 'github.com/Bjork133/libcore', href: 'https://github.com/Bjork133/libcore' }],
}

const CONTACT_LINKS = [
  { label: 'bjorkyotun133@gmail.com', href: 'mailto:bjorkyotun133@gmail.com' },
  { label: 'github.com/Bjork133', href: 'https://github.com/Bjork133' },
]

export const DICTIONARY: Record<Locale, Dictionary> = {
  ru: {
    nav: {
      label: 'Разделы',
      intro: 'о себе',
      contact: 'контакты',
      pager: 'Страницы',
      switchLanguage: 'Язык сайта',
      hintDesktop: 'колесо · ↑↓ · 1–5',
      hintMobile: 'свайп · точки',
    },
    intro: {
      ariaLabel: 'О Bjork133',
      kicker: '// криптография · rust · python · c/c++',
      lead: 'Разработчик, который занимается прикладной криптографией: проектирует схемы шифрования, собирает защищённые файловые контейнеры и делает вокруг них удобные терминальные, консольные и оконные инструменты.',
      body: 'Основной язык — Rust, эталонные реализации — на Python, системный код — на C/C++. Форматы версионируются, а результат одной реализации обязан расшифровываться другой.',
      projectsLink: 'проекты',
      skills: ['Rust', 'Python', 'C / C++', 'AES-256-CTR', 'HMAC-SHA256', 'PBKDF2', 'ChaCha20', 'Tauri'],
      status: { loading: 'проверяю github…', active: 'работаю над', idle: 'занят' },
    },
    contact: {
      ariaLabel: 'Контакты',
      kicker: '// связь',
      title: 'contact',
      tagline: 'Почта и GitHub',
      lead: 'Открыт к проектам, ревью и обсуждению криптографии. Пишите — отвечаю, когда не в коммите.',
      links: CONTACT_LINKS,
    },
    footer: '© Bjork133 · сначала шифруй, потом подписывай',
    projects: [
      {
        id: 'raft',
        name: 'raft',
        stack: 'Rust · Tauri 2',
        tagline: 'RAFT CRYPT — система защиты файлов',
        description:
          'Кроссплатформенный шифровальщик файлов: общая библиотека raft-core, консольная утилита raft и оконное приложение raft-gui для Linux и Windows. Версия на Rust читает контейнеры v1–v3 эталона на Python и пишет актуальный v3 без изменения формата.',
        features: [
          'AES-256-CTR и HMAC-SHA256: сначала шифрование, затем имитовставка',
          'Ключи выводятся из пароля через PBKDF2, 200 000 итераций',
          'Двойное дно, стеганографические обложки, разбиение на части, срок жизни, шредер',
          'Имитовставка проверяется до записи результата на диск',
          'Перекрёстные тесты Python и Rust в обе стороны',
        ],
        snippet: { cmd: 'raft encrypt report.pdf', out: 'ok · report.pdf.raft · v3' },
        links: LINKS.raft,
      },
      {
        id: 'encui',
        name: 'encui',
        stack: 'Rust · Python · Textual',
        tagline: 'Терминальный интерфейс для шифрования',
        description:
          'Интерактивная терминальная оболочка для работы с шифрами. Оригинал написан на Rust; порт encui-py на Python и Textual объединяет оболочку и криптоядро в одно автономное приложение с побайтовой совместимостью с версией на Rust.',
        features: [
          'Conway-AES: XOR, N обратимых поколений клеточного автомата, затем AES-256-CTR',
          'AES-256-GCM и ChaCha20-Poly1305 с проверкой целостности',
          'Шифр Вернама, Виженера и Цезаря для учебных сценариев',
          'Файлы .bin / .hex / .txt на Windows, Linux и macOS',
        ],
        snippet: { cmd: 'encui --cipher conway-aes --gens 32', out: 'Conway-AES · AES-256-CTR · 32 gens' },
        links: LINKS.encui,
      },
      {
        id: 'libcore',
        name: 'libcore',
        stack: 'C · C++ · CMake',
        tagline: 'Ядро LibSorter',
        description:
          'Ядро программы для управления физической библиотекой — первая часть проекта LibSorter. Системная основа, на которую будут опираться следующие компоненты.',
        features: [
          'Написано на C и C++, сборка через CMake',
          'Первый модуль более крупного проекта LibSorter',
          'Открытый код под лицензией GPL-3.0',
        ],
        snippet: { cmd: 'cmake --build build && ./libsorter', out: 'libsorter · libcore · GPL-3.0' },
        links: LINKS.libcore,
      },
    ],
  },
  en: {
    nav: {
      label: 'Sections',
      intro: 'about',
      contact: 'contact',
      pager: 'Pages',
      switchLanguage: 'Site language',
      hintDesktop: 'wheel · ↑↓ · 1–5',
      hintMobile: 'swipe · dots',
    },
    intro: {
      ariaLabel: 'About Bjork133',
      kicker: '// cryptography · rust · python · c/c++',
      lead: 'A developer working in applied cryptography: designing encryption schemes, building secure file containers and wrapping them in practical TUI, CLI and GUI tools.',
      body: 'Rust is the main language, reference implementations live in Python, system code in C/C++. Formats are versioned, and output from one implementation must decrypt in the other.',
      projectsLink: 'projects',
      skills: ['Rust', 'Python', 'C / C++', 'AES-256-CTR', 'HMAC-SHA256', 'PBKDF2', 'ChaCha20', 'Tauri'],
      status: { loading: 'checking github…', active: 'working on', idle: 'busy' },
    },
    contact: {
      ariaLabel: 'Contacts',
      kicker: '// contact',
      title: 'contact',
      tagline: 'Email and GitHub',
      lead: 'Open to projects, reviews and cryptography discussions. Write — I reply when I am not committing.',
      links: CONTACT_LINKS,
    },
    footer: '© Bjork133 · encrypt-then-MAC',
    projects: [
      {
        id: 'raft',
        name: 'raft',
        stack: 'Rust · Tauri 2',
        tagline: 'RAFT CRYPT — file protection system',
        description:
          'A cross-platform file encryptor: the shared raft-core library, the raft CLI and the raft-gui desktop app for Linux and Windows. The Rust version reads v1–v3 containers from the Python reference and writes the current v3 without changing the format.',
        features: [
          'AES-256-CTR + HMAC-SHA256 in an encrypt-then-MAC scheme',
          'Password-derived keys via PBKDF2, 200,000 iterations',
          'Hidden volumes, stego covers, file splitting, TTL, shredder',
          'HMAC is verified before anything is written to disk',
          'Cross-language Python ↔ Rust tests in both directions',
        ],
        snippet: { cmd: 'raft encrypt report.pdf', out: 'ok · report.pdf.raft · v3' },
        links: LINKS.raft,
      },
      {
        id: 'encui',
        name: 'encui',
        stack: 'Rust · Python · Textual',
        tagline: 'TUI for encryption and decryption',
        description:
          'An interactive terminal shell for working with ciphers. The original is written in Rust; the encui-py port on Python and Textual merges the shell and crypto core into one standalone app, byte-compatible with the Rust version.',
        features: [
          'Conway-AES: XOR, N reversible cellular-automaton generations, then AES-256-CTR',
          'AES-256-GCM and ChaCha20-Poly1305 with integrity checks',
          'Vernam/OTP, Vigenère and Caesar for teaching scenarios',
          '.bin / .hex / .txt files on Windows, Linux and macOS',
        ],
        snippet: { cmd: 'encui --cipher conway-aes --gens 32', out: 'Conway-AES · AES-256-CTR · 32 gens' },
        links: LINKS.encui,
      },
      {
        id: 'libcore',
        name: 'libcore',
        stack: 'C · C++ · CMake',
        tagline: 'LibSorter core',
        description:
          'The core of a program for managing a physical library — the first part of the LibSorter project. The system foundation the next components will build on.',
        features: [
          'Written in C and C++, built with CMake',
          'First module of the larger LibSorter project',
          'Open source under GPL-3.0',
        ],
        snippet: { cmd: 'cmake --build build && ./libsorter', out: 'libsorter · libcore · GPL-3.0' },
        links: LINKS.libcore,
      },
    ],
  },
}

export const PROJECT_IDS = DICTIONARY.ru.projects.map((p) => p.id)
