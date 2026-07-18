'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTrip, Trip } from '../../../lib/tripContext';
import { useUser } from '../../../lib/userContext';
import { Shield, MapPin, ArrowRight, IndianRupee, AlertOctagon, RefreshCw, Send, Loader2, ArrowLeft } from 'lucide-react';

interface ExpenseItem {
  id: string;
  payer: string;
  amount: number;
  description: string;
}

export default function TripRoomPage({ params }: { params: { id: string } }) {
  const { fetchTrip } = useTrip();
  const { user } = useUser();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'map' | 'safety' | 'divider' | 'itinerary'>('map');
  const [shareGps, setShareGps] = useState(true);
  const [sosTriggered, setSosTriggered] = useState(false);

  // Local expense ledger (could be moved to Supabase later)
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expensePayer, setExpensePayer] = useState('You');

  const [foreignAmount, setForeignAmount] = useState('1000');
  const [domesticRate] = useState(0.54);


  useEffect(() => {
    fetchTrip(params.id).then(data => {
      setTrip(data);
      setLoading(false);
    });
  }, [params.id, fetchTrip]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-brand-gold animate-spin" />
      </div>
    );
  }

  if (!trip) {
    return (
      <main className="max-w-md mx-auto py-20 px-4 text-center space-y-6 text-zinc-900">
        <div className="h-12 w-12 bg-zinc-900 border border-brand-gold flex items-center justify-center rounded-xl mx-auto shadow-md text-white">
          <AlertOctagon className="h-6 w-6" />
        </div>
        <div className="bg-white border border-zinc-200 p-6 rounded-2xl shadow-sm space-y-4">
          <h3 className="text-sm font-bold uppercase text-black">Room Not Found</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            The trip room you are looking for does not exist or you don&apos;t have access.
          </p>
          <Link
            href="/dashboard"
            className="w-full py-3 text-xs uppercase font-bold bg-zinc-950 text-white rounded-xl flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseDesc || !expenseAmount) return;
    setExpenses(prev => [...prev, {
      id: Date.now().toString(),
      payer: expensePayer,
      amount: parseFloat(expenseAmount),
      description: expenseDesc,
    }]);
    setExpenseDesc('');
    setExpenseAmount('');
  };

  const convertedValue = (parseFloat(foreignAmount || '0') * domesticRate).toFixed(2);

  const members = ['You', 'Alex', 'Jessica'];
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const fairShare = totalExpenses / members.length;
  const balances = members.map(m => {
    const paid = expenses.filter(e => e.payer === m).reduce((sum, e) => sum + e.amount, 0);
    return { name: m, paid, balance: paid - fairShare };
  });

  return (
    <main className="max-w-5xl mx-auto py-12 px-4 md:px-8 text-zinc-900 space-y-8">

      {/* Room Header */}
      <div className="bg-white border border-zinc-200 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-gold animate-pulse" />
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">ACTIVE TRIP LOBBY</span>
          </div>
          <h2 className="text-2xl font-extrabold uppercase text-black">{trip.name}</h2>
          <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">
            📍 {trip.destination}{trip.country ? `, ${trip.country}` : ''}
            {trip.startDate && ` · ${new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
            {trip.endDate && ` – ${new Date(trip.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
          </p>
        </div>
        <div className="space-y-2 text-left md:text-right">
          <div className="inline-block bg-zinc-50 border border-zinc-200 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-zinc-600">
            {trip.isPublic ? '🌐 Public Lobby' : '🔒 Private Room'}
          </div>
          <div className="text-xs font-semibold text-zinc-500">
            Room Code:{' '}
            <code className="bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded text-zinc-900 font-bold uppercase text-[10px] tracking-wide select-all cursor-pointer">
              {trip.id.slice(0, 8).toUpperCase()}
            </code>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left: Content tabs */}
        <div className="lg:col-span-8 space-y-6">

          {/* Sub tabs */}
          <div className="flex gap-2 border-b border-zinc-200 pb-2 overflow-x-auto">
            {[
              { id: 'map', label: '🛰️ Live GPS Tracker' },
              { id: 'safety', label: '🛡️ Safety Console' },
              { id: 'divider', label: '🪙 Expense Divider' },
              { id: 'itinerary', label: '📅 Day Plans' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase transition-all flex-shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-zinc-900 text-white shadow-sm border border-zinc-800'
                    : 'bg-white border border-transparent text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB: GPS Map */}
          {activeTab === 'map' && (
            <div className="bg-white border border-zinc-200 p-6 rounded-2xl shadow-sm space-y-6">
              <div className="flex justify-between items-center pb-3 border-b border-zinc-100">
                <div>
                  <h3 className="text-sm font-bold uppercase text-black">Live GPS Grid</h3>
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Active lobby telemetry</span>
                </div>
                <button
                  onClick={() => setShareGps(!shareGps)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase border transition-all ${
                    shareGps ? 'bg-brand-gold/10 border-brand-gold/30 text-amber-700' : 'bg-zinc-100 border-zinc-200 text-zinc-500'
                  }`}
                >
                  {shareGps ? '● GPS ON' : '○ GPS OFF'}
                </button>
              </div>

              <div className="relative w-full h-[280px] bg-zinc-50 border border-zinc-200 rounded-xl overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 bg-[radial-gradient(#E4E4E7_1px,transparent_1px)] [background-size:16px_16px] opacity-60" />
                {shareGps ? (
                  <>
                    <div className="absolute top-[40%] left-[30%] flex flex-col items-center animate-bounce">
                      <span className="text-[9px] font-extrabold bg-zinc-950 text-white border border-zinc-800 px-2 py-0.5 rounded shadow">
                        {user?.username || 'You'} (Active)
                      </span>
                      <div className="h-3.5 w-3.5 rounded-full bg-zinc-900 border-2 border-white shadow-md relative mt-1">
                        <span className="absolute inset-0 rounded-full bg-zinc-900 animate-ping opacity-60" />
                      </div>
                    </div>
                    <div className="absolute top-[30%] left-[60%] flex flex-col items-center">
                      <span className="text-[9px] font-extrabold bg-white border border-zinc-200 px-2 py-0.5 rounded shadow">Alex • 3 min ago</span>
                      <div className="h-3 w-3 rounded-full bg-brand-gold border-2 border-white shadow-md relative mt-1" />
                    </div>
                  </>
                ) : (
                  <div className="text-center space-y-1 z-10">
                    <p className="text-xs font-bold text-zinc-400 uppercase">GPS Tracking Disabled</p>
                    <p className="text-[10px] text-zinc-400">Enable location sharing above to show your beacon.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: Safety */}
          {activeTab === 'safety' && (
            <div className="bg-white border border-zinc-200 p-6 rounded-2xl shadow-sm space-y-6">
              <div className="pb-3 border-b border-zinc-100">
                <h3 className="text-sm font-bold uppercase text-black">Safety Emergency HUD</h3>
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Emergency beacons & contacts</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="border border-red-100 bg-red-50/30 p-5 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-red-800 uppercase flex items-center gap-1.5">
                    <Shield className="h-4 w-4 text-red-700" /> Distress Signal
                  </h4>
                  <p className="text-[11px] text-red-700 leading-relaxed font-semibold">
                    Triggering SOS instantly dispatches a distress alert with your coordinates to all room members.
                  </p>
                  {!sosTriggered ? (
                    <button
                      onClick={() => setSosTriggered(true)}
                      className="w-full py-3.5 bg-red-900 border border-red-950 text-white hover:bg-red-800 text-xs font-bold uppercase tracking-wider rounded-xl shadow-md transition-all"
                    >
                      🆘 Trigger SOS Beacon
                    </button>
                  ) : (
                    <div className="bg-red-900 border border-red-950 p-4 text-white text-center rounded-xl font-bold uppercase text-xs animate-pulse">
                      🚨 SOS Active. Dispatching coordinates...
                      <button
                        onClick={() => setSosTriggered(false)}
                        className="block mx-auto mt-2 text-[9px] border border-white px-2 py-0.5 rounded hover:bg-white hover:text-red-900 transition-colors"
                      >
                        Cancel SOS
                      </button>
                    </div>
                  )}
                </div>
                <div className="border border-zinc-200 p-5 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-zinc-800 uppercase">Local Emergency Hotlines</h4>
                  <div className="space-y-2 text-xs">
                    {[
                      { label: 'Police', value: '100 (India) / 110 (Japan)' },
                      { label: 'Ambulance', value: '108 (India) / 119 (Japan)' },
                      { label: 'Tourist Help', value: '1800-111-363' },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex justify-between p-2 bg-zinc-50 border border-zinc-100 rounded-lg">
                        <span className="text-zinc-500 font-semibold uppercase">{label}:</span>
                        <span className="font-bold text-zinc-950">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: Expense Divider */}
          {activeTab === 'divider' && (
            <div className="bg-white border border-zinc-200 p-6 rounded-2xl shadow-sm space-y-6">
              <div className="pb-3 border-b border-zinc-100">
                <h3 className="text-sm font-bold uppercase text-black">Expense Divider Ledger</h3>
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Split costs between group members</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-zinc-100">
                {/* Currency Converter */}
                <div className="border border-zinc-200 p-4 rounded-xl space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">Currency Converter</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={foreignAmount}
                      onChange={e => setForeignAmount(e.target.value)}
                      placeholder="1000"
                      className="flex-1 rounded-lg border border-zinc-200 py-1.5 px-2.5 text-xs font-semibold outline-none focus:border-brand-gold"
                    />
                    <RefreshCw className="h-4 w-4 text-zinc-400 flex-shrink-0" />
                    <input
                      type="text"
                      readOnly
                      value={`₹${convertedValue}`}
                      className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 px-2.5 text-xs font-semibold text-zinc-600 outline-none"
                    />
                  </div>
                  <p className="text-[9px] font-bold text-zinc-400">Rate: 1 JPY = {domesticRate} INR</p>
                </div>

                {/* Balance Summary */}
                <div className="border border-zinc-200 p-4 rounded-xl space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">Balance Summary</span>
                  {balances.map(b => (
                    <div key={b.name} className="flex justify-between items-center p-1.5 bg-zinc-50 border border-zinc-100 rounded-lg text-xs font-semibold">
                       <span className="text-zinc-900">{b.name}</span>
                      <div className="space-x-2">
                        <span className="text-zinc-400 text-[10px]">Paid: ₹{b.paid.toFixed(2)}</span>
                        <span className={b.balance >= 0 ? 'text-green-700 font-bold' : 'text-red-700 font-bold'}>
                          {b.balance >= 0 ? `+₹${b.balance.toFixed(2)}` : `-₹${Math.abs(b.balance).toFixed(2)}`}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Expense Form */}
              <form onSubmit={handleAddExpense} className="flex flex-wrap gap-2.5 items-end">
                <div className="flex-1 min-w-[120px]">
                  <label className="block text-[8px] font-bold uppercase text-zinc-400 mb-0.5">Description</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Subway tickets"
                    value={expenseDesc}
                    onChange={e => setExpenseDesc(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 px-2.5 text-xs font-semibold outline-none focus:border-brand-gold"
                  />
                </div>
                <div className="w-24">
                  <label className="block text-[8px] font-bold uppercase text-zinc-400 mb-0.5">Amount (USD)</label>
                  <input
                    type="number"
                    required
                    placeholder="12.50"
                    value={expenseAmount}
                    onChange={e => setExpenseAmount(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 px-2.5 text-xs font-semibold outline-none focus:border-brand-gold"
                  />
                </div>
                <div className="w-24">
                  <label className="block text-[8px] font-bold uppercase text-zinc-400 mb-0.5">Paid By</label>
                  <select
                    value={expensePayer}
                    onChange={e => setExpensePayer(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 px-1.5 text-xs font-semibold outline-none focus:border-brand-gold"
                  >
                    <option value="You">You</option>
                    <option value="Alex">Alex</option>
                    <option value="Jessica">Jessica</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="py-2 px-3 border border-zinc-900 bg-zinc-900 text-white rounded-lg text-[10px] font-bold uppercase hover:bg-zinc-800 transition-colors flex items-center gap-1"
                >
                  <Send className="h-3 w-3" /> Log
                </button>
              </form>

              {/* Ledger List */}
              {expenses.length === 0 ? (
                <p className="text-xs text-zinc-400 italic py-2 text-center border border-dashed border-zinc-200 rounded-lg">
                  No expenses logged yet. Add one above.
                </p>
              ) : (
                <div className="border border-zinc-200 rounded-xl overflow-hidden">
                  <div className="bg-zinc-50 border-b border-zinc-200 px-4 py-2 text-[9px] font-bold uppercase text-zinc-400 grid grid-cols-12 gap-2">
                    <span className="col-span-6">Description</span>
                    <span className="col-span-3">Paid By</span>
                    <span className="col-span-3 text-right">Amount</span>
                  </div>
                  <div className="divide-y divide-zinc-100">
                    {expenses.map(item => (
                      <div key={item.id} className="px-4 py-2.5 text-xs font-semibold grid grid-cols-12 gap-2">
                        <span className="col-span-6 text-zinc-900">{item.description}</span>
                        <span className="col-span-3 text-zinc-500">{item.payer}</span>
                        <span className="col-span-3 text-right text-zinc-900">₹{item.amount.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: Day Plans */}
          {activeTab === 'itinerary' && (
            <div className="bg-white border border-zinc-200 p-6 rounded-2xl shadow-sm space-y-6">
              <div className="pb-3 border-b border-zinc-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold uppercase text-black">Day-wise Itinerary</h3>
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">
                    {trip.days?.length || 0} days planned
                  </span>
                </div>
                <Link
                  href={`/planning?tripId=${trip.id}`}
                  className="text-[10px] font-bold text-brand-gold hover:underline flex items-center gap-1"
                >
                  Edit Plans <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {!trip.days || trip.days.length === 0 ? (
                <div className="text-center py-8 space-y-3">
                  <p className="text-sm font-semibold text-zinc-400">No day plans added yet</p>
                  <Link
                    href={`/planning?tripId=${trip.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-950 text-white text-xs font-bold rounded-xl"
                  >
                    Start Planning <ArrowRight className="h-3.5 w-3.5 text-brand-gold" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {trip.days.map(dayItem => (
                    <div key={dayItem.day} className="border border-zinc-200 p-4 rounded-xl space-y-3">
                      <div className="flex justify-between items-center border-b border-zinc-100 pb-2">
                        <span className="text-xs font-extrabold uppercase text-zinc-900">
                          Day {dayItem.day} — {dayItem.theme}
                        </span>
                        <span className="text-[10px] font-bold text-zinc-500 bg-zinc-50 border border-zinc-200 px-2 py-0.5 rounded flex items-center gap-0.5">
                          <IndianRupee className="h-3 w-3 text-zinc-400" /> Budget: ₹{dayItem.budget}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {dayItem.activities.map((act, idx) => (
                          <div key={idx} className="flex gap-3 items-start p-2.5 bg-zinc-50 border border-zinc-100 rounded-xl">
                            <div className="bg-zinc-900 text-brand-gold px-2 py-1 text-[9px] font-bold uppercase rounded-lg text-center min-w-[64px] flex-shrink-0">
                              {act.time}
                            </div>
                            <div className="space-y-0.5">
                              <h4 className="text-xs font-bold text-zinc-900">{act.activity}</h4>
                              <p className="text-[9px] text-zinc-500 font-semibold flex items-center gap-0.5">
                                <MapPin className="h-2.5 w-2.5 text-zinc-400" /> {act.location}
                              </p>
                              <span className="text-[8px] font-bold bg-zinc-200/50 text-zinc-700 px-1.5 py-0.5 rounded border border-zinc-200">
                                Cost: {act.cost}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Sidebar */}
        <section className="lg:col-span-4 bg-white border border-zinc-200 p-6 rounded-2xl shadow-sm space-y-6">
          <div className="border-b border-zinc-100 pb-3 flex justify-between items-center">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Trip Details</span>
          </div>

          <div className="space-y-2 text-xs">
            {[
              { label: 'Destination', value: trip.destination },
              { label: 'Country', value: trip.country },
              { label: 'Type', value: trip.tripType },
              { label: 'Budget Tier', value: trip.budgetTier },
              { label: 'Max Members', value: `${trip.maxMembers}` },
              { label: 'Status', value: trip.status },
            ].filter(i => i.value).map(({ label, value }) => (
              <div key={label} className="flex justify-between p-2 bg-zinc-50 border border-zinc-100 rounded-lg">
                <span className="text-zinc-500 font-semibold uppercase text-[10px]">{label}</span>
                <span className="font-bold text-zinc-950 capitalize">{value}</span>
              </div>
            ))}
          </div>

          {trip.notes && (
            <div className="pt-2 border-t border-zinc-100 space-y-1.5">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">Notes</span>
              <p className="text-xs text-zinc-600 leading-relaxed">{trip.notes}</p>
            </div>
          )}

          <div className="pt-2 border-t border-zinc-100 space-y-2">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">Total Logged Expenses</span>
            <div className="p-3 bg-zinc-900 text-white rounded-xl shadow-sm flex justify-between items-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-gold">Total:</span>
              <span className="text-sm font-extrabold text-white">₹{totalExpenses.toFixed(2)}</span>
            </div>
          </div>

          <Link
            href={`/planning?tripId=${trip.id}`}
            className="w-full py-2.5 bg-zinc-950 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 hover:bg-zinc-800 transition-colors"
          >
            Manage Day Plans <ArrowRight className="h-3.5 w-3.5 text-brand-gold" />
          </Link>
        </section>
      </div>
    </main>
  );
}
