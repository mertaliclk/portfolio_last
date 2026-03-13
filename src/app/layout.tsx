import '@/lib/server-storage-fix';
import type {Metadata} from 'next';
import { Roboto, Lora } from 'next/font/google';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from '@/components/theme-provider';
import Script from 'next/script';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || '';

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-roboto',
  display: 'swap',
});

const lora = Lora({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-lora',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Mert Ali Çelik | AI Developer',
  description: 'AI Developer building intelligent systems at the intersection of machine learning, security, and full-stack development. Explore projects, skills, and experience.',
  metadataBase: new URL('https://mertaliclk.com.tr'),
  manifest: '/site.webmanifest',
  authors: [{ name: 'Mert Ali Çelik', url: 'https://mertaliclk.com.tr' }],
  keywords: ['AI Developer', 'Machine Learning', 'Full Stack Developer', 'Cybersecurity', 'Portfolio', 'Mert Ali Çelik', 'Next.js', 'React'],
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  openGraph: {
    title: 'Mert Ali Çelik | AI Developer',
    description: 'AI Developer building intelligent systems at the intersection of machine learning, security, and full-stack development.',
    url: 'https://mertaliclk.com.tr',
    siteName: 'Mert Ali Çelik Portfolio',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Mert Ali Çelik – AI Developer Portfolio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mert Ali Çelik | AI Developer',
    description: 'AI Developer building intelligent systems at the intersection of machine learning, security, and full-stack development.',
    images: ['/og-image.png'],
  },
  alternates: {
    types: {
      'application/rss+xml': '/rss.xml',
    },
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`!scroll-smooth ${roboto.variable} ${lora.variable}`} suppressHydrationWarning>
      <body className="font-body antialiased bg-background">
          {/* JSON-LD Structured Data */}
          <script
            type="application/ld+json"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'WebSite',
                    name: 'Mert Ali Çelik Portfolio',
                    url: 'https://mertaliclk.com.tr',
                    description: 'AI Developer building intelligent systems at the intersection of machine learning, security, and full-stack development.',
                  },
                  {
                    '@type': 'Person',
                    name: 'Mert Ali Çelik',
                    url: 'https://mertaliclk.com.tr',
                    jobTitle: 'AI Developer',
                    alumniOf: {
                      '@type': 'CollegeOrUniversity',
                      name: 'Sabancı University',
                    },
                    sameAs: [
                      'https://github.com/mertaliclk',
                      'https://www.linkedin.com/in/mertaliclk/',
                      'https://www.instagram.com/mertaliclk/',
                      'https://www.youtube.com/@cantguardmac13',
                    ],
                  },
                ],
              }),
            }}
          />
          {/* Google Analytics */}
          {GA_ID && (
            <>
              <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
              <Script id="gtag-init" strategy="afterInteractive">
                {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
              </Script>
            </>
          )}
          <ThemeProvider>
            {children}
            <Toaster />
          </ThemeProvider>
      </body>
    </html>
  );
}
