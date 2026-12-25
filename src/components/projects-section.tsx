import { ViewTransition } from 'react';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PageLink } from '@/components/page-link';
import { PixelIcon } from '@/components/pixel-icons';
import { StagedGrid } from '@/components/staged-grid';
import { projects } from '@/data/projects';

const selected = [
  { slug: 'drowsiness-detection', title: 'Drowsiness Detection' },
  { slug: 'tune-mosaic', title: 'Tune-Mosaic' },
  { slug: 'honeypot', title: 'Travel Honeypot' },
];

export function ProjectsSection() {
  return (
    <section className="wrap block-section" id="projects" aria-labelledby="selected-title">
      <div className="section-heading">
        <h2 id="selected-title">
          <PixelIcon name="folder" />
          Selected projects
        </h2>
        <PageLink className="text-link" href="/projects/">
          All projects <ArrowRight size={18} />
        </PageLink>
      </div>
      <StagedGrid>
        {selected.map(({ slug, title }) => {
          const project = projects.find((item) => item.slug === slug)!;
          return (
            <PageLink key={slug} className="project-tile" href={'/projects/' + slug + '/'}>
              <ViewTransition name={'cover-' + slug} share="travel" default="none">
                <div className="project-art" aria-hidden="true">
                  <Image src={`/covers/${slug}.webp`} alt="" width={1024} height={512} />
                  <canvas data-stage={slug} />
                </div>
              </ViewTransition>
              <div className="project-text">
                <h3>
                  {title}
                  <ArrowUpRight size={23} />
                </h3>
                <p>{project.summary}</p>
                <ul className="tags">
                  {project.technologies.slice(0, 3).map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>
            </PageLink>
          );
        })}
      </StagedGrid>
    </section>
  );
}
