'use client';

import React from 'react';
import Link from 'next/link';

export default function FloatingActionButton() {
  return (
    <div className="fixed bottom-6 right-6 z-40">
      <Link
        href="/create"
        className="flex items-center gap-2.5 px-5 py-3 bg-zinc-950 hover:bg-zinc-800 text-white rounded-full text-[10px] font-black uppercase tracking-wider shadow-premium-lg hover:-translate-y-0.5 transition-all duration-300 border border-zinc-900 group"
      >
        <span>Create a New Trip</span>
        <div aria-hidden="true" className="h-5 w-5 rounded-full bg-white text-zinc-950 flex items-center justify-center font-bold text-sm group-hover:scale-105 transition-transform">
          +
        </div>
      </Link>
    </div>
  );
}
