import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Camera, Github } from 'lucide-react';
import { Cover } from '@/components/cover';
import { DrowsinessTest } from '@/components/drowsiness-test';
import { Page } from '@/components/page';
import { PageLink } from '@/components/page-link';
import { projects } from '@/data/projects';

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: 'Project Not Found' };

  const title = `${project.title} | Mert Ali Çelik`;
  const images = [`/og/${slug}.jpg`];
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}/` },
    openGraph: { title, description: project.summary, type: 'article', images },
    twitter: { card: 'summary_large_image', title, description: project.summary, images },
  };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  if (!project) notFound();

  const story = [
    ['The problem', project.problem],
    ['Approach', project.approach],
    ['Challenges', project.challenges],
    ['Results', project.results],
  ] as const;
  const previous = projects.at(index - 1)!;
  const next = projects[(index + 1) % projects.length];

  return (
    <Page className="project-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': project.showGithubLink ? 'SoftwareSourceCode' : 'CreativeWork',
            name: project.title,
            description: project.description,
            url: `https://mertaliclk.com.tr/projects/${slug}/`,
            image: `https://mertaliclk.com.tr/og/${slug}.jpg`,
            keywords: project.technologies.join(', '),
            author: { '@type': 'Person', name: 'Mert Ali Çelik', url: 'https://mertaliclk.com.tr' },
            ...(project.showGithubLink && { codeRepository: project.githubUrl }),
          }),
        }}
      />
      <Cover slug={slug} first />
      <div className="wrap project-grid">
        <header className="project-title">
          <h1>{project.title}</h1>
          <p>{project.longDescription || project.description}</p>
          <div className="project-actions">
            {project.showGithubLink && project.githubUrl && (
              <a className="action primary-action" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                <Github size={19} />
                View on GitHub
              </a>
            )}
            {slug === 'drowsiness-detection' && (
              <a className="action" href="#try">
                <Camera size={19} />
                Try it here
              </a>
            )}
          </div>
        </header>
        <aside className="project-facts">
          <h2>Category</h2>
          <p>{project.category}</p>
          <h2>Built with</h2>
          <ul className="tags">
            {project.technologies.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <PageLink href="/projects/" className="text-link">
            <ArrowLeft size={18} /> All projects
          </PageLink>
        </aside>
        {slug === 'drowsiness-detection' && <DrowsinessTest />}
        <div className="story-body project-story">
          <figure className="project-shot">
            <Image src={project.image} alt={`Screenshot of ${project.title}`} />
          </figure>
          {story.map(
            ([heading, text]) =>
              text && (
                <section key={heading}>
                  <h2>{heading}</h2>
                  {typeof text === 'string' ? (
                    <p>{text}</p>
                  ) : (
                    <ul>
                      {text.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ),
          )}
        </div>
      </div>
      <nav className="wrap turn-page" aria-label="More projects">
        <PageLink href={`/projects/${previous.slug}/`}>
          <Cover slug={previous.slug} />
          <span>
            <ArrowLeft size={18} aria-hidden="true" /> {previous.title}
          </span>
        </PageLink>
        <PageLink href={`/projects/${next.slug}/`}>
          <Cover slug={next.slug} />
          <span>
            {next.title} <ArrowRight size={18} aria-hidden="true" />
          </span>
        </PageLink>
      </nav>
    </Page>
  );
}
