import { Award } from 'lucide-react';
import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold text-foreground group">
      <div className="p-2 bg-primary text-primary-foreground rounded-lg group-hover:bg-primary/90 transition-colors">
        <Award className="h-5 w-5" />
      </div>
      <span className="text-lg font-bold">Achieve Verified</span>
    </Link>
  );
}
