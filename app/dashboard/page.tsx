'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '../../lib/userContext';
import { useTrip } from '../../lib/tripContext';
import { supabase } from '../../lib/supabaseClient';
import {
  User, MapPin, Users, Search, UserPlus, Check, X, Globe,
  Calendar, Plus, Loader2, ChevronRight, Bell, UserCheck,
  UserMinus, Heart, Edit3
} from 'lucide-react';

type Tab = 'profile' | 'trips' | 'connections' | 'discover';

interface ExplorerProfile {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  accountType: string;
  country: string;
  bio: string;
  travelStyle: string;
}

export default function Dashboard() {
  const {
    user, loading: userLoading, follows, friends, followers, following,
    incomingRequests, sentRequests,
    followUser, unfollowUser, sendFriendRequest, acceptFriendRequest, declineFriendRequest,
  } = useUser();
  const { trips, loading: tripsLoading } = useTrip();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [searchQuery, setSearchQuery] = useState('');
  const [explorers, setExplorers] = useState<ExplorerProfile[]>([]);
  const [explorersLoading, setExplorersLoading] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/login');
    }
  }, [user, userLoading, router]);

  // Fetch explorers when Discover tab is active
  useEffect(() => {
    if (activeTab === 'discover' && user?.id) {
      setExplorersLoading(true);
      supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url, account_type, country, bio, travel_style')
        .neq('id', user.id)
        .order('updated_at', { ascending: false })
        .limit(50)
        .then(({ data }) => {
          if (data) {
            setExplorers(data.map(p => ({
              id: p.id,
              username: p.username || '',
              fullName: p.full_name || p.username || '',
              avatarUrl: p.avatar_url || '🌍',
              accountType: p.account_type || 'public',
              country: p.country || '',
              bio: p.bio || '',
              travelStyle: p.travel_style || 'solo',
            })));
          }
          setExplorersLoading(false);
        });
    }
  }, [activeTab, user?.id]);

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 text-brand-gold animate-spin" />
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const filteredExplorers = explorers.filter(exp =>
    exp.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exp.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exp.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabs: { key: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: 'profile', label: 'Profile', icon: <User className="h-3.5 w-3.5" /> },
    { key: 'trips', label: 'My Trips', icon: <MapPin className="h-3.5 w-3.5" />, badge: trips.length || undefined },
    { key: 'connections', label: 'Connections', icon: <Users className="h-3.5 w-3.5" />, badge: incomingRequests.length || undefined },
    { key: 'discover', label: 'Discover', icon: <Globe className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="min-h-screen bg-zinc-50/30">
      <main className="max-w-6xl mx-auto py-8 px-4 md:px-8">

        {/* Page Header */}
        <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-brand-gold uppercase tracking-widest mb-1">✦ Explorer Dashboard</p>
            <h1 className="text-2xl font-black text-zinc-950">
              Welcome back, {user.firstName || user.username} 👋
            </h1>
            <p className="text-sm text-zinc-500 mt-0.5">
              {user.country && `📍 ${user.country} · `}{user.travelStyle} traveler · {user.accountType === 'public' ? '🌐 Public' : '🔒 Private'} Account
            </p>
          </div>
          <Link
            href="/create"
            className="px-5 py-2.5 bg-zinc-950 text-white text-xs font-bold rounded-xl flex items-center gap-2 hover:bg-zinc-800 transition-colors shadow-sm"
          >
            <Plus className="h-3.5 w-3.5 text-brand-gold" /> Create New Trip
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 bg-white border border-zinc-200 rounded-2xl p-1 mb-6 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 relative ${
                activeTab === tab.key
                  ? 'bg-zinc-950 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50'
              }`}
            >
              {tab.icon}
              {tab.label}
              {tab.badge ? (
                <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[9px] font-black ${
                  activeTab === tab.key ? 'bg-brand-gold text-zinc-950' : 'bg-red-500 text-white'
                }`}>
                  {tab.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* ===== PROFILE TAB ===== */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Profile Card */}
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-5">
                {/* Avatar + Name */}
                <div className="flex flex-col items-center text-center gap-2 pb-4 border-b border-zinc-100">
                  <div className="h-16 w-16 rounded-2xl bg-zinc-950 border-2 border-brand-gold/40 flex items-center justify-center text-2xl shadow-sm">
                    {user.avatarUrl || '🧭'}
                  </div>
                  <div>
                    <h2 className="font-black text-zinc-950 text-base">{user.fullName || `${user.firstName} ${user.lastName}`}</h2>
                    <p className="text-xs text-zinc-400 font-semibold">@{user.username}</p>
                  </div>
                  {user.bio && <p className="text-xs text-zinc-600 leading-relaxed">{user.bio}</p>}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-zinc-50 rounded-xl p-3">
                    <p className="text-lg font-black text-zinc-950">{trips.length}</p>
                    <p className="text-[9px] font-bold text-zinc-400 uppercase">Trips</p>
                  </div>
                  <div className="bg-zinc-50 rounded-xl p-3">
                    <p className="text-lg font-black text-zinc-950">{followers.length}</p>
                    <p className="text-[9px] font-bold text-zinc-400 uppercase">Followers</p>
                  </div>
                  <div className="bg-zinc-50 rounded-xl p-3">
                    <p className="text-lg font-black text-zinc-950">{following.length}</p>
                    <p className="text-[9px] font-bold text-zinc-400 uppercase">Following</p>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2 text-xs">
                  {[
                    { label: 'Age / Gender', value: `${user.age} yrs · ${user.gender}` },
                    { label: 'Country', value: user.country },
                    { label: 'Travel Preference', value: `${user.preferredTravel === 'domestic' ? '📍 Domestic' : '🌍 International'}` },
                    { label: 'Travel Style', value: user.travelStyle },
                    { label: 'Pacing', value: user.pacing },
                    { label: 'Mobile', value: user.mobile || 'Not set' },
                  ].map(({ label, value }) => value && (
                    <div key={label} className="flex justify-between items-center py-1 border-b border-zinc-50">
                      <span className="text-zinc-400 font-semibold">{label}</span>
                      <span className="text-zinc-800 font-bold capitalize">{value}</span>
                    </div>
                  ))}
                </div>

                {/* Preferences */}
                <div className="space-y-2">
                  {[
                    { label: 'Open to Travel with Strangers', value: user.travelWithStrangers },
                    { label: 'Open to Opposite Gender Travel', value: user.travelWithOppositeGender },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center">
                      <span className="text-[10px] text-zinc-500 font-semibold">{label}</span>
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${value ? 'bg-emerald-50 text-emerald-600' : 'bg-zinc-100 text-zinc-500'}`}>
                        {value ? 'YES' : 'NO'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Social Links */}
                {(user.socialLinks?.instagram || user.socialLinks?.twitter || user.socialLinks?.linkedin) && (
                  <div className="space-y-1.5 pt-2 border-t border-zinc-100">
                    <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Social Links</p>
                    {user.socialLinks.instagram && (
                      <a href={`https://instagram.com/${user.socialLinks.instagram.replace('@','')}`} target="_blank" rel="noopener noreferrer" className="text-[10px] text-zinc-600 font-semibold hover:text-brand-gold transition-colors block">
                        📸 {user.socialLinks.instagram}
                      </a>
                    )}
                    {user.socialLinks.twitter && (
                      <a href={`https://twitter.com/${user.socialLinks.twitter.replace('@','')}`} target="_blank" rel="noopener noreferrer" className="text-[10px] text-zinc-600 font-semibold hover:text-brand-gold transition-colors block">
                        🐦 {user.socialLinks.twitter}
                      </a>
                    )}
                    {user.socialLinks.linkedin && (
                      <a href={user.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-[10px] text-zinc-600 font-semibold hover:text-brand-gold transition-colors block">
                        💼 LinkedIn
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Quick actions */}
            <div className="lg:col-span-2 space-y-4">

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Active Trips', value: trips.filter(t => t.status === 'active').length, icon: '✈️' },
                  { label: 'Planning', value: trips.filter(t => t.status === 'planning').length, icon: '📋' },
                  { label: 'Completed', value: trips.filter(t => t.status === 'completed').length, icon: '✅' },
                  { label: 'Friend Requests', value: incomingRequests.length, icon: '🔔', highlight: incomingRequests.length > 0 },
                ].map(({ label, value, icon, highlight }) => (
                  <div
                    key={label}
                    className={`bg-white border rounded-2xl p-4 text-center ${highlight ? 'border-amber-200 bg-amber-50/50' : 'border-zinc-200'}`}
                  >
                    <div className="text-2xl mb-1">{icon}</div>
                    <p className="text-xl font-black text-zinc-950">{value}</p>
                    <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">{label}</p>
                  </div>
                ))}
              </div>

              {/* Recent Trips */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-black text-zinc-950 text-sm">Recent Trips</h3>
                  <button onClick={() => setActiveTab('trips')} className="text-[10px] font-bold text-brand-gold hover:underline flex items-center gap-1">
                    View all <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
                {tripsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-5 w-5 text-zinc-300 animate-spin" />
                  </div>
                ) : trips.length === 0 ? (
                  <div className="text-center py-8 space-y-2">
                    <MapPin className="h-8 w-8 text-zinc-200 mx-auto" />
                    <p className="text-sm font-semibold text-zinc-400">No trips yet</p>
                    <Link href="/create" className="text-xs font-bold text-brand-gold hover:underline">
                      Plan your first trip →
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {trips.slice(0, 4).map(trip => (
                      <Link
                        href={`/planning?tripId=${trip.id}`}
                        key={trip.id}
                        className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl hover:bg-zinc-100 transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 bg-zinc-950 rounded-lg flex items-center justify-center flex-shrink-0">
                            <MapPin className="h-4 w-4 text-brand-gold" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-900">{trip.name}</p>
                            <p className="text-[10px] text-zinc-500">{trip.destination} · {trip.startDate || 'No date'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase ${
                            trip.status === 'active' ? 'bg-emerald-100 text-emerald-600' :
                            trip.status === 'planning' ? 'bg-blue-100 text-blue-600' :
                            trip.status === 'completed' ? 'bg-zinc-100 text-zinc-500' : 'bg-red-100 text-red-500'
                          }`}>
                            {trip.status}
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 text-zinc-300 group-hover:text-zinc-600 transition-colors" />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Pending Friend Requests Alert */}
              {incomingRequests.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Bell className="h-4 w-4 text-amber-600" />
                    <h3 className="font-black text-amber-800 text-sm">
                      {incomingRequests.length} Pending Connection Request{incomingRequests.length > 1 ? 's' : ''}
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {incomingRequests.slice(0, 3).map(req => (
                      <div key={req.id} className="flex items-center justify-between bg-white rounded-xl p-3">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-zinc-100 flex items-center justify-center text-sm font-bold">
                            {req.senderAvatar || req.senderName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-900">{req.senderName}</p>
                            {req.senderUsername && <p className="text-[9px] text-zinc-400">@{req.senderUsername}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => acceptFriendRequest(req.id)}
                            className="h-7 w-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition-colors"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => declineFriendRequest(req.id)}
                            className="h-7 w-7 rounded-lg bg-zinc-200 text-zinc-600 flex items-center justify-center hover:bg-zinc-300 transition-colors"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {incomingRequests.length > 3 && (
                      <button onClick={() => setActiveTab('connections')} className="text-xs font-bold text-amber-600 hover:underline w-full text-center">
                        View all {incomingRequests.length} requests →
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===== TRIPS TAB ===== */}
        {activeTab === 'trips' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-zinc-950">My Trips ({trips.length})</h2>
              <Link href="/create" className="px-4 py-2 bg-zinc-950 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 hover:bg-zinc-800 transition-colors">
                <Plus className="h-3.5 w-3.5 text-brand-gold" /> New Trip
              </Link>
            </div>

            {tripsLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-8 w-8 text-brand-gold animate-spin" />
              </div>
            ) : trips.length === 0 ? (
              <div className="bg-white border border-zinc-200 border-dashed rounded-2xl p-16 text-center space-y-4">
                <MapPin className="h-10 w-10 text-zinc-200 mx-auto" />
                <div>
                  <h3 className="font-black text-zinc-600">No trips created yet</h3>
                  <p className="text-sm text-zinc-400 mt-1">Start planning your first adventure!</p>
                </div>
                <Link href="/create" className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-950 text-white text-xs font-bold rounded-xl hover:bg-zinc-800 transition-colors">
                  <Plus className="h-3.5 w-3.5" /> Create First Trip
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {trips.map(trip => (
                  <div key={trip.id} className="bg-white border border-zinc-200 rounded-2xl overflow-hidden hover:border-brand-gold/30 hover:shadow-md transition-all duration-300">
                    <div className="bg-gradient-to-br from-zinc-950 to-zinc-800 p-5 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-20 h-20 bg-brand-gold/10 rounded-full blur-xl" />
                      <div className="relative z-10">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className={`text-[8px] font-black px-2 py-0.5 rounded-full mb-2 inline-block ${
                              trip.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' :
                              trip.status === 'planning' ? 'bg-blue-500/20 text-blue-400' :
                              trip.status === 'completed' ? 'bg-zinc-500/20 text-zinc-400' : 'bg-red-500/20 text-red-400'
                            }`}>
                              {trip.status.toUpperCase()}
                            </span>
                            <h3 className="font-black text-white text-base leading-tight">{trip.name}</h3>
                            <div className="flex items-center gap-1 mt-1">
                              <MapPin className="h-3 w-3 text-zinc-400" />
                              <span className="text-[10px] font-bold text-zinc-400">{trip.destination}</span>
                            </div>
                          </div>
                          <span className="text-[9px] font-bold text-zinc-500 bg-zinc-800 px-2 py-1 rounded-lg">
                            {trip.budgetTier}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <div className="flex items-center gap-1.5 text-zinc-500">
                          <Calendar className="h-3 w-3" />
                          <span>{trip.startDate ? new Date(trip.startDate).toLocaleDateString('en-US', { month:'short', day:'numeric' }) : 'No date'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-zinc-500">
                          <Users className="h-3 w-3" />
                          <span>Max {trip.maxMembers}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-zinc-500">
                          <User className="h-3 w-3" />
                          <span className="capitalize">{trip.tripType}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-zinc-500">
                          <Globe className="h-3 w-3" />
                          <span>{trip.isPublic ? 'Public' : 'Private'}</span>
                        </div>
                      </div>

                      {trip.notes && (
                        <p className="text-[10px] text-zinc-500 italic line-clamp-2">{trip.notes}</p>
                      )}

                      <Link
                        href={`/planning?tripId=${trip.id}`}
                        className="w-full py-2 bg-zinc-950 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors mt-2"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-brand-gold" /> Manage Day Plans
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== CONNECTIONS TAB ===== */}
        {activeTab === 'connections' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Incoming Friend Requests */}
            {user.accountType === 'private' && (
              <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-amber-500" />
                  <h3 className="font-black text-zinc-950">Connection Queries ({incomingRequests.length})</h3>
                </div>
                {incomingRequests.length === 0 ? (
                  <div className="text-center py-10 text-zinc-400">
                    <Bell className="h-8 w-8 mx-auto mb-2 text-zinc-200" />
                    <p className="text-sm font-semibold">No pending requests</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {incomingRequests.map(req => (
                      <div key={req.id} className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-zinc-200 flex items-center justify-center text-sm font-bold text-zinc-600">
                            {req.senderAvatar || req.senderName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-zinc-900">{req.senderName}</p>
                            {req.senderUsername && (
                              <p className="text-[10px] text-zinc-400">@{req.senderUsername}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => acceptFriendRequest(req.id)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 text-white text-[10px] font-black rounded-lg hover:bg-emerald-600 transition-colors"
                          >
                            <Check className="h-3 w-3" /> Accept
                          </button>
                          <button
                            onClick={() => declineFriendRequest(req.id)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-zinc-200 text-zinc-600 text-[10px] font-black rounded-lg hover:bg-zinc-300 transition-colors"
                          >
                            <X className="h-3 w-3" /> Decline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Friends / Following */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-emerald-500" />
                <h3 className="font-black text-zinc-950">
                  {user.accountType === 'private' ? `Verified Friends (${friends.length})` : `Following (${following.length})`}
                </h3>
              </div>
              {following.length === 0 && friends.length === 0 ? (
                <div className="text-center py-10 text-zinc-400">
                  <UserPlus className="h-8 w-8 mx-auto mb-2 text-zinc-200" />
                  <p className="text-sm font-semibold">Not following anyone yet</p>
                  <button onClick={() => setActiveTab('discover')} className="text-xs font-bold text-brand-gold hover:underline mt-1">
                    Discover explorers →
                  </button>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {following.map(f => (
                    <div key={f.id} className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-zinc-200 flex items-center justify-center text-sm">
                          {f.avatarUrl || f.fullName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-zinc-900">{f.fullName}</p>
                          <p className="text-[10px] text-zinc-400">@{f.username}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => unfollowUser(f.id)}
                        className="flex items-center gap-1 px-2.5 py-1.5 border border-zinc-200 text-zinc-500 text-[9px] font-black rounded-lg hover:bg-zinc-100 transition-colors"
                      >
                        <UserMinus className="h-3 w-3" /> Unfollow
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* My Followers */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-rose-400" />
                <h3 className="font-black text-zinc-950">Followers ({followers.length})</h3>
              </div>
              {followers.length === 0 ? (
                <div className="text-center py-10 text-zinc-400">
                  <Heart className="h-8 w-8 mx-auto mb-2 text-zinc-200" />
                  <p className="text-sm font-semibold">No followers yet</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {followers.map(f => (
                    <div key={f.id} className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                      <div className="h-9 w-9 rounded-lg bg-zinc-200 flex items-center justify-center text-sm">
                        {f.avatarUrl || f.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-zinc-900">{f.fullName}</p>
                        <p className="text-[10px] text-zinc-400">@{f.username}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===== DISCOVER TAB ===== */}
        {activeTab === 'discover' && (
          <div className="space-y-5">
            <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
              <h2 className="text-lg font-black text-zinc-950">Discover Explorers</h2>
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search by name, country..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium outline-none focus:border-brand-gold transition-all"
                />
              </div>
            </div>

            {explorersLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-8 w-8 text-brand-gold animate-spin" />
              </div>
            ) : filteredExplorers.length === 0 ? (
              <div className="text-center py-20 text-zinc-400">
                <Users className="h-10 w-10 mx-auto mb-2 text-zinc-200" />
                <p className="font-semibold">No explorers found</p>
                <p className="text-sm mt-1">Try a different search term</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredExplorers.map(exp => {
                  const isPublic = exp.accountType === 'public';
                  const isFollowing = follows.includes(exp.id);
                  const isFriend = friends.includes(exp.id);
                  const isPending = sentRequests.includes(exp.id);

                  return (
                    <div key={exp.id} className="bg-white border border-zinc-200 rounded-2xl p-5 hover:border-brand-gold/30 hover:shadow-sm transition-all duration-300">
                      {/* Header */}
                      <div className="flex items-start gap-3 mb-3">
                        <div className="h-11 w-11 rounded-xl bg-zinc-100 flex items-center justify-center text-xl flex-shrink-0">
                          {exp.avatarUrl}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-zinc-900 text-sm truncate">{exp.fullName}</h4>
                          <p className="text-[10px] text-zinc-400">@{exp.username}</p>
                          {exp.country && (
                            <p className="text-[10px] text-zinc-500 flex items-center gap-1 mt-0.5">
                              <MapPin className="h-2.5 w-2.5" /> {exp.country}
                            </p>
                          )}
                        </div>
                        <span className={`text-[8px] font-black px-2 py-0.5 rounded-full flex-shrink-0 ${
                          isPublic ? 'bg-blue-50 text-blue-600' : 'bg-zinc-100 text-zinc-500'
                        }`}>
                          {isPublic ? '🌐 PUBLIC' : '🔒 PRIVATE'}
                        </span>
                      </div>

                      {exp.bio && (
                        <p className="text-[10px] text-zinc-500 leading-relaxed line-clamp-2 mb-3">{exp.bio}</p>
                      )}

                      {exp.travelStyle && (
                        <div className="flex gap-1 mb-3">
                          <span className="text-[9px] font-bold px-2 py-0.5 bg-zinc-100 text-zinc-600 rounded-full capitalize">
                            {exp.travelStyle} traveler
                          </span>
                        </div>
                      )}

                      {/* Action Button */}
                      {isFriend ? (
                        <div className="w-full py-2 text-center text-[10px] font-black text-emerald-600 bg-emerald-50 rounded-xl border border-emerald-100">
                          <UserCheck className="h-3 w-3 inline mr-1" /> Connected
                        </div>
                      ) : isPublic ? (
                        isFollowing ? (
                          <button
                            onClick={() => unfollowUser(exp.id)}
                            className="w-full py-2 text-[10px] font-black text-zinc-600 bg-zinc-50 rounded-xl border border-zinc-200 hover:bg-zinc-100 transition-colors flex items-center justify-center gap-1"
                          >
                            <UserCheck className="h-3 w-3" /> Following
                          </button>
                        ) : (
                          <button
                            onClick={() => followUser(exp.id)}
                            className="w-full py-2 text-[10px] font-black text-white bg-zinc-950 rounded-xl hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1"
                          >
                            <UserPlus className="h-3 w-3 text-brand-gold" /> Follow
                          </button>
                        )
                      ) : (
                        isPending ? (
                          <div className="w-full py-2 text-center text-[10px] font-black text-zinc-400 bg-zinc-50 rounded-xl border border-zinc-200">
                            Request Sent
                          </div>
                        ) : (
                          <button
                            onClick={() => sendFriendRequest(exp.id)}
                            className="w-full py-2 text-[10px] font-black text-white bg-zinc-950 rounded-xl hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1"
                          >
                            <UserPlus className="h-3 w-3 text-brand-gold" /> Send Request
                          </button>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
