import Link from 'next/link';
import { ArrowUp } from 'lucide-react';
import { Wordmark } from '@/components/pixel-icons';

export function Footer() {
  return (
    <footer className="wrap site-footer">
      <Link className="brand" href="/" aria-label="MAÇ – Mert Ali Çelik home">
        <Wordmark />
      </Link>
      <p>© {new Date().getFullYear()} Mert Ali Çelik</p>
      <a className="text-link" href="#">
        Back to top <ArrowUp size={16} />
      </a>
    </footer>
  );
}
