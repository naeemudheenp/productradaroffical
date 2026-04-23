import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://productradar.app';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'ProductRadar — Competitor Changelog & Product Update Tracker',
    template: '%s | ProductRadar',
  },
  description:
    'Track competitor product updates and changelogs in one place. Monitor SaaS feature releases from Intercom, Zendesk, Freshdesk and more — automatically aggregated in a live dashboard.',
  keywords: [
    'competitor changelog tracker',
    'product update tracker',
    'SaaS updates tracker',
    'track competitor features',
    'changelog dashboard',
    'product release tracker',
    'track competitor product updates automatically',
    'best tools to monitor SaaS updates',
    'how to track competitor feature releases',
    'SaaS changelog aggregator tool',
    'monitor Intercom updates',
    'monitor Zendesk updates',
    'release notes tracker',
    'product intelligence tool',
  ],
  authors: [{ name: 'Naeemudheen P', url: 'https://naeemudheenp.com/' }],
  creator: 'Naeemudheen P',
  publisher: 'ProductRadar',
  category: 'Technology',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: BASE_URL,
    siteName: 'ProductRadar',
    title: 'ProductRadar — Competitor Changelog & Product Update Tracker',
    description:
      'A platform to track competitor product updates and changelogs in one place. Stay ahead of the competition with a live SaaS changelog aggregator.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ProductRadar — Competitor Changelog Tracker',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@productradarapp',
    creator: '@naeemudheenp',
    title: 'ProductRadar — Track Competitor Product Updates',
    description:
      'Monitor SaaS competitor changelogs and feature releases automatically in one dashboard.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-light-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-dark-32x32.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: dark)' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: '/icon-light-32x32.png',
  },
  manifest: '/site.webmanifest',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: BASE_URL,
  },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'ProductRadar',
  url: BASE_URL,
  description: 'A platform to track competitor product updates and changelogs in one place.',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  author: {
    '@type': 'Person',
    name: 'Naeemudheen P',
    url: 'https://naeemudheenp.com/',
  },
  keywords:
    'competitor changelog tracker, product update tracker, SaaS updates tracker, changelog dashboard, product release tracker',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
