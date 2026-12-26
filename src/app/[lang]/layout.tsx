import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import 'lenis/dist/lenis.css'
import '../globals.css'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SettingsProvider } from '../../context/Settings'
import Constellations from '../../components/Constellations'
import PageRings from '../../components/PageRings'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import WelcomeIntro from '../../components/WelcomeIntro'
import SmoothScroll from '../../components/SmoothScroll'
import { SITE } from '../../data/site'
import { LANGS, isLang } from '../../lib/i18n'
import { SEO_DESCRIPTION, SEO_KEYWORDS, SEO_TITLE, SITE_URL } from '../../lib/seo'

export const dynamicParams = false
const THEME_INIT = "try{var t=localStorage.getItem('theme');var d=t==='dark'?'dark':'light';document.documentElement.dataset.theme=d;var i=document.querySelector('link[rel~=icon]');if(i)i.href=d==='light'?'/favicon-light.svg':'/favicon.svg'}catch(e){};document.documentElement.dataset.view='compact';try{if(sessionStorage.getItem('view')==='full')document.documentElement.dataset.view='full'}catch(e){};document.documentElement.dataset.welcomeMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'reduced':'full';try{var w=sessionStorage.getItem('portfolio-welcome-seen-v2')==='true';document.documentElement.dataset.welcomeSeen=w?'true':'false';if(!w)sessionStorage.setItem('portfolio-welcome-seen-v2','true')}catch(e){document.documentElement.dataset.welcomeSeen='false'}"
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }))

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SEO_TITLE.en, template: `%s — ${SITE.name}` },
  description: SEO_DESCRIPTION.en,
  applicationName: `${SITE.name} — Portfolio`,
  authors: [{ name: SITE.name, url: SITE_URL }],
  creator: SITE.name,
  publisher: SITE.name,
  keywords: SEO_KEYWORDS,
  category: 'technology',
  formatDetection: { email: false, address: false, telephone: false },
  appleWebApp: { capable: true, statusBarStyle: 'default', title: SITE.name },
  // Location hints for regional search (Bandung, West Java).
  other: { 'geo.region': 'ID-JB', 'geo.placename': 'Bandung', 'geo.position': '-6.8915;107.6106', ICBM: '-6.8915, 107.6106' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  // Search-console ownership codes: Google and Yandex read from the environment; Bing is hard-coded per owner request.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.YANDEX_SITE_VERIFICATION ? { yandex: process.env.YANDEX_SITE_VERIFICATION } : {}),
    other: { 'msvalidate.01': '7C361EA1AAED28223F2B6BFD6FA022A0' },
  },
  icons: { icon: '/favicon-light.svg' },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: SEO_TITLE.en,
    description: SEO_DESCRIPTION.en,
    url: SITE_URL,
    locale: 'en_US',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: `${SITE.name} — Portfolio`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SEO_TITLE.en,
    description: SEO_DESCRIPTION.en,
    images: ['/og-image.png'],
  },
}
export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfaf6' },
    { media: '(prefers-color-scheme: dark)', color: '#020618' },
  ],
}

export default async function RootLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  return (
    <html lang={lang} data-theme="light" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
         <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
       </head>
      <body>
          <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand focus:px-5 focus:py-2.5 focus:font-semibold focus:text-ink">{lang === 'id' ? 'Lewati ke konten utama' : 'Skip to main content'}</a>
          <PageRings />
          <WelcomeIntro />
          <SettingsProvider lang={lang}>
            <SmoothScroll>
              <Constellations />
              <div className="relative z-10 flex min-h-screen flex-col">
                <Header />
                <main id="main-content" className="mx-auto w-full max-w-page flex-1 px-5 pb-28 pt-10 sm:px-8 lg:px-20">{children}</main>
                <Footer />
              </div>
            </SmoothScroll>
            <Analytics />
          </SettingsProvider>
          <SpeedInsights />
      </body>
    </html>
  )
}
