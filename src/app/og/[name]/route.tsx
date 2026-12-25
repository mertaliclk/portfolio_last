/* eslint-disable @next/next/no-img-element -- drawn into a picture at build time, never sent as markup */
import { readFileSync } from 'node:fs';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { blogPosts } from '@/data/blog-posts';
import { projects } from '@/data/projects';

export const dynamic = 'force-static';
export const dynamicParams = false;

type Card = { title: string; text: string; art: string; wide?: boolean };

const cards: Record<string, Card> = {
  home: {
    title: 'Mert Ali Çelik.',
    text: 'I build AI tools for global trade and turn my ideas into web apps, models, and games.',
    art: 'art/day.webp',
  },
  projects: { title: 'All projects', text: `${projects.length} projects in AI, security, web, games and hardware.`, art: 'art/day.webp' },
  blog: { title: 'Blog', text: 'Notes on building AI systems, web apps and games.', art: 'art/night.webp' },
};
for (const { slug, title, summary } of projects) cards[slug] = { title, text: summary, art: `covers/${slug}.webp`, wide: true };
for (const { slug, title, description } of blogPosts) cards[slug] = { title, text: description, art: 'art/night.webp' };

export function generateStaticParams() {
  return Object.keys(cards).map((name) => ({ name: name + '.jpg' }));
}

const font = (name: string) => readFileSync(`node_modules/@fontsource/${name}.woff`);
const inline = (picture: Buffer) => 'data:image/png;base64,' + picture.toString('base64');

/** The picture that chats and social networks show for a page. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const { title, text, art, wide } = cards[name.replace('.jpg', '')];
  const size = { width: 1200, height: 630 };
  // Satori reads neither WebP nor the variable fonts of the site.
  const [scene, crown] = await Promise.all([
    sharp('public/' + art).resize({ ...size, position: 'right' }).png().toBuffer(),
    sharp('public/icon-192.png').trim().resize(58, null, { kernel: 'nearest' }).png().toBuffer(),
  ]);
  const picture = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'flex-end', padding: '0 0 48px 52px', color: '#172038', fontFamily: 'DM Sans' }}>
        <img src={inline(scene)} alt="" {...size} style={{ position: 'absolute', top: 0, left: 0 }} />
        <div
          style={{
            width: wide ? 780 : 560,
            display: 'flex',
            flexDirection: 'column',
            padding: '30px 36px 28px',
            background: '#fffaf1',
            border: '4px solid #172038',
            borderRadius: 22,
            boxShadow: '10px 10px 0 #172038',
          }}
        >
          <div style={{ fontFamily: 'Bricolage', fontSize: title.length < 18 ? 72 : wide ? 60 : 46, lineHeight: 1.04, letterSpacing: '-0.042em' }}>
            {title}
          </div>
          <div style={{ marginTop: 16, fontSize: 25, lineHeight: 1.4, color: '#48536c', lineClamp: 3 }}>{text}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 24, fontSize: 24 }}>
            <img src={inline(crown)} alt="" width={46} />
            mertaliclk.com.tr
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'DM Sans', data: font('dm-sans/files/dm-sans-latin-500-normal'), weight: 500 },
        { name: 'Bricolage', data: font('bricolage-grotesque/files/bricolage-grotesque-latin-800-normal'), weight: 800 },
      ],
    },
  );
  // Pixel drawings make huge PNG files, and some chats skip a preview over 600 KB.
  const file = await sharp(Buffer.from(await picture.arrayBuffer())).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(file), { headers: { 'Content-Type': 'image/jpeg' } });
}
