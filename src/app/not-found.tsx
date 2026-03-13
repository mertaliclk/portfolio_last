import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4 relative overflow-hidden">
      {/* Decorative gradient blobs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-drift-1" />
      <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-primary/5 rounded-full blur-3xl animate-drift-2" />

      <div className="text-center space-y-6 max-w-md relative z-10">
        <h1
          className="font-headline text-8xl md:text-9xl font-bold text-primary"
          style={{ animation: 'page-enter 0.6s ease-out' }}
        >
          404
        </h1>
        <h2
          className="font-headline text-2xl font-bold tracking-tight"
          style={{ animation: 'page-enter 0.6s ease-out 0.15s both' }}
        >
          Page Not Found
        </h2>
        <p
          className="text-muted-foreground text-lg"
          style={{ animation: 'page-enter 0.6s ease-out 0.3s both' }}
        >
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div
          className="flex gap-4 justify-center pt-4"
          style={{ animation: 'page-enter 0.6s ease-out 0.45s both' }}
        >
          <Button asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Home
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/blog">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Blog
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
