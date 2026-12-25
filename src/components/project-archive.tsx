'use client';

import { startTransition, useState, ViewTransition } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { Cover } from '@/components/cover';
import { PageLink } from '@/components/page-link';
import { projectCategories, type Project } from '@/data/projects';
import { search } from '@/lib/search';

type Card = Pick<Project, 'slug' | 'title' | 'summary' | 'category' | 'technologies'>;

export function ProjectArchive({ projects }: { projects: Card[] }) {
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const matches = search(
    projects
      .filter((project) => !category || project.category === category)
      .map((project) => ({
        ...project,
        words: [project.category, ...project.technologies, project.summary].join(' '),
      })),
    query,
  );
  // The remaining cards glide to their new places.
  const pick = (name: string) => startTransition(() => setCategory(name));

  return (
    <>
      <div className="filters">
        <label>
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search projects"
            placeholder="Search projects or technologies"
          />
        </label>
        <div className="chips" role="group" aria-label="Filter by category">
          {['', ...projectCategories].map((name) => (
            <button key={name} type="button" aria-pressed={category === name} onClick={() => pick(name)}>
              {name || 'Everything'}
              <span>{name ? projects.filter((project) => project.category === name).length : projects.length}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">
        {matches.length} of {projects.length} projects
      </p>
      {!matches.length && (
        <div className="no-match">
          <p>No project matches “{query.trim()}”.</p>
          <button
            className="action small-action"
            type="button"
            onClick={() => {
              setQuery('');
              pick('');
            }}
          >
            Show all projects
          </button>
        </div>
      )}
      <ul className="cover-grid">
        {matches.map(({ slug, title, summary, technologies }, index) => (
          <ViewTransition key={slug}>
            <li>
              <PageLink className="project-tile" href={`/projects/${slug}/`}>
                <Cover slug={slug} first={index < 3} />
                <div className="project-text">
                  <h2>
                    {title}
                    <ArrowUpRight size={21} aria-hidden="true" />
                  </h2>
                  <p>{summary}</p>
                  <ul className="tags">
                    {technologies.slice(0, 3).map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                  </ul>
                </div>
              </PageLink>
            </li>
          </ViewTransition>
        ))}
      </ul>
    </>
  );
}
