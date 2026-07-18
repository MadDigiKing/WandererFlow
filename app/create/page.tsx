'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTrip, DayPlan, Activity } from '../../lib/tripContext';
import { useUser } from '../../lib/userContext';
import { ArrowRight, ArrowLeft, Plus, Trash2, MapPin, Calendar, Users, Globe, Shield, Loader2, AlertCircle, IndianRupee } from 'lucide-react';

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

const COUNTRIES = [
  'India', 'Japan', 'France', 'Italy', 'Spain', 'Thailand', 'Indonesia', 'United States',
  'United Kingdom', 'Australia', 'Canada', 'Brazil', 'Peru', 'Mexico', 'Egypt', 'South Africa',
  'Iceland', 'Norway', 'Greece', 'Maldives', 'Morocco', 'Singapore', 'Turkey', 'Nepal',
  'United Arab Emirates', 'Portugal', 'Germany', 'China', 'Argentina', 'Kenya', 'Switzerland',
  'Vietnam', 'Sri Lanka', 'Jordan', 'New Zealand', 'Cuba', 'Philippines', 'South Korea', 'Other'
];

const defaultActivities: Activity[] = [
  { time: '09:00 AM', activity: 'Explore local area', location: 'City Center', cost: 'FREE' },
  { time: '01:00 PM', activity: 'Lunch at local restaurant', location: 'Local Eatery', cost: 'MEDIUM' },
];

function CreateTripContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { createTrip } = useTrip();
  const { user } = useUser();

  // Read prefilled values from URL (from Suggestions page)
  const prefilledDestination = searchParams.get('destination') || '';
  const prefilledCountry = searchParams.get('country') || '';

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1: Basic Info
  const [name, setName] = useState(prefilledDestination ? `Trip to ${prefilledDestination}` : '');
  const [destination, setDestination] = useState(prefilledDestination);
  const [country, setCountry] = useState(prefilledCountry);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [maxMembers, setMaxMembers] = useState(4);
  const [totalBudget, setTotalBudget] = useState<number>(50000);
  const [tripType, setTripType] = useState<'solo' | 'group' | 'friends' | 'family'>('friends');
  const [notes, setNotes] = useState('');

  // Step 2: Day-wise itinerary
  const getDaysCount = () => {
    if (!startDate || !endDate) return 3;
    const diff = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000) + 1;
    return diff > 0 && diff <= 30 ? diff : 3;
  };

  const [days, setDays] = useState<DayPlan[]>(() =>
    Array.from({ length: 3 }, (_, i) => ({
      day: i + 1,
      theme: `Day ${i + 1}`,
      budget: Math.round(50000 / 3),
      activities: [...defaultActivities],
      notes: '',
    }))
  );
  const [activeDay, setActiveDay] = useState(1);

  const [packingList, setPackingList] = useState<{ id: string; item: string; checked: boolean }[]>([]);
  const [newPackingItem, setNewPackingItem] = useState('');

  // Load packing list when entering Step 2 or destination changes
  useEffect(() => {
    if (step === 2 && destination) {
      setPackingList(getDefaultPackingList(destination));
    }
  }, [step, destination]);

  const togglePackingItem = (id: string) => {
    setPackingList(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const handleAddPackingItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPackingItem.trim()) return;
    const newItem = {
      id: `pack-custom-${Date.now()}`,
      item: newPackingItem.trim(),
      checked: false,
    };
    setPackingList(prev => [...prev, newItem]);
    setNewPackingItem('');
  };

  const resetPackingList = () => {
    if (destination) {
      setPackingList(getDefaultPackingList(destination));
    }
  };

  // Rebuild days when dates change or total budget changes
  useEffect(() => {
    const count = getDaysCount();
    const dailyAvg = Math.round(totalBudget / count);
    setDays(prev => {
      if (count === prev.length) {
        return prev.map(d => ({ ...d, budget: dailyAvg }));
      }
      if (count > prev.length) {
        const extra = Array.from({ length: count - prev.length }, (_, i) => ({
          day: prev.length + i + 1,
          theme: `Day ${prev.length + i + 1}`,
          budget: dailyAvg,
          activities: [...defaultActivities],
          notes: '',
        }));
        return [...prev.map(d => ({ ...d, budget: dailyAvg })), ...extra];
      }
      return prev.slice(0, count).map(d => ({ ...d, budget: dailyAvg }));
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate, totalBudget]);

  const handleActivityChange = (dayNum: number, actIdx: number, field: keyof Activity, value: string) => {
    setDays(prev => prev.map(d =>
      d.day === dayNum
        ? { ...d, activities: d.activities.map((a, i) => i === actIdx ? { ...a, [field]: value } : a) }
        : d
    ));
  };

  const addActivity = (dayNum: number) => {
    setDays(prev => prev.map(d =>
      d.day === dayNum
        ? { ...d, activities: [...d.activities, { time: '10:00 AM', activity: '', location: '', cost: 'FREE' }] }
        : d
    ));
  };

  const removeActivity = (dayNum: number, actIdx: number) => {
    setDays(prev => prev.map(d =>
      d.day === dayNum
        ? { ...d, activities: d.activities.filter((_, i) => i !== actIdx) }
        : d
    ));
  };

  const updateDayField = (dayNum: number, field: keyof DayPlan, value: string | number) => {
    setDays(prev => prev.map(d => d.day === dayNum ? { ...d, [field]: value } : d));
  };

  const [aiGenerating, setAiGenerating] = useState(false);

  const handleNext = async () => {
    setErrorMsg('');
    if (!name.trim()) { setErrorMsg('Please enter a trip name.'); return; }
    if (!destination.trim()) { setErrorMsg('Please enter a destination.'); return; }
    
    setAiGenerating(true);
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: destination.trim(),
          duration: getDaysCount(),
          totalBudget,
          tripType,
        })
      });

      const data = await res.json();
      if (data.success && data.days) {
        setDays(data.days);
        setStep(2);
      } else if (data.error) {
        setErrorMsg(`AI Generation Failed: ${data.error}`);
      }
    } catch (e) {
      console.error('Error generating itinerary:', e);
      setErrorMsg('An unexpected error occurred during AI generation.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    try {
      const result = await createTrip({
        name: name.trim(),
        destination: destination.trim(),
        country,
        startDate,
        endDate,
        isPublic,
        maxMembers,
        budgetTier: totalBudget.toString(),
        tripType,
        notes,
        days,
      });

      if (result) {
        router.push(`/planning?tripId=${result.id}`);
      } else {
        setErrorMsg('Failed to create trip. Please try again.');
      }
    } catch {
      setErrorMsg('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-sm font-bold text-zinc-500">Please sign in to create a trip</p>
          <button onClick={() => router.push('/login')} className="px-5 py-2.5 bg-zinc-950 text-white text-xs font-bold rounded-xl">
            Sign In
          </button>
        </div>
      </main>
    );
  }

  const currentDay = days.find(d => d.day === activeDay) || days[0];

  return (
    <main className="max-w-3xl mx-auto py-12 px-4 space-y-8">

      {/* Header */}
      <div>
        <p className="text-xs font-bold text-brand-gold uppercase tracking-widest mb-1">✦ Trip Builder</p>
        <h1 className="text-2xl font-black text-zinc-950">Create a New Trip</h1>
        <p className="text-sm text-zinc-500 mt-1">Plan your adventure step by step</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-3">
        {['Basic Info', 'Day Plans'].map((label, idx) => (
          <React.Fragment key={label}>
            <div className={`flex items-center gap-2 ${idx === step - 1 ? 'opacity-100' : 'opacity-40'}`}>
              <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                step > idx + 1 ? 'bg-emerald-500 text-white' : idx === step - 1 ? 'bg-zinc-950 text-white' : 'bg-zinc-200 text-zinc-500'
              }`}>
                {step > idx + 1 ? '✓' : idx + 1}
              </div>
              <span className="text-xs font-bold text-zinc-600">{label}</span>
            </div>
            {idx < 1 && <div className="flex-1 h-0.5 bg-zinc-200 rounded-full" />}
          </React.Fragment>
        ))}
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* STEP 1: Basic Trip Info */}
      {step === 1 && (
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-5">
          <h2 className="font-black text-zinc-950 text-sm">Trip Details</h2>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-600">Trip Name *</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Tokyo Summer Adventure"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm font-medium outline-none focus:border-brand-gold transition-all"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-600 flex items-center gap-1">
                <MapPin className="h-3 w-3" /> Destination *
              </label>
              <input
                type="text"
                value={destination}
                onChange={e => setDestination(e.target.value)}
                placeholder="e.g. Tokyo, Bali, Paris"
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm font-medium outline-none focus:border-brand-gold transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-600 flex items-center gap-1">
                <Globe className="h-3 w-3" /> Country
              </label>
              <select
                value={country}
                onChange={e => setCountry(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm font-medium outline-none focus:border-brand-gold transition-all appearance-none bg-white"
              >
                <option value="">Select country</option>
                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-600 flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm font-medium outline-none focus:border-brand-gold transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-600 flex items-center gap-1">
                <Calendar className="h-3 w-3" /> End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                min={startDate}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm font-medium outline-none focus:border-brand-gold transition-all"
              />
            </div>
          </div>

          {/* Budget + Trip type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-600 flex items-center gap-1">
                <IndianRupee className="h-3 w-3 text-zinc-400" /> Total Budget (₹) *
              </label>
              <input
                type="number"
                min={100}
                value={totalBudget}
                onChange={e => setTotalBudget(Number(e.target.value))}
                placeholder="e.g. 50000"
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm font-medium outline-none focus:border-brand-gold transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-600">Trip Type</label>
              <div className="grid grid-cols-2 gap-2">
                {(['solo', 'group', 'friends', 'family'] as const).map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTripType(type)}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all capitalize ${
                      tripType === type ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    {type === 'solo' ? '🧍' : type === 'group' ? '👥' : type === 'friends' ? '🤝' : '👨‍👩‍👧'} {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-600 flex items-center gap-1">
                <Users className="h-3 w-3" /> Max Members
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={maxMembers}
                onChange={e => setMaxMembers(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm font-medium outline-none focus:border-brand-gold transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-600 flex items-center gap-1">
                <Shield className="h-3 w-3" /> Visibility
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsPublic(true)}
                  className={`flex-1 py-3 text-xs font-bold rounded-xl border transition-all ${isPublic ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-500 border-zinc-200'}`}
                >
                  🌐 Public
                </button>
                <button
                  type="button"
                  onClick={() => setIsPublic(false)}
                  className={`flex-1 py-3 text-xs font-bold rounded-xl border transition-all ${!isPublic ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-500 border-zinc-200'}`}
                >
                  🔒 Private
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-600">Notes (optional)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any notes about the trip..."
              rows={2}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm font-medium outline-none focus:border-brand-gold transition-all resize-none"
            />
          </div>

          <button
            onClick={handleNext}
            disabled={aiGenerating}
            className="w-full py-3.5 bg-zinc-950 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors disabled:opacity-70"
          >
            {aiGenerating ? (
              <><Loader2 className="h-4 w-4 animate-spin text-brand-gold" /> AI Generating Day-plans...</>
            ) : (
              <>Next: AI Plan Your Days <ArrowRight className="h-4 w-4 text-brand-gold" /></>
            )}
          </button>
        </div>
      )}

      {/* STEP 2: Day-wise Planning */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-black text-zinc-950 text-sm">Day-wise Itinerary ({days.length} days)</h2>
            <button
              onClick={() => setStep(1)}
              className="text-xs font-bold text-zinc-500 flex items-center gap-1 hover:text-zinc-800 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </button>
          </div>

          {/* Day selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {days.map(d => (
              <button
                key={d.day}
                onClick={() => setActiveDay(d.day)}
                className={`flex-shrink-0 h-10 w-10 rounded-xl text-xs font-bold border transition-all ${
                  activeDay === d.day
                    ? 'bg-zinc-950 text-white border-zinc-950 shadow-sm'
                    : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-400'
                }`}
              >
                D{d.day}
              </button>
            ))}
          </div>

          {/* Day editor */}
          {currentDay && (
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-600">Day Theme</label>
                  <input
                    type="text"
                    value={currentDay.theme}
                    onChange={e => updateDayField(activeDay, 'theme', e.target.value)}
                    placeholder="e.g. Cultural Exploration"
                    className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium outline-none focus:border-brand-gold transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-600">Daily Budget (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={currentDay.budget}
                    onChange={e => updateDayField(activeDay, 'budget', Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium outline-none focus:border-brand-gold transition-all"
                  />
                </div>
              </div>

              {/* Activities */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-600">Activities ({currentDay.activities.length})</label>
                  <button
                    onClick={() => addActivity(activeDay)}
                    className="text-[10px] font-bold text-brand-gold flex items-center gap-1 hover:underline"
                  >
                    <Plus className="h-3 w-3" /> Add Activity
                  </button>
                </div>

                {currentDay.activities.map((act, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 bg-zinc-50 rounded-xl p-3 items-start">
                    <div className="col-span-2">
                      <label className="text-[9px] font-bold text-zinc-400 uppercase mb-1 block">Time</label>
                      <input
                        type="text"
                        value={act.time}
                        onChange={e => handleActivityChange(activeDay, idx, 'time', e.target.value)}
                        placeholder="9:00 AM"
                        className="w-full px-2 py-1.5 rounded-lg border border-zinc-200 text-[10px] font-medium outline-none focus:border-brand-gold transition-all"
                      />
                    </div>
                    <div className="col-span-4">
                      <label className="text-[9px] font-bold text-zinc-400 uppercase mb-1 block">Activity</label>
                      <input
                        type="text"
                        value={act.activity}
                        onChange={e => handleActivityChange(activeDay, idx, 'activity', e.target.value)}
                        placeholder="Visit temple"
                        className="w-full px-2 py-1.5 rounded-lg border border-zinc-200 text-[10px] font-medium outline-none focus:border-brand-gold transition-all"
                      />
                    </div>
                    <div className="col-span-3">
                      <label className="text-[9px] font-bold text-zinc-400 uppercase mb-1 block">Location</label>
                      <input
                        type="text"
                        value={act.location}
                        onChange={e => handleActivityChange(activeDay, idx, 'location', e.target.value)}
                        placeholder="Old Town"
                        className="w-full px-2 py-1.5 rounded-lg border border-zinc-200 text-[10px] font-medium outline-none focus:border-brand-gold transition-all"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[9px] font-bold text-zinc-400 uppercase mb-1 block">Cost</label>
                      <select
                        value={act.cost}
                        onChange={e => handleActivityChange(activeDay, idx, 'cost', e.target.value)}
                        className="w-full px-1.5 py-1.5 rounded-lg border border-zinc-200 text-[10px] font-medium outline-none focus:border-brand-gold transition-all appearance-none bg-white"
                      >
                        {['FREE', 'LOW', 'MEDIUM', 'HIGH'].map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="col-span-1 flex justify-end pt-5">
                      <button
                        onClick={() => removeActivity(activeDay, idx)}
                        className="h-6 w-6 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-600">Day Notes</label>
                <textarea
                  value={currentDay.notes || ''}
                  onChange={e => updateDayField(activeDay, 'notes', e.target.value)}
                  placeholder="Any special notes for this day..."
                  rows={2}
                  className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium outline-none focus:border-brand-gold transition-all resize-none"
                />
              </div>
            </div>
          )}

          {/* Packing List Section */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <h3 className="text-xs font-black text-zinc-950 flex items-center gap-1">
                🎒 Packing List (Tailored for {destination || 'Destination'})
              </h3>
              <button
                onClick={resetPackingList}
                className="text-[9px] font-bold text-zinc-400 hover:text-zinc-600 transition-colors"
                title="Reset Packing List"
              >
                Reset
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {packingList.length === 0 ? (
                <p className="text-[11px] text-zinc-400 italic">No packing items. Add one below.</p>
              ) : (
                packingList.map(item => (
                  <label key={item.id} className="flex items-start gap-2.5 cursor-pointer select-none">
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

            <form onSubmit={handleAddPackingItem} className="flex gap-2 pt-2 border-t border-zinc-100">
              <input
                type="text"
                placeholder="Add item..."
                value={newPackingItem}
                onChange={e => setNewPackingItem(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-zinc-200 text-xs font-semibold outline-none focus:border-brand-gold transition-all"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-zinc-950 text-white text-xs font-black rounded-xl hover:bg-zinc-800 transition-colors"
              >
                Add Item
              </button>
            </form>
          </div>

          {/* Summary */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4">
            <h3 className="text-xs font-black text-zinc-950 mb-2">Trip Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center text-xs">
              <div>
                <p className="font-black text-zinc-950">{name}</p>
                <p className="text-zinc-400 text-[10px]">Trip Name</p>
              </div>
              <div>
                <p className="font-black text-zinc-950">{destination}</p>
                <p className="text-zinc-400 text-[10px]">Destination</p>
              </div>
              <div>
                <p className="font-black text-zinc-950">{days.length} days</p>
                <p className="text-zinc-400 text-[10px]">Duration</p>
              </div>
              <div>
                <p className="font-black text-zinc-950">₹{days.reduce((s, d) => s + d.budget, 0)}</p>
                <p className="text-zinc-400 text-[10px]">Total Budget</p>
              </div>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 bg-zinc-950 text-white font-bold text-sm rounded-2xl flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors disabled:opacity-60 shadow-sm"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Creating Trip...</>
            ) : (
              <>🚀 Create Trip & Start Planning</>
            )}
          </button>
        </div>
      )}
    </main>
  );
}

export default function CreateTripPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-brand-gold animate-spin" />
      </div>
    }>
      <CreateTripContent />
    </Suspense>
  );
}
