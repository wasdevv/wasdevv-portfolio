import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { LanguageProvider } from '@/components/language-provider'
import { hpThemeScript } from '@/lib/hp-theme'
import { PageTransition } from '@/components/page-transition'

// Three families for the whole site: Geist for reading and headings,
// JetBrains Mono only for labels, dates, tags and code, and Instrument Serif
// italic for the one emphasised phrase per section.
// Self-hosted (app/fonts, OFL): next/font/google fetches from Google during the
// build, and that step has failed on Vercel with Turbopack.
const geist = localFont({
  src: './fonts/geist-variable.woff2',
  variable: '--font-geist-sans',
  weight: '100 900',
  display: 'swap',
})
const jetbrainsMono = localFont({
  src: [
    { path: './fonts/jetbrains-mono-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/jetbrains-mono-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})
const instrumentSerif = localFont({
  src: './fonts/instrument-serif-latin-400-italic.woff2',
  variable: '--font-instrument-serif',
  weight: '400',
  style: 'italic',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Washington Cardoso — Full-Stack Software Engineer',
    template: '%s — Washington Cardoso',
  },
  description: "Full-Stack Software Engineer. I build systems that don't break under pressure.",
  openGraph: {
    title: "Washington Cardoso — Full-Stack Software Engineer",
    description: "Full-Stack Software Engineer. I build systems that don't break under pressure.",
    type: "website",
  },
  // Just a bold serif "W" on a transparent background, rendered to PNG so every
  // browser shows the same glyph: light on dark browser chrome, dark on light.
  icons: {
    icon: [
      { url: '/icon-32-dark.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon-32-light.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#09090b',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${geist.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable} bg-background`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: hpThemeScript }} />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-background"
        >
          Skip to content
        </a>
        <LanguageProvider>{children}</LanguageProvider>
        <PageTransition />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
