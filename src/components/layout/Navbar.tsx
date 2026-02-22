
"use client"

import Link from 'next/link';
import { Sparkles, Settings } from 'lucide-react';

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border px-6 py-3">
      <div className="max-w-screen-xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-2xl text-primary">
          <Sparkles className="w-7 h-7" />
          <span className="tracking-tight">Kai</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/profile" className="p-2 hover:bg-secondary rounded-full transition-colors text-muted-foreground">
            <Settings className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </nav>
  );
}
