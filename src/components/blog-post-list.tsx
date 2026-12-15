'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { BlogPost } from '@/data/blog-posts';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  BookOpen,
  BrainCircuit,
  Database,
  FileSearch,
  MessageSquareText,
  Search,
  ShieldCheck,
  Video,
} from 'lucide-react';

type Summary = Omit<BlogPost, 'content'>;
const illustrations = {
  'testing-retrieval-before-generation': FileSearch,
  'llm-agents-autonomous-systems': Bot,
  'prompt-engineering-beyond-basics': MessageSquareText,
  'rag-pipelines-practical-guide': Database,
  'building-honeypot-security-system': ShieldCheck,
  'ml-gender-classification-from-scratch': BrainCircuit,
  'real-time-video-conferencing-webrtc': Video,
};

const dateFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

function PostCard({ post }: { post: Summary }) {
  const featured = post.slug === 'how-king-jumps';
  const Icon = illustrations[post.slug as keyof typeof illustrations] ?? BookOpen;
  return (
    <Link
      className={featured ? 'blog-card lead-story' : 'blog-card'}
      href={`/blog/${post.slug}/`}
      prefetch={false}
    >
      {featured ? (
        <div className="story-art" />
      ) : (
        <div className="story-icon">
          <Icon aria-hidden="true" />
        </div>
      )}
      <div className="story-copy">
        <p className="story-date">
          <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time> · {post.readTime}
        </p>
        <h2>{post.title}</h2>
        <p>{post.description}</p>
        {featured ? (
          <span className="action primary-action small-action">
            Read the story <ArrowRight size={17} />
          </span>
        ) : (
          <ul className="tags">
            {post.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
      </div>
      {!featured && <ArrowUpRight className="story-arrow" aria-hidden="true" />}
    </Link>
  );
}

export function BlogPostList({ posts }: { posts: Summary[] }) {
  const [tag, setTag] = useState('');
  const [query, setQuery] = useState('');
  const tags = Array.from(new Set(posts.flatMap((post) => post.tags))).sort();
  const matches = posts.filter(
    (post) =>
      (!tag || post.tags.includes(tag)) &&
      [post.title, post.description, ...post.tags]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <div className="filters">
        <label>
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search posts"
            placeholder="Search posts..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select aria-label="Filter by topic" value={tag} onChange={(event) => setTag(event.target.value)}>
          <option value="">All topics</option>
          {tags.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      <div className="my-6 flex items-center justify-between text-muted-foreground">
        <span role="status">
          {matches.length} of {posts.length} posts
        </span>
        {(tag || query) && (
          <button
            className="text-link"
            onClick={() => {
              setTag('');
              setQuery('');
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      {!matches.length && <p>No matches. Try a different search or topic.</p>}
      {matches.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </>
  );
}
