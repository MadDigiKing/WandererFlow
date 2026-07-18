'use client';

import React, { useState } from 'react';
import { Compass, Sparkles, Dice5 } from 'lucide-react';
import ItineraryCard, { Itinerary } from './ItineraryCard';

interface ItineraryBuilderProps {
  onBuildComplete?: (itinerary: Itinerary) => void;
}

export default function ItineraryBuilder({ onBuildComplete }: ItineraryBuilderProps) {
  const [destination, setDestination] = useState('');
  const [duration, setDuration] = useState(3);
  const [selectedVibe, setSelectedVibe] = useState('Main Character');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Chill');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedItinerary, setGeneratedItinerary] = useState<Itinerary | null>(null);

  const vibes = [
    { name: 'Main Character', icon: '✨' },
    { name: 'Academic Weapon', icon: '📚' },
    { name: 'Goblin Mode', icon: '👺' },
    { name: 'Chaotic Good', icon: '⚡' },
    { name: 'Cozy/Soft Era', icon: '🌸' },
    { name: 'Night Owl', icon: '🌌' },
  ];

  const difficulties = ['Chill', 'Moderate', 'Chaos Mode'];

  const destinations = ['Tokyo, Japan', 'Berlin, Germany', 'Bali, Indonesia', 'Reykjavik, Iceland', 'New York, USA', 'Ibiza, Spain'];

  const handleRandomize = () => {
    const randomDest = destinations[Math.floor(Math.random() * destinations.length)];
    const randomDuration = Math.floor(Math.random() * 4) + 3; // 3-6 days
    const randomVibe = vibes[Math.floor(Math.random() * vibes.length)].name;
    const randomDiff = difficulties[Math.floor(Math.random() * difficulties.length)];

    setDestination(randomDest);
    setDuration(randomDuration);
    setSelectedVibe(randomVibe);
    setSelectedDifficulty(randomDiff);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination) return;

    setIsLoading(true);
    setProgress(10);
    setGeneratedItinerary(null);

    // Simulate loading bars like an RPG loading screen
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 15;
      });
    }, 300);

    try {
      // Trigger AI api call or fallback mock
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination,
          duration,
          vibe: selectedVibe,
          difficulty: selectedDifficulty,
        }),
      });

      const data = await res.json();
      clearInterval(interval);
      setProgress(100);

      setTimeout(() => {
        const resultItinerary: Itinerary = data.itinerary || {
          id: Math.random().toString(),
          title: `AI Quest: Ultimate ${destination} Raid`,
          destination,
          duration_days: duration,
          vibe: selectedVibe,
          difficulty: selectedDifficulty,
          xpReward: duration * 100 + (selectedDifficulty === 'Chaos Mode' ? 250 : 100),
          days: Array.from({ length: duration }, (_, i) => ({
            day: i + 1,
            theme: `Exploring the ${destination} Grid`,
            activities: [
              {
                time: '10:00 AM',
                activity: 'Loot Hunt & Coffee Raid',
                location: 'Cyber Street Cafe',
                vibe: 'Cozy',
                cost: '💰'
              },
              {
                time: '02:00 PM',
                activity: 'Hidden Portal Exploration',
                location: 'Historic Backalleys',
                vibe: selectedVibe,
                cost: '💎💎'
              },
              {
                time: '08:00 PM',
                activity: 'Boss Battle (Dance/Night Rave)',
                location: 'Underground Techno Bunker',
                vibe: 'Chaotic Good',
                cost: '💰💰💰'
              }
            ]
          }))
        };

        setGeneratedItinerary(resultItinerary);
        setIsLoading(false);
        if (onBuildComplete) {
          onBuildComplete(resultItinerary);
        }
      }, 500);

    } catch (err) {
      console.error(err);
      clearInterval(interval);
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {/* Configuration Window */}
      {!generatedItinerary && (
        <form
          onSubmit={handleGenerate}
          className="relative overflow-hidden rounded-3xl border border-indigo-500/30 bg-black/40 p-6 text-white backdrop-blur-xl shadow-[0_0_30px_-5px_rgba(99,102,241,0.3)]"
        >
          {/* Decorative neon pipes */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />

          {/* Heading */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-black bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent uppercase tracking-wider">
                Quest Builder
              </h3>
              <p className="text-xxs text-gray-400 uppercase tracking-widest mt-0.5">
                Configure your AI Stranger Itinerary
              </p>
            </div>
            
            <button
              type="button"
              onClick={handleRandomize}
              className="flex items-center justify-center p-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/25 border border-indigo-500/30 hover:border-indigo-400 text-indigo-300 transition-all hover:scale-105"
              title="Roll Random Build"
            >
              <Dice5 className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Destination Selector */}
            <div>
              <label htmlFor="target-realm-input" className="block text-xs font-extrabold uppercase tracking-widest text-gray-400 mb-1.5">
                Target Realm (Destination)
              </label>
              <div className="relative">
                <Compass className="absolute left-3.5 top-3.5 h-4 w-4 text-indigo-400" />
                <input
                  type="text"
                  id="target-realm-input"
                  required
                  placeholder="e.g. Tokyo, Berlin, Bali..."
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                />
              </div>
            </div>

            {/* Campaign Length */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="quest-duration-slider" className="text-xs font-extrabold uppercase tracking-widest text-gray-400">
                  Quest Duration (Days)
                </label>
                <span className="text-sm font-black text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-lg border border-indigo-500/20">
                  {duration} Days
                </span>
              </div>
              <input
                type="range"
                id="quest-duration-slider"
                min="1"
                max="7"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-1 font-bold">
                <span>1 DAY RAID</span>
                <span>4 DAYS</span>
                <span>7 DAYS MAX</span>
              </div>
            </div>

            {/* Vibe Selection */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-widest text-gray-400 mb-2">
                Your Squad Vibe Check
              </label>
              <div className="grid grid-cols-3 gap-2">
                {vibes.map((v) => {
                  const isSelected = selectedVibe === v.name;
                  return (
                    <button
                      key={v.name}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedVibe(v.name)}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl text-center border transition-all ${
                        isSelected
                          ? 'bg-gradient-to-br from-indigo-500/30 to-purple-500/30 border-indigo-400 text-white shadow-[0_0_10px_rgba(99,102,241,0.2)]'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-400'
                      }`}
                    >
                      <span className="text-xl mb-1">{v.icon}</span>
                      <span className="text-[9px] font-bold tracking-tight uppercase leading-tight">
                        {v.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty Selector */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-widest text-gray-400 mb-2">
                Pacing Level (Difficulty)
              </label>
              <div className="flex gap-2">
                {difficulties.map((diff) => {
                  const isSelected = selectedDifficulty === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedDifficulty(diff)}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                        isSelected
                          ? 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.3)]'
                          : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                      }`}
                    >
                      {diff}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Launch Button */}
            <button
              type="submit"
              disabled={isLoading || !destination}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 py-3.5 text-sm font-extrabold tracking-widest uppercase hover:brightness-110 active:scale-[0.98] transition-all border border-indigo-400/40 shadow-[0_0_20px_rgba(99,102,241,0.4)] disabled:brightness-50"
            >
              <Sparkles className="h-4 w-4 animate-pulse" /> Initialize AI Generator
            </button>
          </div>
        </form>
      )}

      {/* Loading Canvas */}
      {isLoading && (
        <div className="relative overflow-hidden rounded-3xl border border-pink-500/30 bg-black/60 p-8 text-center text-white backdrop-blur-xl min-h-[300px] flex flex-col justify-center items-center">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-pink-500 to-transparent animate-pulse" />
          
          <div className="relative h-16 w-16 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-pink-500/20" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-pink-500 animate-spin" />
            <Compass className="absolute top-4 left-4 h-8 w-8 text-pink-400 animate-pulse" />
          </div>

          <h4 className="text-lg font-black tracking-widest uppercase bg-gradient-to-r from-pink-400 to-indigo-400 bg-clip-text text-transparent">
            Crafting Itinerary...
          </h4>
          <p className="text-xs text-gray-400 mt-1 max-w-[250px] mx-auto uppercase tracking-wide">
            Matching stranger chemistry & mapping route coordinate nodes
          </p>

          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuetext={`${progress}% loaded`}
            className="w-full max-w-[200px] bg-white/10 h-1.5 rounded-full overflow-hidden mt-6 border border-white/5"
          >
            <div
              style={{ width: `${progress}%` }}
              className="bg-gradient-to-r from-pink-500 to-indigo-500 h-full rounded-full transition-all duration-300"
            />
          </div>
          <span className="text-[10px] text-pink-400 mt-2 font-mono font-bold">{progress}% LOADED</span>
        </div>
      )}

      {/* Generated Itinerary Display */}
      {generatedItinerary && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-5 duration-500">
          <div className="flex justify-between items-center px-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Generating Loot Result:</span>
            <button
              onClick={() => setGeneratedItinerary(null)}
              className="text-xs font-extrabold uppercase tracking-widest text-pink-400 hover:text-pink-300 transition-colors"
            >
              ← Re-roll Build
            </button>
          </div>
          <ItineraryCard itinerary={generatedItinerary} />
        </div>
      )}
    </div>
  );
}
