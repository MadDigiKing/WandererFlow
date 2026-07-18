'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Compass, Map, Compass as CompassIcon, ClipboardList, DollarSign, Package, ListOrdered, Code } from 'lucide-react';

export default function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);

  const seasonalSlides = [
    {
      name: 'Kyoto',
      season: 'Autumn Raid',
      country: 'Japan',
      img: '/images/kyoto.png',
      desc: 'Experience the ancient capital enveloped in brilliant red maple leaves and soft golden sunlight.',
      badge: 'Highest Autumn Vibe'
    },
    {
      name: 'Ibiza',
      season: 'Summer Expedition',
      country: 'Spain',
      img: '/images/ibiza.png',
      desc: 'Raid turquoise Mediterranean beach coves, coastal sea caves, and sunset yacht clubs.',
      badge: 'Highest Summer Vibe'
    },
    {
      name: 'Reykjavik',
      season: 'Winter Quest',
      country: 'Iceland',
      img: '/images/reykjavik.png',
      desc: 'Watch the green aurora borealis dance over glass cabins, steaming hot springs, and glacier peaks.',
      badge: 'Highest Winter Vibe'
    },
    {
      name: 'Bali',
      season: 'Spring Sanctuary',
      country: 'Indonesia',
      img: '/images/bali.png',
      desc: 'Explore Ubud’s mist-veiled rice terraces, tropical valleys, and local craft marketplaces.',
      badge: 'Highest Spring Vibe'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="text-zinc-900 bg-white min-h-screen relative overflow-hidden">
      
      {/* Animated Shifting Background Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-gold/5 blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-brand-gold/5 blur-[150px] pointer-events-none animate-pulse-slow" />

      {/* Seasonal Carousel Poster Dashboard */}
      <section className="max-w-5xl mx-auto px-4 mt-4 z-10 relative">
        <div className="relative h-[280px] sm:h-[360px] md:h-[420px] w-full rounded-3xl overflow-hidden border border-zinc-200 shadow-premium group">
          
          {/* Active slide rendering */}
          {seasonalSlides.map((slide, idx) => {
            const isActive = idx === activeSlide;
            return (
              <div
                key={slide.name}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              >
                {/* Background Image */}
                <Image
                  src={slide.img}
                  alt={slide.name}
                  fill
                  className="object-cover w-full h-full brightness-[0.6] group-hover:scale-[1.01] transition-transform duration-[6s]"
                />

                {/* Content Overlay */}
                <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-12 space-y-3 bg-gradient-to-t from-black/80 via-black/20 to-transparent">
                  <div className="space-y-1.5 animate-in fade-in slide-in-from-bottom-3 duration-500">
                    <span className="inline-block bg-brand-gold text-zinc-950 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-sm">
                      ✦ {slide.badge}
                    </span>
                    <h3 className="text-2xl md:text-4xl font-extrabold uppercase tracking-tight text-white leading-tight">
                      {slide.name} <span className="text-brand-gold">In {slide.season}</span>
                    </h3>
                    <p className="text-xs md:text-sm text-zinc-300 max-w-xl font-semibold leading-relaxed">
                      {slide.desc}
                    </p>
                  </div>

                  <div className="pt-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <Link
                      href={`/budget?dest=${slide.name}`}
                      className="px-5 py-2.5 bg-white border border-white text-zinc-950 text-xxs uppercase tracking-wider font-extrabold rounded-xl hover:bg-brand-gold hover:border-brand-gold transition-colors inline-flex items-center gap-1.5 shadow-md"
                    >
                      Plan Seasonal Route <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Left/Right Slider Manual Arrows */}
          <button
            onClick={() => setActiveSlide((prev) => (prev === 0 ? 3 : prev - 1))}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full border border-white/20 bg-black/40 backdrop-blur-sm text-white flex items-center justify-center hover:bg-white hover:text-black transition-all opacity-0 group-hover:opacity-100"
          >
            ←
          </button>
          <button
            onClick={() => setActiveSlide((prev) => (prev + 1) % 4)}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full border border-white/20 bg-black/40 backdrop-blur-sm text-white flex items-center justify-center hover:bg-white hover:text-black transition-all opacity-0 group-hover:opacity-100"
          >
            →
          </button>

          {/* Slide Indicator Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {seasonalSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSlide(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeSlide ? 'w-6 bg-brand-gold' : 'w-1.5 bg-white/40'
                }`}
              />
            ))}
          </div>

        </div>
      </section>
      
      {/* Animated Shifting Background Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-gold/5 blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-brand-gold/5 blur-[150px] pointer-events-none animate-pulse-slow" />

      {/* Hero Section */}
      <section className="py-16 md:py-24 px-4 md:px-8 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 items-center relative z-10 bg-[radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:24px_24px] rounded-[32px] border border-zinc-100/80 bg-white/20 backdrop-blur-[2px] shadow-sm my-6">
        <div className="md:col-span-7 space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
          <div className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-sm border border-brand-gold/30 px-3.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider text-brand-gold-dark shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            WanderFlow Core Active
          </div>
          
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.1] text-zinc-950">
            Choose Your Destination.<br/>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-zinc-950 via-brand-gold-dark to-zinc-950 font-medium">
              Discover Your Squad.
            </span>
          </h2>
          
          <p className="text-xs md:text-sm text-zinc-500 leading-relaxed max-w-xl font-semibold">
            Welcome to the WanderFlow AI portal. Here, we calculate travel loadouts, match stranger chemistry, and compile day-wise campaign maps. Tap below to configure your profile parameters.
          </p>

          {/* Action Grid (Main Menu Options) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md pt-2">
            <Link href="/budget" className="p-5 bg-zinc-950 border border-zinc-900 text-white rounded-2xl shadow-premium hover:-translate-y-1 hover:shadow-gold-glow transition-all duration-300 group flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="space-y-1.5 z-10">
                <span className="text-[9px] font-black text-brand-gold uppercase tracking-wider">Campaign Module</span>
                <h3 className="text-sm font-black uppercase text-white leading-tight">1. Budget Planner</h3>
              </div>
              <div className="flex items-center justify-between z-10 w-full pt-4">
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Initialize Route</span>
                <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-brand-gold group-hover:text-zinc-950 transition-colors">
                  <ArrowRight className="h-3.5 w-3.5 text-white group-hover:text-zinc-950 transition-colors" />
                </div>
              </div>
              <div className="absolute right-[-15px] bottom-[-15px] opacity-5 group-hover:opacity-10 transition-opacity">
                <CompassIcon className="h-24 w-24 text-white animate-spin-slow" />
              </div>
            </Link>

            <Link href="/suggestions" className="p-5 bg-white border border-zinc-200 text-zinc-950 rounded-2xl shadow-premium hover:-translate-y-1 hover:shadow-gold-glow hover:border-brand-gold/60 transition-all duration-300 group flex flex-col justify-between h-32 relative overflow-hidden">
              <div className="space-y-1.5 z-10">
                <span className="text-[9px] font-black text-zinc-400 uppercase tracking-wider">Quest Logs</span>
                <h3 className="text-sm font-black uppercase text-black leading-tight">2. Suggested Realms</h3>
              </div>
              <div className="flex items-center justify-between z-10 w-full pt-4">
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Explore Curations</span>
                <div className="h-7 w-7 rounded-full bg-zinc-50 border border-zinc-150 flex items-center justify-center group-hover:bg-zinc-950 group-hover:text-white transition-colors">
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-950 group-hover:text-white transition-colors" />
                </div>
              </div>
              <div className="absolute right-[-15px] bottom-[-15px] opacity-5 group-hover:opacity-10 transition-opacity">
                <Map className="h-24 w-24 text-zinc-900" />
              </div>
            </Link>
          </div>
        </div>

        {/* Character Card / HUD Panel with Moving Radar waves */}
        <div className="md:col-span-5 relative w-full h-[320px] md:h-[360px] flex items-center justify-center animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="absolute inset-0 border border-brand-gold/15 rounded-full animate-ping opacity-20 pointer-events-none scale-75" />
          
          <div className="w-11/12 bg-white/70 backdrop-blur-md border border-zinc-200/90 p-6 rounded-3xl shadow-premium-lg space-y-4 hover:border-brand-gold/50 hover:shadow-gold-glow transition-all duration-300 animate-float-slow z-10">
            
            {/* Header */}
            <div className="flex justify-between items-center pb-3 border-b border-zinc-150">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-gold animate-ping" />
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">Lobby Sync Complete</span>
              </div>
              <span className="bg-brand-gold/10 text-brand-gold-dark text-[8px] font-black px-2 py-0.5 rounded border border-brand-gold/20 tracking-wider">
                Active Match
              </span>
            </div>

            {/* RPG Character stats block with pulsing loading effects */}
            <div className="space-y-3">
              <div className="flex items-center gap-3.5 p-3 bg-white/90 border border-zinc-150 rounded-2xl shadow-sm hover:border-brand-gold/30 hover:-translate-y-0.5 transition-all">
                <div className="h-9.5 w-9.5 rounded-xl border border-brand-gold bg-zinc-950 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                  C
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <h4 className="text-[10px] font-extrabold uppercase text-black leading-none">Cyber Nomad Class</h4>
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">Level 8</span>
                  </div>
                  <div className="w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden mt-2 border border-zinc-200/50">
                    <div className="bg-gradient-to-r from-brand-gold to-brand-gold-dark h-full rounded-full w-4/5 animate-pulse" />
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3.5 p-3 bg-white/90 border border-zinc-150 rounded-2xl shadow-sm hover:border-brand-gold/30 hover:-translate-y-0.5 transition-all">
                <div className="h-9.5 w-9.5 rounded-xl border border-zinc-200 bg-white text-zinc-950 flex items-center justify-center font-bold text-sm shadow-sm">
                  Z
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <h4 className="text-[10px] font-extrabold uppercase text-black leading-none">Zen Wanderer Class</h4>
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">Level 9</span>
                  </div>
                  <div className="w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden mt-2 border border-zinc-200/50">
                    <div className="bg-gradient-to-r from-brand-gold to-brand-gold-dark h-full rounded-full w-[90%] animate-pulse" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-zinc-50/85 border border-zinc-150 p-3 rounded-2xl text-xxs font-bold text-zinc-500 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Map className="h-3.5 w-3.5 text-brand-gold animate-bounce" />
                <span>Deploying Destination: <strong className="text-black uppercase">Tokyo, JP</strong></span>
              </div>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>

          </div>
        </div>
      </section>

      {/* Hackathon Showcase Title, Overview, and Feature Cards */}
      <section className="py-20 border-t border-zinc-150/60 bg-zinc-50/20 relative z-10">
        <div className="max-w-5xl mx-auto space-y-16 px-4">
          
          {/* Badge & Title Card */}
          <div className="bg-white border border-zinc-200 p-8 rounded-3xl shadow-premium text-center space-y-3 relative overflow-hidden max-w-3xl mx-auto">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-gold/5 rounded-full blur-2xl" />
            <div className="inline-flex items-center gap-2 bg-brand-gold/10 border border-brand-gold/30 px-3.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider text-brand-gold-dark shadow-sm">
              🚀 Project Tag: PS-04
            </div>
            <h3 className="text-xl md:text-2xl font-black uppercase text-black">WanderFlow Travel Intelligence</h3>
            <p className="text-xs text-zinc-500 font-semibold leading-relaxed max-w-xl mx-auto">
              AI-Powered Travel Intelligence Platform for Group Route Sync & Itinerary Coordination.
            </p>
          </div>

          {/* Overview */}
          <div className="bg-white border border-zinc-200 p-8 rounded-3xl shadow-premium grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="text-[9px] font-black uppercase text-brand-gold tracking-widest block">Project Overview</span>
              <h4 className="text-lg font-black uppercase text-black">Why Trip Planning is Hard</h4>
              <p className="text-[11px] text-zinc-500 leading-relaxed font-semibold">
                Coordinating travel plans involves juggling endless browser tabs, manual currency conversion, fragmented packing lists, and conflicting pacing preferences. The complexity spikes when trying to align budgets, chemistry, and safety for a group of distinct travelers.
              </p>
            </div>
            <div className="space-y-4 border-l border-zinc-100 pl-0 md:pl-8">
              <span className="text-[9px] font-black uppercase text-brand-gold tracking-widest block">The AI Solution</span>
              <h4 className="text-lg font-black uppercase text-black">WanderFlow consensus Engine</h4>
              <p className="text-[11px] text-zinc-500 leading-relaxed font-semibold">
                WanderFlow acts as a single AI consensus module. It ingests user country profiles, paces preferences (from Chill to Chaos Mode), maps day-wise group itineraries, lists custom packing loadouts, and organizes secure squad matching.
              </p>
            </div>
          </div>

          {/* 4 Feature Cards */}
          <div className="space-y-6">
            <div className="text-center space-y-1">
              <span className="text-[9px] font-black uppercase text-brand-gold tracking-widest block">Core Capabilities</span>
              <h3 className="text-xl font-black text-black uppercase">4 Core Features</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: 'Destination Suggestions',
                  desc: 'Recommends local and global tourist spots filtered by traveler origin and style preferences.',
                  icon: <Compass className="h-5 w-5 text-brand-gold" />
                },
                {
                  title: 'Day-wise Itinerary',
                  desc: 'Generates custom day plans, activity lists, maps, time blocks, and notes.',
                  icon: <ClipboardList className="h-5 w-5 text-brand-gold" />
                },
                {
                  title: 'Budget Estimate',
                  desc: 'Estimates daily budget caps, parses lodging/food cost levels, and divides expenses.',
                  icon: <DollarSign className="h-5 w-5 text-brand-gold" />
                },
                {
                  title: 'Packing Checklist',
                  desc: 'Assembles custom equipment lists based on destination and seasonal factors.',
                  icon: <Package className="h-5 w-5 text-brand-gold" />
                }
              ].map((feat, idx) => (
                <div key={idx} className="bg-white border border-zinc-200/90 p-6 rounded-2xl shadow-premium relative hover:border-brand-gold/50 hover:shadow-gold-glow hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between min-h-[190px] overflow-hidden">
                  <div className="space-y-4">
                    <div className="h-9 w-9 rounded-xl bg-zinc-950 text-white flex items-center justify-center shadow-md group-hover:bg-brand-gold transition-colors duration-300">
                      {feat.icon}
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-[11px] font-black text-black uppercase tracking-wider group-hover:text-brand-gold-dark transition-colors">{feat.title}</h4>
                      <p className="text-[10px] text-zinc-500 font-semibold leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6 Deliverables & Tech Stack */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* 6 Deliverables */}
            <div className="md:col-span-7 bg-white border border-zinc-200 p-6 rounded-3xl shadow-premium space-y-4">
              <h4 className="text-xs font-black uppercase text-brand-gold tracking-wider flex items-center gap-2">
                <ListOrdered className="h-4 w-4" /> 6 Mandatory Deliverables
              </h4>
              <div className="space-y-3 text-xs">
                {[
                  { title: 'Input Form', desc: 'Ingests user profile, destination preferences, dates, and pacing style.' },
                  { title: 'AI Module', desc: 'Consolidates group constraints, country matching, and API telemetry.' },
                  { title: 'Itinerary Page', desc: 'Generates structured day-wise schedules, time blocks, and activities.' },
                  { title: 'Cost Table', desc: 'Displays categorized expenses, daily budgets, and payment split balances.' },
                  { title: 'Packing List', desc: 'Auto-generates seasonal gear and essential travel documents.' },
                  { title: 'Export Tool', desc: 'Allows one-click sharing, lobby code copying, and sync options.' }
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-3 items-start p-2.5 bg-zinc-50 border border-zinc-150 rounded-xl">
                    <span className="h-6 w-6 rounded-lg bg-zinc-950 text-white flex items-center justify-center font-black text-[10px] flex-shrink-0">
                      0{idx + 1}
                    </span>
                    <div>
                      <h5 className="text-[10px] font-black uppercase text-zinc-900 leading-none mb-1">{item.title}</h5>
                      <p className="text-[9px] text-zinc-400 font-semibold leading-normal">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tech Stack Tags */}
            <div className="md:col-span-5 bg-white border border-zinc-200 p-6 rounded-3xl shadow-premium space-y-4">
              <h4 className="text-xs font-black uppercase text-brand-gold tracking-wider flex items-center gap-2">
                <Code className="h-4 w-4" /> Built With (Tech Stack)
              </h4>
              <p className="text-[10px] text-zinc-400 font-semibold leading-relaxed">
                Core technologies and integrated developer frameworks powering the WanderFlow intelligence engine:
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  { name: 'Gemini API', bg: 'bg-blue-50 text-blue-600 border-blue-200' },
                  { name: 'LangChain', bg: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
                  { name: 'FastAPI', bg: 'bg-teal-50 text-teal-600 border-teal-200' },
                  { name: 'Next.js', bg: 'bg-zinc-100 text-zinc-800 border-zinc-350' },
                  { name: 'Supabase DB', bg: 'bg-green-50 text-green-600 border-green-200' },
                  { name: 'TailwindCSS', bg: 'bg-sky-50 text-sky-600 border-sky-200' }
                ].map(tech => (
                  <span key={tech.name} className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-lg border ${tech.bg}`}>
                    {tech.name}
                  </span>
                ))}
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Suggested Realms */}
      <section className="py-20 border-t border-zinc-100 bg-white relative z-10">
        <div className="max-w-6xl mx-auto space-y-12 px-4">
          <div className="text-center space-y-2">
            <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight text-black">Explore Suggested Realms</h3>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Hot Stranger Match Lobbies</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Kyoto', country: 'Japan', match: 98, img: '/images/kyoto.png', desc: 'Autumn temples & bamboo trails' },
              { name: 'Reykjavik', country: 'Iceland', match: 95, img: '/images/reykjavik.png', desc: 'Northern lights & cold craters' },
              { name: 'Ibiza', country: 'Spain', match: 92, img: '/images/ibiza.png', desc: 'Turquoise coves & yacht parties' },
              { name: 'Bali', country: 'Indonesia', match: 89, img: '/images/bali.png', desc: 'Rice terraces & coastal clubs' },
            ].map((place) => (
              <div
                key={place.name}
                className="bg-white border border-zinc-200 rounded-3xl overflow-hidden shadow-premium hover:border-brand-gold hover:shadow-gold-glow hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="relative h-44 w-full overflow-hidden bg-zinc-100">
                  <Image
                    src={place.img}
                    alt={place.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-zinc-950/85 backdrop-blur-sm text-brand-gold border border-zinc-800 text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm">
                    {place.match}% Match
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h4 className="text-sm font-extrabold uppercase text-black">{place.name}</h4>
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block">{place.country}</span>
                    <p className="text-xxs text-zinc-500 font-semibold leading-relaxed pt-1.5">{place.desc}</p>
                  </div>

                  <div className="pt-4 mt-2">
                    <Link
                      href={`/create?destination=${encodeURIComponent(place.name)}&country=${encodeURIComponent(place.country)}`}
                      className="w-full py-2.5 bg-zinc-900 border border-zinc-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1 group/btn"
                    >
                      Plan Route <ArrowRight className="h-3 w-3 text-brand-gold group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
