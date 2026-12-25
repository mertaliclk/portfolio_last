import { blogPosts } from '@/data/blog-posts';
import { projects } from '@/data/projects';

export const dynamic = 'force-static';

/** What the command menu can find. It is loaded when the menu first opens. */
export function GET() {
  return Response.json([
    ...projects.map(({ slug, title, summary, category, technologies }) => ({
      group: 'Projects',
      title,
      href: `/projects/${slug}/`,
      words: [category, ...technologies, summary].join(' '),
    })),
    ...blogPosts.map(({ slug, title, description, tags, content }) => ({
      group: 'Posts',
      title,
      href: `/blog/${slug}/`,
      words: [...tags, description, ...content.filter(({ type }) => type === 'heading').map((part) => part.content)].join(' '),
    })),
  ]);
}
