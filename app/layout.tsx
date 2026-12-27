import type { Metadata, Viewport } from 'next'
import { Inter as FontSans } from 'next/font/google'
import './globals.css'
import { cn } from '@/lib/utils'
import localFont from 'next/font/local'
import { Toaster } from '@/components/ui/sonner'
import StartupConsoleLog from '@/components/StartupConsoleLog'
import { ThemeProvider } from 'next-themes'
import { VercelSpeedInsights } from '@/lib/speed-insights'
import { VercelAnalytics } from '@/lib/analytics'
import { PostHogProvider } from './providers'
import ReducedMotionMedia from '@/components/ReducedMotionMedia'
import Snowfall from '@/components/Snowfall'
import { HomeSectionProvider } from '@/components/HomeSectionProvider'

const fontSans = FontSans({
  subsets: ['latin'],
  variable: '--font-sans',
})

const editorialNew = localFont({
  src: [
    {
      path: '../public/fonts/PPEditorialNew-Regular.otf',
      weight: '400',
    },
    {
      path: '../public/fonts/PPEditorialNew-Italic.otf',
      weight: '400',
      style: 'italic',
    },
    {
      path: '../public/fonts/PPEditorialNew-Ultrabold.otf',
      weight: '800',
    },
    {
      path: '../public/fonts/PPEditorialNew-UltraboldItalic.otf',
      weight: '800',
      style: 'italic',
    },
    {
      path: '../public/fonts/PPEditorialNew-Ultralight.otf',
      weight: '200',
    },
    {
      path: '../public/fonts/PPEditorialNew-UltralightItalic.otf',
      weight: '200',
      style: 'italic',
    },
  ],
  variable: '--font-editorial-new',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://tomasmaillo.com'),
  title: 'Tomas Maillo',
  description: 'Software engineer at Stripe, making thoughtful and useful products. Projects, writing and lessons picked up along the way.',
  openGraph: {
    type: 'website',
    siteName: 'Tomas Maillo',
    locale: 'en_GB',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#121212' },
  ],
  colorScheme: 'light dark',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          'min-h-screen font-sans antialiased overflow-x-hidden relative',
          fontSans.variable,
          editorialNew.variable,
        )}>
        <ReducedMotionMedia />
        <Snowfall />
        <PostHogProvider>
          <ThemeProvider defaultTheme="system" enableSystem>
            <HomeSectionProvider>{children}</HomeSectionProvider>
            <VercelSpeedInsights />
            <VercelAnalytics />
            <Toaster />
            <StartupConsoleLog />
          </ThemeProvider>
        </PostHogProvider>
      </body>
    </html>
  )
}
