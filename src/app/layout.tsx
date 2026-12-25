import '@/lib/server-storage-fix';
import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Sans, Pixelify_Sans } from 'next/font/google';
import './globals.css';
import './responsive.css';
import { AppShell } from '@/components/app-shell';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from '@/components/theme-provider';
import Script from 'next/script';

const bodyFont = DM_Sans({ subsets: ['latin'], variable: '--dm-sans' });
const titleFont = Bricolage_Grotesque({ subsets: ['latin'], variable: '--bricolage' });
// Only labels and games use it, so it can wait.
const pixelFont = Pixelify_Sans({ subsets: ['latin'], variable: '--pixelify', preload: false });

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || '';

export const metadata: Metadata = {
  title: 'Mert Ali Çelik | AI Developer',
  description: 'AI Developer building intelligent systems at the intersection of machine learning, security, and full-stack development. Explore projects, skills, and experience.',
  metadataBase: new URL('https://mertaliclk.com.tr'),
  manifest: '/site.webmanifest',
  // Search Console ownership; keep it, or the property becomes unverified.
  verification: { google: 'NjeB7AA5RiSlqbkT8748uxVDhItbl8h0YmZ02tvPmIA' },
  authors: [{ name: 'Mert Ali Çelik', url: 'https://mertaliclk.com.tr' }],
  keywords: ['AI Developer', 'Machine Learning', 'Full Stack Developer', 'Cybersecurity', 'Portfolio', 'Mert Ali Çelik', 'Next.js', 'React'],
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32 48x48' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png', sizes: '32x32' },
      // Google Search wants square icons in multiples of 48px.
      { url: '/icon-96.png', type: 'image/png', sizes: '96x96' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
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
        url: '/og/home.jpg',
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
    images: ['/og/home.jpg'],
  },
  alternates: {
    canonical: '/',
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
    <html
      lang="en"
      data-opening=""
      data-scroll-behavior="smooth"
      className={[bodyFont, titleFont, pixelFont].map((font) => font.variable).join(' ')}
      suppressHydrationWarning
    >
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
              <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
              <Script id="gtag-init" strategy="afterInteractive">
                {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
              </Script>
            </>
          )}
          <ThemeProvider>
            <a className="skip-link" href="#main-content">
              Skip to content
            </a>
            <Header />
            {children}
            <Footer />
            <AppShell />
            <Toaster />
          </ThemeProvider>
      </body>
    </html>
  );
}
