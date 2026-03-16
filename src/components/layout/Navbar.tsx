"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, LayoutDashboard, User, History, Leaf } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/meals/new', label: 'Scan', icon: Camera },
  { href: '/history', label: 'History', icon: History },
  { href: '/profile', label: 'Profile', icon: User },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-t border-border px-4 py-2 flex justify-around items-center md:top-0 md:bottom-auto md:flex-col md:w-20 md:h-screen md:py-8 md:border-r md:border-t-0">
      <div className="hidden md:flex flex-col items-center mb-12">
        <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
          <Leaf size={24} />
        </div>
      </div>
      
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;
        
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200",
              isActive 
                ? "text-primary bg-primary/5 font-medium" 
                : "text-muted-foreground hover:text-primary hover:bg-primary/5"
            )}
          >
            <Icon size={isActive ? 24 : 22} />
            <span className="text-[10px] mt-1 md:hidden">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}