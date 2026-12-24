import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PixelIcon } from '@/components/pixel-icons';
import { StagedGrid } from '@/components/staged-grid';
import { projects } from '@/data/projects';

const selected = [
  {
    slug: 'drowsiness-detection',
    title: 'Drowsiness Detection',
    summary: 'A webcam app that tracks eye movements and alerts drivers when their eyes start to close.',
  },
  {
    slug: 'tune-mosaic',
    title: 'Tune-Mosaic',
    summary:
      'A listening dashboard that brings your favorite tracks from different streaming services together.',
  },
  {
    slug: 'honeypot',
    title: 'Travel Honeypot',
    summary:
      'A travel site built to study suspicious login attempts and bot activity in a controlled environment.',
  },
];

export function ProjectsSection() {
  return (
    <section className="wrap block-section" id="projects" aria-labelledby="selected-title">
      <div className="section-heading">
        <h2 id="selected-title">
          <PixelIcon name="folder" />
          Selected projects
        </h2>
        <Link className="text-link" href="/projects/">
          All projects <ArrowRight size={18} />
        </Link>
      </div>
      <StagedGrid>
        {selected.map(({ slug, title, summary }) => {
          const project = projects.find((item) => item.slug === slug)!;
          return (
            <Link key={slug} className="project-tile" prefetch={false} href={'/projects/' + slug + '/'}>
              <div className="project-art" aria-hidden="true">
                <canvas data-stage={slug} />
              </div>
              <div className="project-text">
                <h3>
                  {title}
                  <ArrowUpRight size={23} />
                </h3>
                <p>{summary}</p>
                <ul className="tags">
                  {project.technologies.slice(0, 3).map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>
            </Link>
          );
        })}
      </StagedGrid>
    </section>
  );
}
