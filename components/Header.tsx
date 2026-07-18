'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useUser } from '../lib/userContext';
import { Bell, Menu, X } from 'lucide-react';
import logoImg from '../assets/WanderFlow_Logo.png';

export default function Header() {
  const pathname = usePathname();
  const { user, logout, incomingRequests } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'Who We Are' },
    { href: '/suggestions', label: 'Explore' },
    { href: '/budget', label: 'Budget' },
    { href: '/planning', label: 'Day Planning' },
    { href: '/categories', label: 'Categories' },
  ];

  const pendingCount = incomingRequests.length;

  return (
    <div className="w-full px-4 sticky top-0 z-50">
      <header className="max-w-6xl mx-auto my-3 mt-4 rounded-full border border-zinc-200 bg-white/85 backdrop-blur-lg shadow-premium py-2.5 px-5 flex flex-row items-center justify-between gap-3 transition-all duration-300">

        {/* Left: Brand */}
        <Link href="/" className="flex items-center gap-2.5 select-none hover:opacity-90 transition-opacity flex-shrink-0">
          <div className="h-7 w-7 relative flex-shrink-0 border border-brand-gold/40 rounded-full overflow-hidden shadow-sm">
            <Image src={logoImg} alt="WanderFlow Logo" fill className="object-contain" />
          </div>
          <div className="text-left flex-shrink-0">
            <span className="text-sm font-black uppercase tracking-tight font-gaming text-zinc-950 block leading-none">
              WanderFlow
            </span>
            <span className="text-[8px] text-brand-gold font-bold uppercase tracking-widest block mt-0.5">
              Explorer Network
            </span>
          </div>
        </Link>

        {/* Center: Navigation (hidden on small screens) */}
        <nav className="hidden md:flex items-center gap-0.5 font-bold text-[10px] uppercase flex-nowrap overflow-x-auto scrollbar-none py-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded-full transition-all border flex-shrink-0 ${
                  isActive
                    ? 'bg-zinc-950 text-white border-zinc-950 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 border-transparent'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Auth + Notification + Mobile menu */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {user ? (
            <div className="flex items-center gap-2">
              {/* Notification Bell */}
              <Link
                href="/dashboard?tab=connections"
                aria-label="View notifications"
                className="relative h-8 w-8 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors"
              >
                <Bell className="h-4 w-4 text-zinc-600" />
                {pendingCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-red-500 text-white text-[8px] font-black rounded-full flex items-center justify-center">
                    {pendingCount > 9 ? '9+' : pendingCount}
                  </span>
                )}
              </Link>

              {/* Profile Link */}
              <Link
                href="/dashboard"
                className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider transition-all border flex items-center gap-1.5 ${
                  pathname === '/dashboard'
                    ? 'bg-zinc-950 text-white border-zinc-950 shadow-sm'
                    : 'text-zinc-800 bg-zinc-50 hover:bg-zinc-100 border-zinc-200'
                }`}
              >
                <span className="text-xs">{user.avatarUrl || '🧭'}</span>
                <span className="hidden sm:block">@{user.username}</span>
              </Link>

              {/* Sign Out */}
              <button
                onClick={logout}
                className="hidden sm:block px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider text-rose-600 hover:bg-rose-50 border border-transparent transition-all"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider text-zinc-600 hover:text-zinc-900 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-1.5 bg-zinc-900 border border-zinc-900 text-white hover:bg-zinc-800 rounded-full text-[9px] font-black uppercase tracking-wider shadow-sm transition-all"
              >
                Join Free
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(prev => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="md:hidden h-8 w-8 flex items-center justify-center rounded-full hover:bg-zinc-100 transition-colors"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Nav Dropdown */}
      {mobileOpen && (
        <nav aria-label="Mobile Navigation" className="md:hidden max-w-6xl mx-auto mt-1 rounded-2xl border border-zinc-200 bg-white/95 backdrop-blur-lg shadow-premium p-3 space-y-1">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                pathname === link.href
                  ? 'bg-zinc-950 text-white'
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <button
              onClick={() => { logout(); setMobileOpen(false); }}
              className="w-full px-4 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-all text-left"
            >
              Sign Out
            </button>
          )}
        </nav>
      )}
    </div>
  );
}
