'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTrip, DayPlan, Activity, Trip } from '../../lib/tripContext';
import { MapPin, ArrowLeft, Plus, Trash2, Save, Loader2, Calendar, Check } from 'lucide-react';

const getDefaultPackingList = (destination: string) => {
  const destLower = (destination || '').toLowerCase();
  
  const baseItems = [
    'Passport / ID & Visa copies',
    'Flight tickets & Reservation proofs',
    'Phone charger & Power bank',
    'Toothbrush & Toiletries kit',
    'Prescription medicines & First-aid',
    'Universal travel adapter',
    'Comfortable walking shoes',
    'Cash (Rupees/Local Currency)',
  ];

  if (destLower.includes('somnath') || destLower.includes('temple') || destLower.includes('india')) {
    baseItems.push('Traditional spiritual attire');
    baseItems.push('Light cotton clothing');
    baseItems.push('Sunscreen & Sun hat');
    baseItems.push('Walking slip-on sandals');
  } else if (destLower.includes('swiss') || destLower.includes('alpine') || destLower.includes('mountain') || destLower.includes('snow')) {
    baseItems.push('Warm thermal innerwear');
    baseItems.push('Heavy winter jacket / coat');
    baseItems.push('Gloves, scarf & beanie');
    baseItems.push('Lip balm & moisturizer');
  } else if (destLower.includes('beach') || destLower.includes('bali') || destLower.includes('goa') || destLower.includes('maldives') || destLower.includes('phuket')) {
    baseItems.push('Swimwear & beach towel');
    baseItems.push('Flip-flops & sunglasses');
    baseItems.push('Waterproof phone pouch');
    baseItems.push('Sunscreen SPF 50+');
  }

  return baseItems.map((item, idx) => ({
    id: `pack-${idx}-${Date.now()}`,
    item,
    checked: false,
  }));
};

function PlanningContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tripId = searchParams.get('tripId');
  const { fetchTrip, updateTripDay } = useTrip();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState(1);
  const [saving, setSaving] = useState(false);
  const [savedDay, setSavedDay] = useState<number | null>(null);
  const [localDays, setLocalDays] = useState<DayPlan[]>([]);
  const [packingList, setPackingList] = useState<{ id: string; item: string; checked: boolean }[]>([]);
  const [newPackingItem, setNewPackingItem] = useState('');

  useEffect(() => {
    if (trip) {
      const saved = localStorage.getItem(`wanderflow_packing_${trip.id}`);
      if (saved) {
        try {
          setPackingList(JSON.parse(saved));
        } catch {
          setPackingList(getDefaultPackingList(trip.destination));
        }
      } else {
        const initial = getDefaultPackingList(trip.destination);
        setPackingList(initial);
        localStorage.setItem(`wanderflow_packing_${trip.id}`, JSON.stringify(initial));
      }
    }
  }, [trip]);

  const togglePackingItem = (id: string) => {
    setPackingList(prev => {
      const updated = prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item);
      if (trip) {
        localStorage.setItem(`wanderflow_packing_${trip.id}`, JSON.stringify(updated));
      }
      return updated;
    });
  };

  const handleAddPackingItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPackingItem.trim()) return;
    const newItem = {
      id: `pack-custom-${Date.now()}`,
      item: newPackingItem.trim(),
      checked: false,
    };
    setPackingList(prev => {
      const updated = [...prev, newItem];
      if (trip) {
        localStorage.setItem(`wanderflow_packing_${trip.id}`, JSON.stringify(updated));
      }
      return updated;
    });
    setNewPackingItem('');
  };

  const resetPackingList = () => {
    if (trip) {
      const initial = getDefaultPackingList(trip.destination);
      setPackingList(initial);
      localStorage.setItem(`wanderflow_packing_${trip.id}`, JSON.stringify(initial));
    }
  };

  useEffect(() => {
    if (!tripId) {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      const data = await fetchTrip(tripId);
      if (data) {
        setTrip(data);
        // Initialize days from DB or create defaults
        if (data.days && data.days.length > 0) {
          setLocalDays(data.days);
        } else if (data.startDate && data.endDate) {
          const count = Math.ceil(
            (new Date(data.endDate).getTime() - new Date(data.startDate).getTime()) / 86400000
          ) + 1;
          const defaultDays = Array.from({ length: Math.min(count, 30) }, (_, i) => ({
            day: i + 1,
            theme: `Day ${i + 1}`,
            budget: 100,
            activities: [
              { time: '09:00 AM', activity: 'Explore local attractions', location: data.destination, cost: 'FREE' },
              { time: '01:00 PM', activity: 'Lunch', location: 'Local restaurant', cost: 'MEDIUM' },
            ],
            notes: '',
          }));
          setLocalDays(defaultDays);
        } else {
          setLocalDays([{
            day: 1,
            theme: 'Day 1',
            budget: 100,
            activities: [
              { time: '09:00 AM', activity: 'Arrive and settle in', location: data.destination, cost: 'LOW' },
            ],
            notes: '',
          }]);
        }
      }
      setLoading(false);
    };

    load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripId]);

  const currentDay = localDays.find(d => d.day === activeDay) || localDays[0];

  const handleActivityChange = (actIdx: number, field: keyof Activity, value: string) => {
    setLocalDays(prev => prev.map(d =>
      d.day === activeDay
        ? { ...d, activities: d.activities.map((a, i) => i === actIdx ? { ...a, [field]: value } : a) }
        : d
    ));
  };

  const addActivity = () => {
    setLocalDays(prev => prev.map(d =>
      d.day === activeDay
        ? { ...d, activities: [...d.activities, { time: '12:00 PM', activity: '', location: '', cost: 'FREE' }] }
        : d
    ));
  };

  const removeActivity = (actIdx: number) => {
    setLocalDays(prev => prev.map(d =>
      d.day === activeDay
        ? { ...d, activities: d.activities.filter((_, i) => i !== actIdx) }
        : d
    ));
  };

  const updateDayField = (field: keyof DayPlan, value: string | number) => {
    setLocalDays(prev => prev.map(d =>
      d.day === activeDay ? { ...d, [field]: value } : d
    ));
  };

  const saveCurrentDay = async () => {
    if (!trip?.id || !currentDay) return;
    setSaving(true);
    await updateTripDay(trip.id, currentDay);
    setSaving(false);
    setSavedDay(activeDay);
    setTimeout(() => setSavedDay(null), 2000);
  };

  const addNewDay = () => {
    const nextDay = localDays.length + 1;
    setLocalDays(prev => [...prev, {
      day: nextDay,
      theme: `Day ${nextDay}`,
      budget: 100,
      activities: [
        { time: '09:00 AM', activity: 'Explore', location: trip?.destination || '', cost: 'FREE' },
      ],
      notes: '',
    }]);
    setActiveDay(nextDay);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 text-brand-gold animate-spin" />
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Loading trip...</p>
        </div>
      </div>
    );
  }

  if (!tripId || !trip) {
    return (
      <main className="max-w-xl mx-auto py-20 px-4 text-center space-y-6">
        <div className="bg-white border border-zinc-200 rounded-2xl p-8 space-y-4">
          <MapPin className="h-10 w-10 text-zinc-200 mx-auto" />
          <h3 className="font-black text-zinc-800">No Trip Selected</h3>
          <p className="text-sm text-zinc-400">Select a trip from your dashboard to plan its day-wise itinerary.</p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/dashboard"
              className="px-5 py-2.5 bg-zinc-950 text-white text-xs font-bold rounded-xl hover:bg-zinc-800 transition-colors"
            >
              Go to Dashboard
            </Link>
            <Link
              href="/create"
              className="px-5 py-2.5 border border-zinc-200 text-zinc-700 text-xs font-bold rounded-xl hover:bg-zinc-50 transition-colors"
            >
              Create a Trip
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto py-8 px-4 space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button
            onClick={() => router.push('/dashboard?tab=trips')}
            className="text-[10px] font-bold text-zinc-400 flex items-center gap-1 hover:text-zinc-600 transition-colors mb-2"
          >
            <ArrowLeft className="h-3 w-3" /> Back to My Trips
          </button>
          <h1 className="text-2xl font-black text-zinc-950">{trip.name}</h1>
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <span className="flex items-center gap-1 text-xs text-zinc-500">
              <MapPin className="h-3 w-3" /> {trip.destination}
            </span>
            {trip.startDate && (
              <span className="flex items-center gap-1 text-xs text-zinc-500">
                <Calendar className="h-3 w-3" />
                {new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                {trip.endDate && ` – ${new Date(trip.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
              </span>
            )}
            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
              trip.status === 'active' ? 'bg-emerald-100 text-emerald-600' :
              trip.status === 'planning' ? 'bg-blue-100 text-blue-600' :
              'bg-zinc-100 text-zinc-500'
            }`}>
              {trip.status.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Trip stats */}
        <div className="flex gap-3 flex-shrink-0">
          <div className="text-center bg-white border border-zinc-200 rounded-xl px-3 py-2">
            <p className="font-black text-zinc-950">{localDays.length}</p>
            <p className="text-[9px] text-zinc-400 uppercase">Days</p>
          </div>
          <div className="text-center bg-white border border-zinc-200 rounded-xl px-3 py-2">
            <p className="font-black text-zinc-950">₹{localDays.reduce((s, d) => s + (d.budget || 0), 0)}</p>
            <p className="text-[9px] text-zinc-400 uppercase">Budget</p>
          </div>
          <div className="text-center bg-white border border-zinc-200 rounded-xl px-3 py-2">
            <p className="font-black text-zinc-950">{localDays.reduce((s, d) => s + d.activities.length, 0)}</p>
            <p className="text-[9px] text-zinc-400 uppercase">Activities</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Left: Day Selector */}
        <div className="lg:col-span-1 space-y-3">
          <div className="bg-white border border-zinc-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-black text-zinc-950">Days</h3>
              <button
                onClick={addNewDay}
                className="text-[9px] font-bold text-brand-gold flex items-center gap-0.5 hover:underline"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
            {localDays.map(d => (
              <button
                key={d.day}
                onClick={() => setActiveDay(d.day)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all ${
                  activeDay === d.day
                    ? 'bg-zinc-950 text-white'
                    : 'bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                <div>
                  <p className="text-xs font-bold">Day {d.day}</p>
                  <p className={`text-[9px] ${activeDay === d.day ? 'text-zinc-400' : 'text-zinc-400'}`}>
                    {d.theme || 'Untitled'}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-0.5">
                  <span className={`text-[8px] font-bold ${activeDay === d.day ? 'text-brand-gold' : 'text-zinc-400'}`}>
                    ₹{d.budget}
                  </span>
                  <span className={`text-[8px] ${activeDay === d.day ? 'text-zinc-400' : 'text-zinc-300'}`}>
                    {d.activities.length} acts
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Packing List Card */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <h3 className="text-xs font-black text-zinc-950 flex items-center gap-1">
                🎒 Packing List
              </h3>
              <button
                onClick={resetPackingList}
                className="text-[9px] font-bold text-zinc-400 hover:text-zinc-600 transition-colors"
                title="Reset Packing List"
              >
                Reset
              </button>
            </div>
            
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {packingList.length === 0 ? (
                <p className="text-[10px] text-zinc-400 italic">No packing items. Add one below.</p>
              ) : (
                packingList.map(item => (
                  <label key={item.id} className="flex items-start gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => togglePackingItem(item.id)}
                      className="mt-0.5 h-3.5 w-3.5 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 accent-zinc-950"
                    />
                    <span className={`text-[11px] font-semibold leading-tight ${item.checked ? 'line-through text-zinc-400 font-medium' : 'text-zinc-700'}`}>
                      {item.item}
                    </span>
                  </label>
                ))
              )}
            </div>

            <form onSubmit={handleAddPackingItem} className="flex gap-1.5 pt-2 border-t border-zinc-100">
              <input
                type="text"
                aria-label="Add new packing item"
                placeholder="Add item..."
                value={newPackingItem}
                onChange={e => setNewPackingItem(e.target.value)}
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-[10px] font-semibold outline-none focus:border-brand-gold transition-all"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 bg-zinc-950 text-white text-[10px] font-black rounded-lg hover:bg-zinc-800 transition-colors"
              >
                Add
              </button>
            </form>
          </div>
        </div>

        {/* Right: Day Editor */}
        <div className="lg:col-span-3 space-y-4">
          {currentDay && (
            <>
              {/* Day Header */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-black text-zinc-950 text-sm">Day {activeDay} Details</h2>
                  <button
                    onClick={saveCurrentDay}
                    disabled={saving}
                    className="flex items-center gap-1.5 px-4 py-2 bg-zinc-950 text-white text-[10px] font-black rounded-xl hover:bg-zinc-800 transition-colors disabled:opacity-60"
                  >
                    {saving ? (
                      <><Loader2 className="h-3 w-3 animate-spin" /> Saving...</>
                    ) : savedDay === activeDay ? (
                      <><Check className="h-3 w-3 text-emerald-400" /> Saved!</>
                    ) : (
                      <><Save className="h-3 w-3 text-brand-gold" /> Save Day</>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="day-theme-input" className="text-[10px] font-bold text-zinc-500 uppercase">Day Theme</label>
                    <input
                      type="text"
                      id="day-theme-input"
                      value={currentDay.theme}
                      onChange={e => updateDayField('theme', e.target.value)}
                      placeholder="e.g. Cultural Exploration"
                      className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium outline-none focus:border-brand-gold transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="daily-budget-input" className="text-[10px] font-bold text-zinc-500 uppercase">Daily Budget (₹)</label>
                    <input
                      type="number"
                      id="daily-budget-input"
                      min={0}
                      value={currentDay.budget}
                      onChange={e => updateDayField('budget', Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium outline-none focus:border-brand-gold transition-all"
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-1.5">
                  <label htmlFor="day-notes-textarea" className="text-[10px] font-bold text-zinc-500 uppercase">Day Notes</label>
                  <textarea
                    id="day-notes-textarea"
                    value={currentDay.notes || ''}
                    onChange={e => updateDayField('notes', e.target.value)}
                    placeholder="Notes for this day..."
                    rows={2}
                    className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium outline-none focus:border-brand-gold transition-all resize-none"
                  />
                </div>
              </div>

              {/* Activities */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-zinc-950 text-sm">Activities ({currentDay.activities.length})</h3>
                  <button
                    onClick={addActivity}
                    className="flex items-center gap-1 px-3 py-1.5 text-[10px] font-bold text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 transition-colors"
                  >
                    <Plus className="h-3 w-3 text-brand-gold" /> Add Activity
                  </button>
                </div>

                {currentDay.activities.length === 0 ? (
                  <div className="text-center py-8 text-zinc-400">
                    <p className="text-sm font-semibold">No activities yet</p>
                    <button onClick={addActivity} className="text-xs font-bold text-brand-gold hover:underline mt-1">
                      Add your first activity →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {currentDay.activities.map((act, idx) => (
                      <div key={idx} className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <div className="space-y-1">
                            <label htmlFor={`act-time-${idx}`} className="text-[9px] font-bold text-zinc-400 uppercase">Time</label>
                            <input
                              type="text"
                              id={`act-time-${idx}`}
                              value={act.time}
                              onChange={e => handleActivityChange(idx, 'time', e.target.value)}
                              placeholder="9:00 AM"
                              className="w-full px-2.5 py-2 rounded-lg border border-zinc-200 text-[10px] font-medium outline-none focus:border-brand-gold transition-all"
                            />
                          </div>
                          <div className="space-y-1 md:col-span-2">
                            <label htmlFor={`act-activity-${idx}`} className="text-[9px] font-bold text-zinc-400 uppercase">Activity</label>
                            <input
                              type="text"
                              id={`act-activity-${idx}`}
                              value={act.activity}
                              onChange={e => handleActivityChange(idx, 'activity', e.target.value)}
                              placeholder="Visit the temple..."
                              className="w-full px-2.5 py-2 rounded-lg border border-zinc-200 text-[10px] font-medium outline-none focus:border-brand-gold transition-all"
                            />
                          </div>
                          <div className="space-y-1">
                            <label htmlFor={`act-cost-${idx}`} className="text-[9px] font-bold text-zinc-400 uppercase">Cost</label>
                            <select
                              id={`act-cost-${idx}`}
                              value={act.cost}
                              onChange={e => handleActivityChange(idx, 'cost', e.target.value)}
                              className="w-full px-2.5 py-2 rounded-lg border border-zinc-200 text-[10px] font-medium outline-none focus:border-brand-gold transition-all appearance-none bg-white"
                            >
                              {['FREE', 'LOW', 'MEDIUM', 'HIGH'].map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                        </div>
                        <div className="mt-2 space-y-1">
                          <label htmlFor={`act-loc-${idx}`} className="text-[9px] font-bold text-zinc-400 uppercase">Location</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              id={`act-loc-${idx}`}
                              value={act.location}
                              onChange={e => handleActivityChange(idx, 'location', e.target.value)}
                              placeholder="Where exactly?"
                              className="flex-1 px-2.5 py-2 rounded-lg border border-zinc-200 text-[10px] font-medium outline-none focus:border-brand-gold transition-all"
                            />
                            <button
                              onClick={() => removeActivity(idx)}
                              aria-label={`Remove activity ${idx + 1}`}
                              className="h-8 w-8 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Save Button */}
              <button
                onClick={saveCurrentDay}
                disabled={saving}
                className="w-full py-3.5 bg-zinc-950 text-white font-bold text-sm rounded-2xl flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors disabled:opacity-60"
              >
                {saving ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Saving Day {activeDay}...</>
                ) : savedDay === activeDay ? (
                  <><Check className="h-4 w-4 text-emerald-400" /> Day {activeDay} Saved!</>
                ) : (
                  <><Save className="h-4 w-4 text-brand-gold" /> Save Day {activeDay}</>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function DayWisePlanningPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-brand-gold animate-spin" />
      </div>
    }>
      <PlanningContent />
    </Suspense>
  );
}
