'use client';

import React, { useState } from 'react';
import { Users, MapPin, Calendar, Sparkles, X, Heart, Trophy } from 'lucide-react';

export interface StrangerGroup {
  id: string;
  name: string;
  destination: string;
  start_date: string;
  end_date: string;
  members_count: number;
  max_members: number;
  vibe_requirements: string[];
  description: string;
  matchScore: number; // calculated overlay match% based on profile
  creatorAvatar: string;
}

interface StrangerMatchProps {
  onJoinSquad?: (group: StrangerGroup) => void;
}

export default function StrangerMatch({ onJoinSquad }: StrangerMatchProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [joinedGroup, setJoinedGroup] = useState<StrangerGroup | null>(null);

  const groups: StrangerGroup[] = [
    {
      id: 'g-1',
      name: 'Tokyo Cyber Drifters',
      destination: 'Tokyo, Japan',
      start_date: 'Oct 12, 2026',
      end_date: 'Oct 19, 2026',
      members_count: 3,
      max_members: 6,
      vibe_requirements: ['Night Owl', 'Goblin Mode', 'Chaotic Good'],
      description: 'Hunting for hidden arcades, underground rave rooms, and eating convenience store food at 3 AM. Low sleep, high action.',
      matchScore: 98,
      creatorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60'
    },
    {
      id: 'g-2',
      name: 'Ibiza Beat Raiders',
      destination: 'Ibiza, Spain',
      start_date: 'Aug 04, 2026',
      end_date: 'Aug 10, 2026',
      members_count: 4,
      max_members: 8,
      vibe_requirements: ['Main Character', 'Festival Goer', 'Chaotic Neutral'],
      description: 'Villa pool parties, boat vibes, and beach sunsets. If you are not ready to dance for 72 hours straight, do not enter.',
      matchScore: 84,
      creatorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60'
    },
    {
      id: 'g-3',
      name: 'Iceland Camper Hermits',
      destination: 'Reykjavik, Iceland',
      start_date: 'Sep 15, 2026',
      end_date: 'Sep 22, 2026',
      members_count: 2,
      max_members: 5,
      vibe_requirements: ['Cozy/Soft Era', 'Chill Explorer', 'Nature Lover'],
      description: 'Chasing the Northern Lights, cooking soup in a camper van, and relaxing in remote hot springs. Extreme cozy vibes.',
      matchScore: 76,
      creatorAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=60'
    }
  ];

  const activeGroup = groups[currentIndex];

  const handleAction = (type: 'pass' | 'join') => {
    if (type === 'join' && activeGroup) {
      setJoinedGroup(activeGroup);
      if (onJoinSquad) onJoinSquad(activeGroup);
    }
    


    if (currentIndex < groups.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Loop back or end
      setCurrentIndex(groups.length);
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setJoinedGroup(null);
  };

  return (
    <div className="w-full max-w-md mx-auto relative">
      {/* Background Neon Halo */}
      <div className="absolute -left-10 top-20 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="absolute -right-10 bottom-10 h-48 w-48 rounded-full bg-pink-500/10 blur-3xl" />

      {/* Main card panel */}
      {currentIndex < groups.length ? (
        <div className="relative overflow-hidden rounded-3xl border border-purple-500/30 bg-black/40 p-6 text-white backdrop-blur-xl shadow-[0_0_30px_-5px_rgba(168,85,247,0.3)] min-h-[440px] flex flex-col justify-between">
          
          {/* Card Top / Matching index */}
          <div className="flex items-center justify-between">
            <span className="text-xxs font-black text-purple-400 uppercase tracking-widest">
              Lobby Match Finder ({currentIndex + 1}/{groups.length})
            </span>
            <div className="flex items-center gap-1 bg-green-500/10 border border-green-500/30 rounded-full px-2.5 py-0.5 text-xs text-green-400 font-extrabold shadow-[0_0_10px_rgba(34,197,94,0.2)]">
              <Sparkles className="h-3 w-3 animate-spin" /> {activeGroup.matchScore}% Chemistry Vibe Match
            </div>
          </div>

          {/* Group details */}
          <div className="my-5 flex-1">
            <h3 className="text-2xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent uppercase tracking-tight">
              {activeGroup.name}
            </h3>

            {/* Tags grid */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {activeGroup.vibe_requirements.map((tag) => (
                <span
                  key={tag}
                  className="text-[9px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded-full"
                >
                  ⚡ {tag}
                </span>
              ))}
            </div>

            {/* Travel details badges */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Realm</span>
                <span className="text-xs font-bold text-white flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3.5 w-3.5 text-purple-400" /> {activeGroup.destination}
                </span>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block">Timeline</span>
                <span className="text-xs font-bold text-white flex items-center gap-1 mt-0.5">
                  <Calendar className="h-3.5 w-3.5 text-pink-400" /> {activeGroup.start_date.split(',')[0]}
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-300 mt-4 leading-relaxed bg-black/20 p-3 rounded-xl border border-white/5">
              &ldquo;{activeGroup.description}&rdquo;
            </p>

            {/* Party Size Level Bar */}
            <div className="mt-4 bg-white/5 border border-white/10 rounded-xl p-3">
              <div className="flex justify-between items-center text-xs text-gray-400 font-bold mb-1">
                <span>Party Members:</span>
                <span className="text-purple-300 flex items-center gap-1">
                  <Users className="h-3 w-3" /> {activeGroup.members_count} / {activeGroup.max_members} Slots Filled
                </span>
              </div>
              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                <div
                  style={{ width: `${(activeGroup.members_count / activeGroup.max_members) * 100}%` }}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full"
                />
              </div>
            </div>
          </div>

          {/* Action buttons (Tinder style swipe) */}
          <div className="flex gap-4 items-center justify-center pt-2">
            <button
              onClick={() => handleAction('pass')}
              aria-label="Pass squad match"
              className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/40 text-red-400 hover:text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.2)] hover:scale-105 transition-all"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
            
            <button
              onClick={() => handleAction('join')}
              className="flex-1 flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 text-sm font-black tracking-widest uppercase border border-purple-400/40 shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:brightness-110 active:scale-95 transition-all text-white"
            >
              <Heart className="h-4.5 w-4.5 fill-white" /> Join Squad
            </button>
          </div>
        </div>
      ) : (
        /* End of Stack state / Results summary */
        <div className="relative overflow-hidden rounded-3xl border border-green-500/30 bg-black/40 p-6 text-white backdrop-blur-xl shadow-[0_0_30px_-5px_rgba(34,197,94,0.3)] text-center min-h-[400px] flex flex-col justify-center items-center">
          <div className="h-16 w-16 rounded-full bg-green-500/10 border border-green-500/40 flex items-center justify-center text-green-400 mb-4 shadow-[0_0_20px_rgba(34,197,94,0.3)]">
            <Trophy className="h-8 w-8" />
          </div>
          
          <h3 className="text-xl font-black bg-gradient-to-r from-green-400 to-indigo-400 bg-clip-text text-transparent uppercase tracking-wider">
            Matchmaking Complete
          </h3>
          <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest">
            You&apos;ve run through the current active squad lobby!
          </p>

          {joinedGroup && (
            <div className="mt-6 bg-white/5 border border-white/10 rounded-2xl p-4 w-full max-w-[280px]">
              <span className="text-[10px] text-green-400 font-extrabold uppercase tracking-widest block mb-1">✓ Match Secured</span>
              <span className="text-sm font-bold block">{joinedGroup.name}</span>
              <span className="text-xs text-gray-400 block mt-0.5">{joinedGroup.destination}</span>
            </div>
          )}

          <div className="mt-8 flex gap-3 w-full max-w-[280px]">
            <button
              onClick={handleReset}
              className="flex-1 py-3 text-xs font-bold uppercase tracking-wider rounded-xl border border-white/10 hover:bg-white/5 transition-all text-white"
            >
              Scan Lobby Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
