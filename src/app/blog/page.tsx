import { Metadata } from 'next';
import Link from 'next/link';
import { Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { BlogPostList } from '@/components/blog-post-list';

export const metadata: Metadata = {
  title: 'Blog | Mert Ali Celik',
  description: 'Technical articles on AI/ML, cybersecurity, full-stack development, and AI engineering.',
  alternates: {
    canonical: 'https://mertaliclk.com.tr/blog/',
  },
  openGraph: {
    title: 'Blog | Mert Ali Celik',
    description: 'Technical articles on AI/ML, cybersecurity, full-stack development, and AI engineering.',
    images: ['/og-image.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blog | Mert Ali Celik',
    description: 'Technical articles on AI/ML, cybersecurity, full-stack development, and AI engineering.',
    images: ['/og-image.png'],
  },
};

export default function BlogPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-16 md:py-24 max-w-4xl">
          <div className="mb-4">
            <Button asChild variant="outline" size="sm">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" /> Back Home
              </Link>
            </Button>
          </div>

          <div className="space-y-4 mb-12">
            <h1 className="font-headline text-4xl font-bold tracking-tight md:text-5xl">Blog</h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Thoughts on engineering, deep dives into projects, and lessons learned building software.
            </p>
          </div>

          <BlogPostList />
        </div>
      </main>
      <Footer />
    </>
  );
}
