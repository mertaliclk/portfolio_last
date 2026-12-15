import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ProjectArchive } from '@/components/project-archive';

export const metadata = {
  title: 'Projects | Mert Ali Çelik',
  description: 'Browse software, hardware, machine learning and security projects by Mert Ali Çelik.',
  alternates: { canonical: 'https://mertaliclk.com.tr/projects/' },
};

export default function ProjectsPage() {
  return (
    <>
      <Header />
      <main className="wrap block-section archive min-h-screen">
        <Link href="/#projects" className="text-link">
          <ArrowLeft size={18} /> Back home
        </Link>
        <h1>All projects</h1>
        <ProjectArchive />
      </main>
      <Footer />
    </>
  );
}
