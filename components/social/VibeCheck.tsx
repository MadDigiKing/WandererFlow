'use client';

import React, { useState } from 'react';
import { Shield, Sparkles, Wand2, Swords, CheckCircle } from 'lucide-react';

interface CharacterClass {
  name: string;
  icon: React.ReactNode;
  description: string;
  baseStats: { stamina: number; culture: number; chill: number; chaos: number };
}

export default function VibeCheck() {
  const classes: CharacterClass[] = [
    {
      name: 'Cyber Nomad',
      icon: <Swords className="h-5 w-5 text-pink-400" />,
      description: 'Hustles from cafes, hits underground raves, lives for neon aesthetics.',
      baseStats: { stamina: 8, culture: 4, chill: 3, chaos: 7 }
    },
    {
      name: 'Zen Wanderer',
      icon: <Shield className="h-5 w-5 text-teal-400" />,
      description: 'Finds hidden hot springs, drinks matcha, practices digital detox.',
      baseStats: { stamina: 3, culture: 7, chill: 9, chaos: 2 }
    },
    {
      name: 'Gourmet Rogue',
      icon: <Wand2 className="h-5 w-5 text-yellow-400" />,
      description: 'Loves street food, maps out Michelin star venues, wakes up early for pastries.',
      baseStats: { stamina: 6, culture: 8, chill: 5, chaos: 4 }
    }
  ];

  const [selectedClass, setSelectedClass] = useState<CharacterClass>(classes[0]);
  const [age, setAge] = useState(21);
  const [pointsLeft, setPointsLeft] = useState(5);
  const [bonusStats, setBonusStats] = useState({ stamina: 0, culture: 0, chill: 0, chaos: 0 });
  const [selectedVibeTags, setSelectedVibeTags] = useState<string[]>(['Main Character', 'Goblin Mode']);
  const [isSaved, setIsSaved] = useState(false);

  const tagsList = ['Main Character', 'Goblin Mode', 'Chaotic Good', 'Academic Weapon', 'Soft Era', 'Night Owl'];

  const toggleTag = (tag: string) => {
    if (selectedVibeTags.includes(tag)) {
      setSelectedVibeTags(selectedVibeTags.filter((t) => t !== tag));
    } else if (selectedVibeTags.length < 3) {
      setSelectedVibeTags([...selectedVibeTags, tag]);
    }
  };

  const handleAdjustStat = (statName: keyof typeof bonusStats, amt: number) => {
    if (amt > 0 && pointsLeft > 0) {
      setBonusStats({ ...bonusStats, [statName]: bonusStats[statName] + 1 });
      setPointsLeft(pointsLeft - 1);
    } else if (amt < 0 && bonusStats[statName] > 0) {
      setBonusStats({ ...bonusStats, [statName]: bonusStats[statName] - 1 });
      setPointsLeft(pointsLeft + 1);
    }
  };

  const handleSaveCharacter = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const totalStats = {
    stamina: selectedClass.baseStats.stamina + bonusStats.stamina,
    culture: selectedClass.baseStats.culture + bonusStats.culture,
    chill: selectedClass.baseStats.chill + bonusStats.chill,
    chaos: selectedClass.baseStats.chaos + bonusStats.chaos,
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-indigo-500/30 bg-black/40 p-6 text-white backdrop-blur-xl shadow-[0_0_30px_-5px_rgba(99,102,241,0.3)]">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-400 to-transparent" />
        
        {/* Title */}
        <div className="mb-5">
          <h3 className="text-xl font-black bg-gradient-to-r from-indigo-400 to-pink-400 bg-clip-text text-transparent uppercase tracking-wider">
            Character Build Configurator
          </h3>
          <p className="text-xxs text-gray-400 uppercase tracking-widest mt-0.5">
            Optimize your wander attributes & vibe class
          </p>
        </div>

        <div className="space-y-5">
          {/* Class Selector */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-widest text-gray-400 mb-2">
              Select Character Archetype
            </label>
            <div className="space-y-2">
              {classes.map((cls) => {
                const isSelected = selectedClass.name === cls.name;
                return (
                  <button
                    key={cls.name}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedClass(cls);
                      setBonusStats({ stamina: 0, culture: 0, chill: 0, chaos: 0 });
                      setPointsLeft(5);
                    }}
                    className={`w-full flex items-start gap-3 p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.2)]'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="rounded-xl bg-black/40 p-2.5 border border-white/10">
                      {cls.icon}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wide">
                        {cls.name}
                      </h4>
                      <p className="text-xxs text-gray-400 mt-0.5 leading-snug">
                        {cls.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Age Slider */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="lobby-entry-age" className="text-xs font-extrabold uppercase tracking-widest text-gray-400">
                Lobby Entry Age
              </label>
              <span className="text-sm font-black text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded border border-pink-500/20">
                {age} Yrs
              </span>
            </div>
            <input
              type="range"
              id="lobby-entry-age"
              min="18"
              max="35"
              value={age}
              onChange={(e) => setAge(parseInt(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-500"
            />
          </div>

          {/* Vibe Tags selector */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-widest text-gray-400 mb-2">
              Select Vibe Badges (Max 3)
            </label>
            <div className="flex flex-wrap gap-2">
              {tagsList.map((tag) => {
                const isSelected = selectedVibeTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider border transition-all ${
                      isSelected
                        ? 'bg-pink-500 text-white border-pink-400 shadow-[0_0_8px_rgba(236,72,153,0.3)]'
                        : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    ✦ {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stat Attributes Points Allocator */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-black uppercase text-gray-300">Attribute Allocator</span>
              <span className="text-xs font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-md">
                {pointsLeft} Points Remaining
              </span>
            </div>

            <div className="space-y-2">
              {(Object.keys(totalStats) as Array<keyof typeof totalStats>).map((statName) => {
                const bonusVal = bonusStats[statName];
                const totalVal = totalStats[statName];
                
                return (
                  <div key={statName} className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-gray-400 w-24">
                      {statName}
                    </span>
                    
                    <div className="flex-1 px-4">
                      <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${(totalVal / 15) * 100}%` }}
                          className="bg-gradient-to-r from-indigo-500 to-pink-500 h-full rounded-full"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Decrease ${statName}`}
                        onClick={() => handleAdjustStat(statName, -1)}
                        disabled={bonusVal === 0}
                        className="w-6 h-6 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 text-xs disabled:opacity-30 disabled:hover:bg-white/5 font-extrabold"
                      >
                        -
                      </button>
                      <span className="text-xs font-black w-6 text-center">{totalVal}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${statName}`}
                        onClick={() => handleAdjustStat(statName, 1)}
                        disabled={pointsLeft === 0}
                        className="w-6 h-6 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 text-xs disabled:opacity-30 disabled:hover:bg-white/5 font-extrabold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Trigger */}
          <button
            onClick={handleSaveCharacter}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3.5 text-sm font-extrabold uppercase tracking-widest border border-indigo-400/40 shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:brightness-110 transition-all text-white"
          >
            {isSaved ? (
              <>
                <CheckCircle className="h-4.5 w-4.5 text-green-300" /> Stats Synced! (+100 XP)
              </>
            ) : (
              <>
                <Sparkles className="h-4.5 w-4.5" /> Save Character Sheet
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
