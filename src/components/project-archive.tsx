'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import { projects, projectCategories } from '@/data/projects';

export function ProjectArchive() {
  const [category, setCategory] = useState(projectCategories[0]);
  const [query, setQuery] = useState('');
  const matches = projects.filter(
    (project) =>
      (category === projectCategories[0] || category === project.category) &&
      [project.title, project.description, project.category, ...project.technologies]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <div className="filters">
        <label>
          <Search size={19} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search projects"
            placeholder="Search projects or technologies"
          />
        </label>
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {projectCategories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      <p className="my-6 text-muted-foreground" role="status">
        {matches.length} of {projects.length} projects
      </p>
      {matches.length === 0 && (
        <button
          className="action"
          onClick={() => {
            setCategory(projectCategories[0]);
            setQuery('');
          }}
        >
          Clear filters
        </button>
      )}
      {matches.map((project) => (
        <Link
          key={project.slug}
          prefetch={false}
          className="archive-row"
          href={'/projects/' + project.slug + '/'}
        >
          <h2>{project.title}</h2>
          <p>{project.technologies.slice(0, 3).join(' · ')}</p>
          <ArrowUpRight />
        </Link>
      ))}
    </>
  );
}
