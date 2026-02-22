
"use client"

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare, Mic, User, Home, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Chat', href: '/chat', icon: MessageSquare },
  { label: 'Voice', href: '/voice', icon: Mic },
  { label: 'Profile', href: '/profile', icon: User },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-t border-border px-6 py-3 md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <div className="max-w-screen-xl mx-auto flex items-center justify-between">
        <Link href="/" className="hidden md:flex items-center gap-2 font-headline font-bold text-xl text-primary">
          <Sparkles className="w-6 h-6" />
          <span>Kai</span>
        </Link>
        <div className="flex w-full justify-around md:w-auto md:gap-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 transition-colors hover:text-primary",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className="w-6 h-6" />
                <span className="text-[10px] md:text-sm font-medium">{item.label}</span>
                {isActive && (
                  <div className="w-1 h-1 rounded-full bg-primary mt-0.5 hidden md:block" />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
