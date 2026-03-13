import { projects } from '@/data/projects';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Github } from 'lucide-react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import type { Metadata } from 'next';

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: 'Project Not Found' };

  return {
    title: `${project.title} | Mert Ali Çelik`,
    description: project.description,
    alternates: {
      canonical: `https://mertaliclk.com.tr/projects/${slug}/`,
    },
    openGraph: {
      title: `${project.title} | Mert Ali Çelik`,
      description: project.description,
      type: 'article',
      images: ['/og-image.png'],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} | Mert Ali Çelik`,
      description: project.description,
      images: ['/og-image.png'],
    },
  };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const hasDetails = project.longDescription || project.problem || project.approach;

  const currentIndex = projects.findIndex((p) => p.slug === slug);
  const prevProject = currentIndex > 0 ? projects[currentIndex - 1] : null;
  const nextProject = currentIndex < projects.length - 1 ? projects[currentIndex + 1] : null;

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-16 md:py-24 max-w-4xl">
        {/* Hero Image */}
        <div className="rounded-xl overflow-hidden border mb-8" style={{ animation: 'page-enter 0.5s ease-out' }}>
          <Image
            src={project.image}
            alt={project.title}
            width={1200}
            height={600}
            className="w-full h-auto object-cover"
            priority
          />
        </div>

        {/* Title & Category */}
        <div className="mb-8" style={{ animation: 'page-enter 0.5s ease-out 0.1s both' }}>
          <Badge variant="secondary" className="mb-4">{project.category}</Badge>
          <h1 className="font-headline text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
            {project.title}
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            {project.longDescription || project.description}
          </p>
        </div>

        {/* Tech Stack */}
        <div className="mb-12" style={{ animation: 'page-enter 0.5s ease-out 0.2s both' }}>
          <h2 className="font-headline text-xl font-bold mb-4">Tech Stack</h2>
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <Badge key={tech} variant="secondary" className="text-sm py-1.5 px-3">
                {tech}
              </Badge>
            ))}
          </div>
        </div>

        {/* Case Study Content */}
        {hasDetails && (
          <div className="space-y-10" style={{ animation: 'page-enter 0.5s ease-out 0.3s both' }}>
            {project.problem && (
              <section>
                <h2 className="font-headline text-2xl font-bold mb-3 text-primary">The Problem</h2>
                <p className="text-muted-foreground text-lg leading-relaxed">{project.problem}</p>
              </section>
            )}

            {project.approach && (
              <section>
                <h2 className="font-headline text-2xl font-bold mb-3 text-primary">Approach</h2>
                <p className="text-muted-foreground text-lg leading-relaxed">{project.approach}</p>
              </section>
            )}

            {project.challenges && project.challenges.length > 0 && (
              <section>
                <h2 className="font-headline text-2xl font-bold mb-3 text-primary">Key Challenges</h2>
                <ul className="space-y-3">
                  {project.challenges.map((challenge, i) => (
                    <li key={i} className="flex items-start gap-3 text-muted-foreground text-lg">
                      <span className="inline-block w-2 h-2 rounded-full bg-primary mt-2.5 shrink-0" />
                      {challenge}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {project.results && (
              <section>
                <h2 className="font-headline text-2xl font-bold mb-3 text-primary">Results</h2>
                <p className="text-muted-foreground text-lg leading-relaxed">{project.results}</p>
              </section>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-4 mt-12 pt-8 border-t">
          {project.showGithubLink && project.githubUrl && (
            <Button asChild size="lg">
              <Link href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                <Github className="mr-2 h-5 w-5" />
                View on GitHub
              </Link>
            </Button>
          )}
          <Button asChild variant="outline" size="lg">
            <Link href="/#projects">
              <ArrowLeft className="mr-2 h-4 w-4" />
              All Projects
            </Link>
          </Button>
        </div>

        {/* Prev / Next */}
        <div className="flex justify-between items-start gap-4 mt-8 pt-8 border-t">
          {prevProject ? (
            <Link href={`/projects/${prevProject.slug}`} className="group flex-1 min-w-0">
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Previous</span>
              <p className="font-headline font-bold group-hover:text-primary transition-colors truncate">{prevProject.title}</p>
            </Link>
          ) : <div className="flex-1" />}
          {nextProject ? (
            <Link href={`/projects/${nextProject.slug}`} className="group flex-1 min-w-0 text-right">
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Next</span>
              <p className="font-headline font-bold group-hover:text-primary transition-colors truncate">{nextProject.title}</p>
            </Link>
          ) : <div className="flex-1" />}
        </div>
      </main>
    </div>
    <Footer />
    </>
  );
}
