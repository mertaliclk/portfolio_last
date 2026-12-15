import { blogPosts } from '@/data/blog-posts';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Rss } from 'lucide-react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { BlogPostList } from '@/components/blog-post-list';

export const metadata: Metadata = {
  title: 'Blog | Mert Ali Çelik',
  description: 'Notes on building AI systems, web apps and games, with code and interactive examples.',
  alternates: {
    canonical: 'https://mertaliclk.com.tr/blog/',
  },
  openGraph: {
    title: 'Blog | Mert Ali Çelik',
    description: 'Notes on building AI systems, web apps and games, with code and interactive examples.',
    images: ['/og-image.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blog | Mert Ali Çelik',
    description: 'Notes on building AI systems, web apps and games, with code and interactive examples.',
    images: ['/og-image.jpg'],
  },
};

export default function BlogPage() {
  // Keep full articles and their code samples out of the client search bundle.
  const posts = blogPosts
    .map(({ slug, title, description, date, readTime, tags }) => ({
      slug,
      title,
      description,
      date,
      readTime,
      tags,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <Header />
      <main className="wrap block-section archive min-h-screen">
        <Link className="text-link" href="/">
          <ArrowLeft size={18} />
          Back home
        </Link>
        <div className="flex items-center justify-between">
          <h1>Blog</h1>
          <a className="text-link" href="/rss.xml">
            <Rss size={17} />
            RSS
          </a>
        </div>
        <BlogPostList posts={posts} />
      </main>
      <Footer />
    </>
  );
}
