'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Star, Search, Filter, ArrowRight, Globe, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useUser } from '../../lib/userContext';

interface TouristPlace {
  id: string;
  name: string;
  country: string;
  region: string;
  continent: string;
  category: string;
  description: string;
  highlights: string[];
  best_season: string;
  avg_rating: number;
  image_url?: string;
  tags: string[];
}

const CATEGORIES = ['All', 'Beach', 'Cultural', 'Heritage', 'Nature', 'Adventure', 'Urban Exploration', 'Romantic', 'Spiritual', 'Hill Station', 'Food & Culture', 'Wildlife'];

export default function SuggestionsPage() {
  const router = useRouter();
  const { user } = useUser();
  const [places, setPlaces] = useState<TouristPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [filterMode, setFilterMode] = useState<'all' | 'domestic'>('all');

  useEffect(() => {
    const fetchPlaces = async () => {
      setLoading(true);
      let query = supabase
        .from('tourist_places')
        .select('*')
        .order('avg_rating', { ascending: false });

      if (filterMode === 'domestic' && user?.country) {
        query = query.eq('country', user.country);
      }

      if (category !== 'All') {
        query = query.ilike('category', `%${category}%`);
      }

      if (search.trim()) {
        query = query.or(`name.ilike.%${search}%,country.ilike.%${search}%,category.ilike.%${search}%,description.ilike.%${search}%`);
      }

      const { data } = await query.limit(60);
      if (data) {
        setPlaces(data as TouristPlace[]);
      }
      setLoading(false);
    };

    fetchPlaces();
  }, [filterMode, category, search, user?.country]);

  // Auto-set to domestic if user chose domestic travel
  useEffect(() => {
    if (user?.preferredTravel === 'domestic') {
      setFilterMode('domestic');
    }
  }, [user?.preferredTravel]);

  return (
    <main className="max-w-6xl mx-auto py-12 px-4 md:px-8 text-zinc-900 space-y-8">

      {/* Header */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-brand-gold uppercase tracking-widest mb-1">
              ✦ Curated Worldwide Destinations
            </p>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-black">
              Travel Suggestions
            </h1>
            {user && (
              <p className="text-sm text-zinc-500 mt-1">
                Showing {filterMode === 'domestic' ? `places in ${user.country}` : 'worldwide destinations'} for {user.firstName || user.username}
              </p>
            )}
          </div>

          {/* Filter Toggle */}
          {user && user.country && (
            <div className="flex items-center bg-zinc-100 rounded-xl p-1 gap-1">
              <button
                onClick={() => setFilterMode('all')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filterMode === 'all' ? 'bg-white shadow text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
              >
                🌍 International
              </button>
              <button
                onClick={() => setFilterMode('domestic')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filterMode === 'domestic' ? 'bg-white shadow text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
              >
                📍 {user.country}
              </button>
            </div>
          )}
        </div>

        {/* Search + Category Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              id="suggestions-search-input"
              aria-label="Search destinations, countries, experiences"
              placeholder="Search destinations, countries, experiences..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-200 bg-white text-sm font-medium placeholder-zinc-400 outline-none focus:border-brand-gold transition-all"
            />
          </div>

          {/* Category select */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <select
              id="suggestions-category-select"
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="pl-9 pr-8 py-3 rounded-xl border border-zinc-200 bg-white text-xs font-bold outline-none focus:border-brand-gold transition-all appearance-none cursor-pointer"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Loader2 className="h-8 w-8 text-brand-gold animate-spin" />
          <p className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Loading destinations...</p>
        </div>
      ) : places.length === 0 ? (
        <div className="text-center py-20 space-y-3">
          <Globe className="h-12 w-12 text-zinc-300 mx-auto" />
          <h3 className="font-bold text-zinc-600">No destinations found</h3>
          <p className="text-sm text-zinc-400">Try adjusting your search or filters</p>
          {filterMode === 'domestic' && (
            <button
              onClick={() => setFilterMode('all')}
              className="mt-2 px-4 py-2 bg-zinc-900 text-white text-xs font-bold rounded-lg"
            >
              Show all worldwide destinations
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
            {places.length} destination{places.length !== 1 ? 's' : ''} found
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {places.map((place) => (
              <div
                key={place.id}
                className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden hover:border-brand-gold/40 hover:shadow-md transition-all duration-300 flex flex-col"
              >
                {/* Card Header */}
                <div className="bg-gradient-to-br from-zinc-950 to-zinc-800 p-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-brand-gold/10 rounded-full blur-2xl" />
                  <div className="flex items-start justify-between relative z-10">
                    <div>
                      <span className="text-[9px] font-black text-brand-gold uppercase tracking-widest block mb-1">
                        {place.category}
                      </span>
                      <h3 className="text-lg font-black text-white leading-tight">{place.name}</h3>
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3 text-zinc-400" />
                        <span className="text-[10px] font-bold text-zinc-400">
                          {place.region ? `${place.region}, ` : ''}{place.country}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-1 bg-brand-gold/20 border border-brand-gold/30 px-2 py-1 rounded-lg">
                        <Star className="h-3 w-3 text-brand-gold fill-brand-gold" />
                        <span className="text-[11px] font-black text-brand-gold">{place.avg_rating.toFixed(1)}</span>
                      </div>
                      {place.best_season && (
                        <span className="text-[8px] font-bold text-zinc-500 text-right">
                          Best: {place.best_season}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex flex-col flex-1 space-y-3">
                  <p className="text-xs text-zinc-600 leading-relaxed line-clamp-3">
                    {place.description}
                  </p>

                  {/* Highlights */}
                  {place.highlights && place.highlights.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Must-do highlights</span>
                      <ul className="space-y-1">
                        {place.highlights.slice(0, 3).map((highlight, idx) => (
                          <li key={idx} className="text-[10px] font-semibold text-zinc-600 flex items-start gap-1.5">
                            <span className="text-brand-gold font-black mt-0.5">✦</span>
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Tags */}
                  {place.tags && place.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-auto pt-2">
                      {place.tags.slice(0, 4).map(tag => (
                        <span key={tag} className="px-2 py-0.5 bg-zinc-100 text-zinc-600 text-[9px] font-bold uppercase tracking-wider rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* CTA */}
                  <button
                    onClick={() => router.push(`/create?destination=${encodeURIComponent(place.name)}&country=${encodeURIComponent(place.country)}`)}
                    className="mt-auto w-full py-2.5 bg-zinc-950 text-white text-xs font-bold rounded-xl hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2"
                  >
                    Plan a Trip Here <ArrowRight className="h-3.5 w-3.5 text-brand-gold" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
