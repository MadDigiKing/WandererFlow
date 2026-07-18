'use client';

import React from 'react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <main className="max-w-4xl mx-auto py-16 px-4 md:px-8 text-zinc-900 space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Title */}
      <div className="text-center space-y-3">
        <div className="inline-block bg-zinc-50 border border-brand-gold/40 px-3.5 py-1 rounded-full text-xxs font-bold uppercase tracking-wider text-brand-gold-dark shadow-sm">
          ✦ CODEX FILE: MISSION STATS
        </div>
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-black">
          Who We Are
        </h2>
      </div>

      {/* Main explanation cards */}
      <div className="bg-white border border-zinc-200 p-6 md:p-8 rounded-2xl shadow-premium space-y-4 hover:border-brand-gold transition-colors">
        <h3 className="text-base md:text-lg font-bold text-black uppercase tracking-wide">
          ✦ System Log: Mismatch Overrides
        </h3>
        <p className="text-xs md:text-sm text-zinc-500 leading-relaxed">
          WanderFlow was built because solo traveling can feel isolating, and traditional planning portals map geographical coordinates without matching character chemistry. We solve this mismatch by placing personality, vibes, and budgets first.
        </p>
        <p className="text-xs md:text-sm text-zinc-500 leading-relaxed">
          Through dynamic AI coordination, we match solo explorers, buddy pairs, and stranger squads based on their budget tiers and activity paces, helping people discover custom places and plan coordinate raids seamlessly.
        </p>
      </div>

      {/* Values Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-zinc-200 p-6 rounded-2xl shadow-premium space-y-2 hover:border-brand-gold transition-colors">
          <h4 className="text-sm font-bold text-black uppercase tracking-wider text-brand-gold-dark">
            ✦ Core Directive: Transparency
          </h4>
          <p className="text-xs text-zinc-400 leading-relaxed">
            No hidden service fees or corporate packages. We design honest cost estimates for items, lodging, and activities based on real community feedback.
          </p>
        </div>
        
        <div className="bg-white border border-zinc-200 p-6 rounded-2xl shadow-premium space-y-2 hover:border-brand-gold transition-colors">
          <h4 className="text-sm font-bold text-black uppercase tracking-wider text-brand-gold-dark">
            ✦ Core Directive: Vibe Chemistry
          </h4>
          <p className="text-xs text-zinc-400 leading-relaxed">
            By sorting travel squads into personality archetypes (like Cyber Nomad or Zen Wanderer), we ensure you travel with strangers who match your vibe.
          </p>
        </div>
      </div>

      {/* CTA Box */}
      <div className="bg-white border border-zinc-200 p-8 rounded-2xl shadow-premium text-center space-y-4 max-w-xl mx-auto hover:border-brand-gold transition-colors">
        <h4 className="text-sm font-bold text-black uppercase tracking-wider">Ready to deploy?</h4>
        <p className="text-xs text-zinc-500 leading-relaxed">
          Try the budget planner and configure your campaign loadout!
        </p>
        <Link href="/budget" className="px-5 py-3 premium-btn-black text-xs uppercase tracking-wider inline-block">
          Build Budget Loadout
        </Link>
      </div>

    </main>
  );
}
