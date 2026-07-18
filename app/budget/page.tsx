'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTrip, TripPlan } from '../../lib/tripContext';
import { Compass, ArrowRight } from 'lucide-react';

function BudgetPlannerForm() {
  const { saveTrip } = useTrip();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [destination, setDestination] = useState('');

  useEffect(() => {
    const dest = searchParams.get('dest');
    if (dest) {
      setDestination(dest);
    }
  }, [searchParams]);

  const [tripType, setTripType] = useState('solo');
  const [persons, setPersons] = useState(1);
  const [duration, setDuration] = useState(3);
  const [budgetTier, setBudgetTier] = useState('Value'); // Saver, Value, Premium

  const [calculatedPlan, setCalculatedPlan] = useState<TripPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination) return;

    setIsLoading(true);
    setProgress(10);
    setCalculatedPlan(null);

    // Simulate progress counting for loader feedback
    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 90 ? 90 : prev + 10));
    }, 100);

    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'budget',
          destination: destination.trim(),
          duration,
          persons,
          budgetTier,
          tripType,
        })
      });

      const data = await res.json();
      if (data.success && data.plan) {
        setCalculatedPlan(data.plan);
        saveTrip(data.plan);
      } else {
        console.warn('API warning/error:', data.error || data.warning);
      }
    } catch (err) {
      console.error('Error calculating budget plan:', err);
    } finally {
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setIsLoading(false);
      }, 200);
    }
  };

  const handleGoToPlanning = () => {
    router.push('/planning');
  };

  return (
    <main className="max-w-4xl mx-auto py-16 px-4 md:px-8 text-zinc-900 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-block bg-zinc-50 border border-brand-gold/40 px-3.5 py-1 rounded-full text-xxs font-bold uppercase tracking-wider text-brand-gold-dark shadow-sm">
          ✦ MODULE: DYNAMIC LOADOUT ESTIMATOR
        </div>
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-black">
          Budget Planner
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Left column: Setup config form */}
        <form
          onSubmit={handleCalculate}
          className="md:col-span-6 bg-white border border-zinc-200 p-6 rounded-2xl shadow-premium space-y-5 hover:border-brand-gold/40 transition-colors"
        >
          <div className="border-b border-zinc-100 pb-3 mb-2 flex justify-between items-center">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Configure Parameters</span>
            <span className="text-[9px] text-brand-gold font-bold">STAGE 1</span>
          </div>

          {/* Destination */}
          <div>
            <label htmlFor="budget-destination-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Select Destination Place
            </label>
            <div className="relative">
              <Compass className="absolute left-3 top-3.5 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                id="budget-destination-input"
                required
                placeholder="e.g. Tokyo, Berlin, Bali..."
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-10 pr-4 text-sm placeholder-zinc-400 font-semibold outline-none focus:border-brand-gold transition-colors"
              />
            </div>
          </div>

          {/* Trip Type */}
          <div>
            <label htmlFor="budget-triptype-select" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Trip Type Category
            </label>
            <select
              id="budget-triptype-select"
              value={tripType}
              onChange={(e) => setTripType(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 px-3.5 text-sm font-semibold outline-none focus:border-brand-gold transition-colors"
            >
              <option value="solo">Solo Trip (alone)</option>
              <option value="group">Stranger Group (lobby match)</option>
              <option value="friends">Friends Trip (party)</option>
              <option value="family">Family Trip (crew)</option>
            </select>
          </div>

          {/* Persons Count */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="budget-persons-slider" className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Number of Persons
              </label>
              <span className="text-[10px] font-bold bg-zinc-50 border border-zinc-200 px-2 py-0.5 rounded text-zinc-700">
                {persons} People
              </span>
            </div>
            <input
              type="range"
              id="budget-persons-slider"
              min="1"
              max="12"
              value={persons}
              onChange={(e) => setPersons(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-100 border border-zinc-200 rounded appearance-none cursor-pointer accent-zinc-900"
            />
          </div>

          {/* Duration Days */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="budget-duration-slider" className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Trip Duration (Days)
              </label>
              <span className="text-[10px] font-bold bg-zinc-50 border border-zinc-200 px-2 py-0.5 rounded text-zinc-700">
                {duration} Days
              </span>
            </div>
            <input
              type="range"
              id="budget-duration-slider"
              min="1"
              max="10"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-100 border border-zinc-200 rounded appearance-none cursor-pointer accent-zinc-900"
            />
          </div>

          {/* Budget Range Tier */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
              Select Budget Tier
            </label>
            <div className="flex gap-2">
              {['Saver', 'Value', 'Premium'].map((tier) => {
                const isSelected = budgetTier === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setBudgetTier(tier)}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase border transition-all ${
                      isSelected
                        ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
                        : 'bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50'
                    }`}
                  >
                    {tier}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Calculate Trigger */}
          <button
            type="submit"
            disabled={isLoading || !destination}
            className="w-full py-3.5 text-xs uppercase tracking-wider premium-btn-black flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            Calculate Budget Plan <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Right column: Progress Loaders & Results */}
        <section className="md:col-span-6 space-y-6">
          {isLoading && (
            <div className="bg-white border border-zinc-200 p-12 rounded-2xl shadow-premium text-center space-y-5 hover:border-brand-gold/40 transition-colors">
              <div className="h-10 w-10 rounded-full border-2 border-t-zinc-900 border-zinc-150 animate-spin mx-auto" />
              <div className="space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500">Mapping cost nodes...</h3>
                <span className="text-[10px] font-bold text-brand-gold font-gaming">{progress}% LOADED</span>
              </div>
              <div className="w-2/3 mx-auto bg-zinc-100 h-1 rounded-full overflow-hidden">
                <div style={{ width: `${progress}%` }} className="bg-brand-gold h-full rounded-full transition-all duration-150" />
              </div>
            </div>
          )}

          {!isLoading && calculatedPlan && (
            <div className="bg-white border border-brand-gold/30 p-6 rounded-2xl shadow-gold-glow space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex justify-between items-center pb-3.5 border-b border-zinc-100">
                <h3 className="text-sm font-bold uppercase tracking-tight text-black flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-brand-gold animate-ping" /> Loadout Mapped
                </h3>
                <span className="bg-brand-gold/10 border border-brand-gold/20 text-brand-gold-dark text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                  {calculatedPlan.budgetTier} Tier
                </span>
              </div>

              {/* Items Breakdown */}
              <div className="space-y-2 text-xs font-semibold">
                <div className="flex justify-between p-2.5 bg-zinc-50 border border-zinc-100 rounded-xl">
                  <span className="text-zinc-500 uppercase">🏢 Lodging allocation:</span>
                  <span className="text-zinc-900">₹{calculatedPlan.breakdown.lodging}</span>
                </div>
                <div className="flex justify-between p-2.5 bg-zinc-50 border border-zinc-100 rounded-xl">
                  <span className="text-zinc-500 uppercase">🍔 Food & Drink allowance:</span>
                  <span className="text-zinc-900">₹{calculatedPlan.breakdown.food}</span>
                </div>
                <div className="flex justify-between p-2.5 bg-zinc-50 border border-zinc-100 rounded-xl">
                  <span className="text-zinc-500 uppercase">🚕 Transport allotment:</span>
                  <span className="text-zinc-900">₹{calculatedPlan.breakdown.transport}</span>
                </div>
                <div className="flex justify-between p-2.5 bg-zinc-50 border border-zinc-100 rounded-xl">
                  <span className="text-zinc-500 uppercase">🎟️ Activities allowance:</span>
                  <span className="text-zinc-900">₹{calculatedPlan.breakdown.activities}</span>
                </div>
                
                <div className="flex justify-between p-3.5 bg-zinc-900 border border-zinc-900 text-white rounded-xl mt-4 shadow-sm">
                  <span className="font-bold uppercase text-[9px] tracking-wider text-brand-gold">Total Estimated Cost:</span>
                  <span className="font-extrabold text-sm text-white">₹{calculatedPlan.breakdown.total}</span>
                </div>
              </div>

              {/* Redirect to detailed Day Planning */}
              <button
                onClick={handleGoToPlanning}
                className="w-full py-3.5 text-xs uppercase tracking-wider premium-btn-black flex items-center justify-center gap-1.5"
              >
                View Day-Wise Planning <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {!calculatedPlan && !isLoading && (
            <div className="bg-white border border-zinc-200 p-8 rounded-2xl shadow-premium text-center space-y-2 hover:border-brand-gold/30 transition-colors">
              <h3 className="text-xs font-bold uppercase text-zinc-500">No active calculations.</h3>
              <p className="text-[10px] text-zinc-400 leading-relaxed">
                Configure your destination and parameters on the left to initialize a cost loadout plan.
              </p>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}

export default function BudgetPlannerPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 font-bold uppercase text-zinc-500">Loading Planner Grid...</div>}>
      <BudgetPlannerForm />
    </Suspense>
  );
}
