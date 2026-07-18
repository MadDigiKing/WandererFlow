'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, ArrowRight } from 'lucide-react';

interface DestinationPlace {
  name: string;
  country: string;
  desc: string;
  highlight: string;
}

interface CategoryData {
  id: string;
  title: string;
  icon: string;
  places: DestinationPlace[];
}

export default function CategoriesPage() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState('beaches');

  const categories: CategoryData[] = [
    {
      id: 'beaches',
      title: 'Beaches & Surf',
      icon: '🏖️',
      places: [
        { name: 'Bali', country: 'Indonesia', desc: 'Warm beach clubs, coastal temple paths, surf runs.', highlight: 'Canggu sunset waves' },
        { name: 'Ibiza', country: 'Spain', desc: 'Sunkissed sandy coves, boat parties, clear water reefs.', highlight: 'Es Vedrà outlook' },
        { name: 'Phuket', country: 'Thailand', desc: 'Island hopping, tropical beaches, night markets.', highlight: 'Phi Phi island tours' }
      ]
    },
    {
      id: 'mountains',
      title: 'Mountains & Hiking',
      icon: '🏔️',
      places: [
        { name: 'Reykjavik', country: 'Iceland', desc: 'Volcano hiking trails, massive glaciers, hot springs.', highlight: 'Golden Circle treks' },
        { name: 'Zermatt', country: 'Switzerland', desc: 'Alpine ski runs, Matterhorn viewpoints, cozy chalets.', highlight: 'Gornergrat train views' },
        { name: 'Queenstown', country: 'New Zealand', desc: 'High adrenaline adventure trails, bungee, lake walks.', highlight: 'Milford Sound crawls' }
      ]
    },
    {
      id: 'culture',
      title: 'History & Culture',
      icon: '🏛️',
      places: [
        { name: 'Kyoto', country: 'Japan', desc: 'Traditional wooden houses, historic shrines, matcha tea fields.', highlight: 'Fushimi Inari gates' },
        { name: 'Rome', country: 'Italy', desc: 'Colosseum ruins, historic alleys, stone plazas, pasta hunts.', highlight: 'Trevi Fountain walks' },
        { name: 'Cairo', country: 'Egypt', desc: 'Desert pyramid structures, historic museums, bazaar runs.', highlight: 'Giza pyramid complex' }
      ]
    },
    {
      id: 'nightlife',
      title: 'Nightlife & Party',
      icon: '🌃',
      places: [
        { name: 'Berlin', country: 'Germany', desc: 'Underground electronic music raves, grit street art yards.', highlight: 'Kreuzberg pub meetups' },
        { name: 'Tokyo', country: 'Japan', desc: 'Neon alleyways, sub-level karaoke bars, themed cafes.', highlight: 'Shinjuku golden gai' },
        { name: 'Amsterdam', country: 'Netherlands', desc: 'Historic canals, live music squares, coffee shops.', highlight: 'Leidseplein club nights' }
      ]
    }
  ];

  const currentCategory = categories.find((cat) => cat.id === activeCategory) || categories[0];

  const handleSelectPlace = (placeName: string) => {
    router.push(`/budget?dest=${encodeURIComponent(placeName)}`);
  };

  return (
    <main className="max-w-4xl mx-auto py-16 px-4 md:px-8 text-zinc-900 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-block bg-zinc-50 border border-brand-gold/40 px-3.5 py-1 rounded-full text-xxs font-bold uppercase tracking-wider text-brand-gold-dark shadow-sm">
          ✦ FILTER: SECTOR CATEGORIES
        </div>
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-black">
          Places Category-Wise
        </h2>
        <p className="text-xs text-zinc-500 max-w-sm mx-auto uppercase tracking-wide leading-relaxed">
          Select a realm category filter below to browse travel destinations and configure budget planners.
        </p>
      </div>

      {/* Tabs styled as class selectors */}
      <div className="flex flex-wrap justify-center gap-2 pt-2">
        {categories.map((cat) => {
          const isActive = cat.id === activeCategory;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all active:translate-y-0.5 border ${
                isActive
                  ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
                  : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.title}</span>
            </button>
          );
        })}
      </div>

      {/* Category Display List */}
      <div className="bg-white border border-zinc-200 p-6 rounded-2xl shadow-premium space-y-6 hover:border-brand-gold/20 transition-colors">
        <div className="flex items-center gap-3.5 pb-4 border-b border-zinc-100">
          <span className="text-2xl">{currentCategory.icon}</span>
          <div>
            <h3 className="text-base font-bold uppercase text-black">{currentCategory.title}</h3>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">ACTIVE LOBBY DISPLAY</span>
          </div>
        </div>

        {/* Places List styled as quest node options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {currentCategory.places.map((place) => (
            <div
              key={place.name}
              className="bg-zinc-50/50 border border-zinc-200 p-4 rounded-xl flex flex-col justify-between hover:border-brand-gold/30 hover:bg-white transition-all"
            >
              <div>
                <h4 className="text-xs font-bold uppercase flex items-center gap-1 text-black">
                  <MapPin className="h-4 w-4 text-brand-gold" /> {place.name}
                </h4>
                <span className="text-[10px] text-zinc-400 font-bold block mt-0.5">{place.country}</span>
                <p className="text-[11px] text-zinc-500 mt-3 leading-relaxed">
                  {place.desc}
                </p>
                <div className="mt-4 bg-white border border-zinc-100 p-2.5 rounded-lg text-[9px] font-semibold text-zinc-700">
                  🌟 Target: <strong>{place.highlight}</strong>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-zinc-100">
                <button
                  onClick={() => handleSelectPlace(place.name)}
                  className="w-full py-2.5 border border-zinc-200 rounded-lg text-[10px] font-bold uppercase bg-white text-zinc-900 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-colors flex items-center justify-center gap-1"
                >
                  Select & Plan <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </main>
  );
}
