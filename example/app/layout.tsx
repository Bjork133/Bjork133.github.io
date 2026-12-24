import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Sans, JetBrains_Mono } from 'next/font/google'
import { META } from '@/components/portfolio/data'
import './globals.css'

const plexSans = IBM_Plex_Sans({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains',
})

export const metadata: Metadata = {
  ...META.ru,
  metadataBase: new URL('https://bjork133.github.io'),
  openGraph: {
    type: 'website',
    url: 'https://bjork133.github.io/',
    siteName: 'Bjork133',
    locale: 'ru_RU',
    title: META.ru.title,
    description: META.ru.description,
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Bjork133' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: META.ru.title,
    description: META.ru.description,
    images: ['/og.jpg'],
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0d1013',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru" className={`bg-background ${plexSans.variable} ${jetbrains.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  )
}
