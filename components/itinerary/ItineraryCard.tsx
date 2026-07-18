'use client';

import React, { useState } from 'react';
import { Calendar, MapPin, Sparkles, Compass, CheckCircle2 } from 'lucide-react';

export interface Activity {
  time: string;
  activity: string;
  location: string;
  vibe: string;
  cost: string;
}

export interface DayItinerary {
  day: number;
  theme: string;
  activities: Activity[];
}

export interface Itinerary {
  id: string;
  title: string;
  destination: string;
  duration_days: number;
  vibe: string;
  difficulty: string; // e.g. "Chill", "Chaotic Good", "Hardcore Explorer"
  xpReward: number;   // Game-like XP reward
  days: DayItinerary[];
}

interface ItineraryCardProps {
  itinerary: Itinerary;
  onSave?: (itinerary: Itinerary) => void;
}

export default function ItineraryCard({ itinerary, onSave }: ItineraryCardProps) {
  const [activeDay, setActiveDay] = useState<number>(1);
  const [unlockedDays, setUnlockedDays] = useState<number[]>([1]); // Game-like unlock mechanism
  const [saved, setSaved] = useState(false);

  const handleUnlockDay = (dayNum: number) => {
    if (!unlockedDays.includes(dayNum)) {
      setUnlockedDays([...unlockedDays, dayNum]);
    }
    setActiveDay(dayNum);
  };

  const handleSave = () => {
    setSaved(true);
    if (onSave) onSave(itinerary);
  };

  const currentDayData = itinerary.days.find((d) => d.day === activeDay);

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-pink-500/30 bg-black/40 p-6 text-white backdrop-blur-xl shadow-[0_0_30px_-5px_rgba(236,72,153,0.3)]">
      {/* Background Neon Glows */}
      <div className="absolute -left-20 -top-20 h-40 w-40 rounded-full bg-pink-600/20 blur-3xl" />
      <div className="absolute -right-20 -bottom-20 h-40 w-40 rounded-full bg-purple-600/20 blur-3xl" />

      {/* Header / Quest Title */}
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-pink-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-pink-400 border border-pink-500/30">
            <Sparkles className="h-3 w-3" aria-hidden="true" /> Quest Active
          </span>
          <h3 className="mt-2 text-2xl font-bold tracking-tight bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
            {itinerary.title}
          </h3>
          <p className="flex items-center gap-1 text-sm text-gray-300 mt-1">
            <MapPin className="h-4 w-4 text-pink-400" aria-hidden="true" /> {itinerary.destination} • {itinerary.duration_days} Days
          </p>
        </div>
        
        {/* XP Badge */}
        <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 p-2.5 font-bold shadow-[0_0_15px_rgba(236,72,153,0.5)] border border-pink-400/40">
          <span className="text-xs tracking-widest text-pink-100 uppercase">REWARD</span>
          <span className="text-lg font-extrabold">{itinerary.xpReward} XP</span>
        </div>
      </div>

      {/* Vibe and Difficulty Badges */}
      <div className="relative z-10 flex gap-2 mt-4">
        <span className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-xs text-indigo-300">
          Vibe: <strong className="text-white">{itinerary.vibe}</strong>
        </span>
        <span className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-xs text-purple-300">
          Mode: <strong className="text-white">{itinerary.difficulty}</strong>
        </span>
      </div>

      {/* Level-select/Day tabs (Game Map Grid) */}
      <div className="relative z-10 mt-6">
        <span id="campaign-stage-label" className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">Select Campaign Stage:</span>
        <div role="tablist" aria-labelledby="campaign-stage-label" className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-pink-500/20">
          {itinerary.days.map((d) => {
            const isUnlocked = unlockedDays.includes(d.day);
            const isActive = activeDay === d.day;
            
            return (
              <button
                key={d.day}
                role="tab"
                aria-selected={isActive}
                aria-controls={`day-panel-${d.day}`}
                aria-label={isUnlocked ? `Day ${d.day}` : `Unlock Day ${d.day}`}
                onClick={() => handleUnlockDay(d.day)}
                className={`relative flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl font-bold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-[0_0_15px_rgba(236,72,153,0.4)] border border-pink-400'
                    : isUnlocked
                    ? 'bg-white/10 border border-white/20 text-white hover:bg-white/20'
                    : 'bg-black/40 border border-white/5 text-gray-600 cursor-not-allowed'
                }`}
              >
                {isUnlocked ? (
                  `D${d.day}`
                ) : (
                  <Compass className="h-4 w-4 text-gray-500 animate-pulse" aria-hidden="true" />
                )}
                {!isUnlocked && (
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-pink-600 text-[8px] border border-black font-extrabold text-white">
                    ?
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Campaign Stage/Day Contents */}
      {currentDayData && (
        <div
          id={`day-panel-${activeDay}`}
          role="tabpanel"
          aria-label={`Day ${activeDay} Itinerary details`}
          className="relative z-10 mt-4 rounded-2xl bg-white/5 border border-white/10 p-4 transition-all duration-300"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-pink-400">
              Stage {currentDayData.day}: {currentDayData.theme}
            </span>
            <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full text-indigo-200">
              Unlocked
            </span>
          </div>

          {/* Activities List */}
          <div className="space-y-3">
            {currentDayData.activities.map((act, idx) => (
              <div
                key={idx}
                className="group relative flex gap-3 rounded-xl bg-black/20 p-3 hover:bg-black/35 border border-transparent hover:border-pink-500/20 transition-all"
              >
                <div className="flex flex-col items-center">
                  <span className="text-xs font-bold text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded border border-pink-500/20">
                    {act.time}
                  </span>
                  <span className="h-full w-0.5 bg-gradient-to-b from-pink-500/40 to-transparent mt-2" />
                </div>
                
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-white group-hover:text-pink-300 transition-colors">
                    {act.activity}
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-0.5">
                    <MapPin className="h-3 w-3 text-purple-400" aria-hidden="true" /> {act.location}
                  </p>
                  <div className="flex gap-2 mt-1.5">
                    <span className="text-xs bg-purple-500/10 text-purple-300 border border-purple-500/20 px-1.5 py-0.5 rounded">
                      👾 {act.vibe}
                    </span>
                    <span className="text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                      💎 {act.cost}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="relative z-10 mt-6 flex gap-3">
        <button
          onClick={handleSave}
          disabled={saved}
          className={`flex-1 flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold tracking-wide transition-all ${
            saved
              ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-300'
              : 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 shadow-[0_0_20px_rgba(236,72,153,0.3)] border border-pink-400/40 text-white'
          }`}
        >
          {saved ? (
            <>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Added to Quest Log
            </>
          ) : (
            <>
              <Calendar className="h-4 w-4" aria-hidden="true" /> Save Itinerary (+50 XP)
            </>
          )}
        </button>
      </div>
    </div>
  );
}
