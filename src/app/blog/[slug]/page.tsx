import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { blogPosts } from '@/data/blog-posts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, Clock, ArrowRight, Home } from 'lucide-react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { BlogReadingProgress } from '@/components/blog-reading-progress';
import { CodeBlock } from '@/components/code-block';
import Image from 'next/image';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) return { title: 'Post Not Found' };

  return {
    title: `${post.title} | Mert Ali Çelik`,
    description: post.description,
    alternates: {
      canonical: `https://mertaliclk.com.tr/blog/${slug}/`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      authors: ['Mert Ali Çelik'],
      images: ['/og-image.jpg'],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: ['/og-image.jpg'],
    },
  };
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) notFound();

  // Extract headings for Table of Contents
  const headings = post.content
    .filter((s) => s.type === 'heading')
    .map((s) => ({ text: s.content, id: slugify(s.content) }));

  const sortedPosts = [...blogPosts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const currentIndex = sortedPosts.findIndex((p) => p.slug === slug);
  const prevPost = currentIndex < sortedPosts.length - 1 ? sortedPosts[currentIndex + 1] : null;
  const nextPost = currentIndex > 0 ? sortedPosts[currentIndex - 1] : null;

  return (
    <>
      {/* Article JSON-LD */}
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: post.title,
            description: post.description,
            datePublished: post.date,
            author: {
              '@type': 'Person',
              name: 'Mert Ali Çelik',
              url: 'https://mertaliclk.com.tr',
            },
            publisher: {
              '@type': 'Person',
              name: 'Mert Ali Çelik',
            },
            mainEntityOfPage: `https://mertaliclk.com.tr/blog/${slug}/`,
          }),
        }}
      />
      <BlogReadingProgress />
      <Header />
      <main className="min-h-screen bg-background">
        <article className="container mx-auto px-4 py-16 md:py-24 max-w-3xl">
        <div className="mb-8 flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/">
              <Home className="mr-2 h-4 w-4" /> Home
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/blog">
              <ArrowLeft className="mr-2 h-4 w-4" /> All Posts
            </Link>
          </Button>
        </div>

        {/* Header */}
        <header className="mb-12 space-y-4" style={{ animation: 'page-enter 0.5s ease-out 0.1s both' }}>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString('en-US', {
                  timeZone: 'UTC',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </time>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime}
            </span>
          </div>
          <h1 className="font-headline text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl leading-tight">
            {post.title}
          </h1>
          <p className="text-lg text-muted-foreground">{post.description}</p>
          <div className="flex flex-wrap gap-2 pt-2">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="secondary">{tag}</Badge>
            ))}
          </div>
        </header>

        {/* Table of Contents */}
        {headings.length > 2 && (
          <nav className="mb-10 p-5 rounded-lg border bg-card" aria-label="Table of Contents">
            <h2 className="font-headline text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Contents</h2>
            <ol className="space-y-1.5">
              {headings.map((h, i) => (
                <li key={i}>
                  <a href={`#${h.id}`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {h.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Content */}
        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-6">
          {post.content.map((section, index) => {
            switch (section.type) {
              case 'heading':
                return (
                  <h2
                    key={index}
                    id={slugify(section.content)}
                    className="font-headline text-2xl font-bold mt-10 mb-4 text-foreground scroll-mt-4"
                  >
                    {section.content}
                  </h2>
                );
              case 'paragraph':
                return (
                  <p key={index} className="text-muted-foreground leading-relaxed text-base md:text-lg">
                    {section.content}
                  </p>
                );
              case 'code':
                return (
                  <CodeBlock key={index} code={section.content} language={section.language} />
                );
              case 'list':
                return (
                  <div key={index} className="space-y-2">
                    {section.content && (
                      <p className="text-muted-foreground leading-relaxed text-base md:text-lg">
                        {section.content}
                      </p>
                    )}
                    <ul className="space-y-2 pl-6">
                      {section.items?.map((item, i) => (
                        <li
                          key={i}
                          className="text-muted-foreground leading-relaxed text-base md:text-lg list-disc"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              case 'image':
                return (
                  <figure key={index} className="my-6">
                    <Image
                      src={section.content}
                      alt={section.alt || ''}
                      width={800}
                      height={450}
                      className="rounded-lg border w-full h-auto"
                    />
                    {section.alt && (
                      <figcaption className="text-sm text-muted-foreground mt-2 text-center">{section.alt}</figcaption>
                    )}
                  </figure>
                );
              case 'quote':
                return (
                  <blockquote key={index} className="border-l-4 border-primary/60 pl-6 py-2 my-6 italic text-muted-foreground text-lg leading-relaxed">
                    {section.content}
                  </blockquote>
                );
              case 'callout':
                return (
                  <div key={index} className={`my-6 rounded-lg border p-4 text-sm leading-relaxed ${
                    section.calloutType === 'warning'
                      ? 'bg-destructive/10 border-destructive/30 text-destructive dark:text-destructive-foreground'
                      : section.calloutType === 'tip'
                        ? 'bg-primary/10 border-primary/30 text-foreground'
                        : 'bg-muted border-border text-muted-foreground'
                  }`}>
                    <span className="font-bold uppercase text-xs tracking-wider block mb-1">
                      {section.calloutType === 'warning' ? 'Warning' : section.calloutType === 'tip' ? 'Tip' : 'Note'}
                    </span>
                    {section.content}
                  </div>
                );
              default:
                return null;
            }
          })}
        </div>

        {/* Footer nav */}
        <div className="mt-16 pt-8 border-t">
          <div className="flex justify-between items-start gap-4">
            {prevPost ? (
              <Link href={`/blog/${prevPost.slug}`} className="group flex-1 min-w-0">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Previous</span>
                <p className="font-headline font-bold group-hover:text-primary transition-colors truncate">{prevPost.title}</p>
              </Link>
            ) : <div className="flex-1" />}
            {nextPost ? (
              <Link href={`/blog/${nextPost.slug}`} className="group flex-1 min-w-0 text-right">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Next</span>
                <p className="font-headline font-bold group-hover:text-primary transition-colors truncate">{nextPost.title}</p>
              </Link>
            ) : <div className="flex-1" />}
          </div>
          <div className="flex justify-center gap-3 mt-6">
            <Button asChild variant="outline">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" /> Home
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/blog">
                <ArrowLeft className="mr-2 h-4 w-4" /> All Posts
              </Link>
            </Button>
          </div>
        </div>
      </article>
    </main>
    <Footer />
    </>
  );
}
