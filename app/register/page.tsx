'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
import { ArrowRight, ArrowLeft, Globe, AlertCircle, Eye, EyeOff, Smartphone, Camera } from 'lucide-react';
import logoImg from '../../assets/WanderFlow_Logo.png';

export default function Register() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Form Fields
  // Step 1: Core Credentials
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Step 2: Personal Details
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState(21);
  const [gender, setGender] = useState('Male');
  const [mobile, setMobile] = useState('');
  const [avatarIndex, setAvatarIndex] = useState(0);

  const mockAvatars = [
    { label: 'Nomad', emoji: '🧭', bg: 'bg-amber-50 border-amber-200 text-amber-600' },
    { label: 'Hiker', emoji: '⛰️', bg: 'bg-emerald-50 border-emerald-200 text-emerald-600' },
    { label: 'Climber', emoji: '🧗', bg: 'bg-sky-50 border-sky-200 text-sky-600' },
    { label: 'Diver', emoji: '🤿', bg: 'bg-rose-50 border-rose-200 text-rose-600' },
  ];

  // Step 3: Travel Styles & Security
  const [preferredTravel, setPreferredTravel] = useState<'domestic' | 'international'>('international');
  const [country, setCountry] = useState('');
  const [travelWithStrangers, setTravelWithStrangers] = useState(true);
  const [travelWithOppositeGender, setTravelWithOppositeGender] = useState(true);
  const [accountType, setAccountType] = useState<'public' | 'private'>('public');

  // Step 4: Social & Bio
  const [instagram, setInstagram] = useState('');
  const [twitter, setTwitter] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [bio, setBio] = useState('');
  const [travelStyle, setTravelStyle] = useState<'solo' | 'group' | 'friends' | 'family'>('solo');
  const [pacing, setPacing] = useState<'Chill' | 'Moderate' | 'Chaos Mode'>('Moderate');

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1 && (!username || !email || !password)) {
      setErrorMsg('Please fill in all fields.');
      return;
    }
    if (step === 1 && password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (step === 2 && (!firstName || !lastName || !mobile)) {
      setErrorMsg('Please fill in First Name, Last Name and Mobile.');
      return;
    }
    if (step === 3 && !country) {
      setErrorMsg('Please enter your country.');
      return;
    }
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setErrorMsg('');
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      // 1. Sign up with email + password
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            full_name: `${firstName} ${lastName}`.trim(),
            avatar_url: mockAvatars[avatarIndex].emoji,
            age,
          }
        }
      });

      if (signUpError) {
        setErrorMsg(signUpError.message);
        setSubmitting(false);
        return;
      }

      if (data.user) {
        // 2. Give trigger time to create initial profile row
        await new Promise(resolve => setTimeout(resolve, 800));

        // 3. Upsert profile with all collected fields (guarantees profile creation)
        const { error: updateError } = await supabase
          .from('profiles')
          .upsert({
            id: data.user.id,
            username,
            full_name: `${firstName} ${lastName}`.trim(),
            first_name: firstName,
            middle_name: middleName,
            last_name: lastName,
            age,
            gender,
            mobile,
            avatar_url: mockAvatars[avatarIndex].emoji,
            preferred_travel: preferredTravel,
            country,
            travel_with_strangers: travelWithStrangers,
            travel_with_opposite_gender: travelWithOppositeGender,
            account_type: accountType,
            social_links: { instagram, twitter, linkedin },
            bio: bio || 'New to WanderFlow. Ready to explore!',
            travel_style: travelStyle,
            pacing,
            interests: ['Adventure', 'Travel'],
          }, { onConflict: 'id' });

        if (updateError) {
          console.error('Profile update/insert error:', updateError);
          setErrorMsg(updateError.message);
          setSubmitting(false);
          return;
        }

        router.push('/dashboard');
      }
    } catch {
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };


  const stepPercent = (step / 4) * 100;

  return (
    <main className="min-h-screen py-16 px-4 bg-zinc-50/50 flex flex-col justify-center items-center relative overflow-hidden">
      
      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-brand-gold/5 blur-[90px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-brand-gold/5 blur-[90px] pointer-events-none" />

      {/* Brand logo link */}
      <Link href="/" className="flex items-center gap-3 select-none mb-6">
        <div className="h-8 w-8 relative flex-shrink-0 border border-brand-gold/40 rounded-full overflow-hidden shadow-sm">
          <Image src={logoImg} alt="WanderFlow Logo" fill className="object-contain" />
        </div>
        <div className="text-left">
          <span className="text-sm font-black uppercase tracking-tight font-gaming text-zinc-950 block leading-none">
            WanderFlow
          </span>
          <span className="text-[8px] text-brand-gold font-bold uppercase tracking-widest block mt-0.5">
            Raid AI
          </span>
        </div>
      </Link>

      <div className="w-full max-w-xl bg-white border border-zinc-200 p-8 rounded-3xl shadow-premium space-y-6 relative z-10 hover:border-brand-gold/30 transition-all duration-300">
        
        {/* Step Progress HUD */}
        <div>
          <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
            <span>Onboarding Stage {step} of 4</span>
            <span>{Math.round(stepPercent)}% Synchronized</span>
          </div>
          <div className="w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden">
            <div
              style={{ width: `${stepPercent}%` }}
              className="bg-brand-gold h-full rounded-full transition-all duration-500"
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Error message */}
          {errorMsg && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {errorMsg}
            </div>
          )}
          
          {/* STEP 1: Core Credentials */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="space-y-1">
                <h3 className="text-base font-extrabold uppercase tracking-tight text-zinc-950">Stage 1: Core Credentials</h3>
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Configure your authentication locks</p>
              </div>

              <div className="space-y-3.5 pt-1">
                <div className="space-y-1.5">
                  <label htmlFor="register-username-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Create Unique Username
                  </label>
                  <input
                    type="text"
                    id="register-username-input"
                    required
                    placeholder="e.g. travel_ranger"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-xs font-semibold placeholder-zinc-400 outline-none focus:border-brand-gold transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="register-email-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Secure Email Address
                  </label>
                  <input
                    type="email"
                    id="register-email-input"
                    required
                    placeholder="explorer@wandersquad.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-xs font-semibold placeholder-zinc-400 outline-none focus:border-brand-gold transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="register-password-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Create Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="register-password-input"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 pr-10 text-xs font-semibold placeholder-zinc-400 outline-none focus:border-brand-gold transition-all"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Profile Portfolio */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="space-y-1">
                <h3 className="text-base font-extrabold uppercase tracking-tight text-zinc-950">Stage 2: Personal Portfolio</h3>
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Configure your profile details</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="register-firstname-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">First Name</label>
                  <input
                    type="text"
                    id="register-firstname-input"
                    required
                    placeholder="John"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold placeholder-zinc-400 outline-none focus:border-brand-gold transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="register-middlename-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Middle Name</label>
                  <input
                    type="text"
                    id="register-middlename-input"
                    placeholder="Alan"
                    value={middleName}
                    onChange={(e) => setMiddleName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold placeholder-zinc-400 outline-none focus:border-brand-gold transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="register-lastname-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Last Name</label>
                  <input
                    type="text"
                    id="register-lastname-input"
                    required
                    placeholder="Doe"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold placeholder-zinc-400 outline-none focus:border-brand-gold transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="register-gender-select" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Gender</label>
                  <select
                    id="register-gender-select"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold outline-none focus:border-brand-gold transition-all"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Non-binary</option>
                    <option>Prefer not to say</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="register-mobile-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Mobile Number</label>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <input
                      type="tel"
                      id="register-mobile-input"
                      required
                      placeholder="+1 (555) 019-2831"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-3 py-2.5 text-xs font-semibold placeholder-zinc-400 outline-none focus:border-brand-gold transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-zinc-450">
                    <label htmlFor="register-age-slider">Age Level</label>
                    <span className="text-brand-gold font-extrabold">{age} Years Old</span>
                  </div>
                  <input
                    type="range"
                    id="register-age-slider"
                    min="18"
                    max="60"
                    value={age}
                    onChange={(e) => setAge(parseInt(e.target.value))}
                    className="w-full h-1 bg-zinc-150 rounded-lg appearance-none cursor-pointer accent-brand-gold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450 flex items-center gap-1">
                    <Camera className="h-3.5 w-3.5 text-brand-gold" /> Choose Explorer Avatar Icon
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {mockAvatars.map((item, idx) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setAvatarIndex(idx)}
                        className={`py-1.5 text-center text-lg rounded-xl border transition-all ${
                          avatarIndex === idx
                            ? `${item.bg} ring-2 ring-brand-gold scale-105 shadow-sm`
                            : 'border-zinc-200 bg-white text-zinc-400 hover:bg-zinc-50'
                        }`}
                      >
                        {item.emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Travel Styles & Security parameters */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="space-y-1">
                <h3 className="text-base font-extrabold uppercase tracking-tight text-zinc-950">Stage 3: Travel Tactics & Security</h3>
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Configure limits and profile filters</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Preferred Route Scope</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={preferredTravel === 'domestic'}
                      onClick={() => setPreferredTravel('domestic')}
                      className={`py-2 text-center text-xxs font-extrabold uppercase tracking-wider rounded-xl border transition-all ${
                        preferredTravel === 'domestic'
                          ? 'border-brand-gold bg-brand-gold/10 text-brand-gold-dark shadow-sm'
                          : 'border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-50'
                      }`}
                    >
                      Domestic
                    </button>
                    <button
                      type="button"
                      aria-pressed={preferredTravel === 'international'}
                      onClick={() => setPreferredTravel('international')}
                      className={`py-2 text-center text-xxs font-extrabold uppercase tracking-wider rounded-xl border transition-all ${
                        preferredTravel === 'international'
                          ? 'border-brand-gold bg-brand-gold/10 text-brand-gold-dark shadow-sm'
                          : 'border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-50'
                      }`}
                    >
                      International
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="register-country-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Origin Country</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <input
                      type="text"
                      id="register-country-input"
                      required
                      placeholder="e.g. United States"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-3 py-2 text-xs font-semibold placeholder-zinc-400 outline-none focus:border-brand-gold transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Toggles and Swapping settings */}
              <div className="space-y-3 bg-zinc-50 p-4 rounded-2xl border border-zinc-150">
                
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-extrabold text-black block">Travel with Strangers</span>
                    <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Open to discover stranger groups</span>
                  </div>
                  <button
                    type="button"
                    aria-pressed={travelWithStrangers}
                    aria-label="Travel with Strangers toggle"
                    onClick={() => setTravelWithStrangers(!travelWithStrangers)}
                    className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${
                      travelWithStrangers ? 'bg-zinc-950' : 'bg-zinc-200'
                    }`}
                  >
                    <div className={`h-4.5 w-4.5 bg-white rounded-full absolute top-0.75 transition-all shadow-sm ${
                      travelWithStrangers ? 'left-5.75' : 'left-0.75'
                    }`} />
                  </button>
                </div>

                <div className="h-[1px] bg-zinc-200" />

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-extrabold text-black block">Travel with Opposite Genders</span>
                    <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Join matches containing opposite genders</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTravelWithOppositeGender(!travelWithOppositeGender)}
                    className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${
                      travelWithOppositeGender ? 'bg-zinc-900' : 'bg-zinc-200'
                    }`}
                  >
                    <div className={`h-4.5 w-4.5 bg-white rounded-full absolute top-0.75 transition-all shadow-sm ${
                      travelWithOppositeGender ? 'left-5.75' : 'left-0.75'
                    }`} />
                  </button>
                </div>

                <div className="h-[1px] bg-zinc-200" />

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-extrabold text-black block">Privacy Settings</span>
                    <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
                      {accountType === 'public' ? 'Public (Allows Direct Follows)' : 'Private (Requires Friend Requests)'}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAccountType('public')}
                      className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-lg border transition-all ${
                        accountType === 'public'
                          ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm'
                          : 'border-zinc-250 bg-white text-zinc-500 hover:bg-zinc-50'
                      }`}
                    >
                      Public
                    </button>
                    <button
                      type="button"
                      onClick={() => setAccountType('private')}
                      className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-lg border transition-all ${
                        accountType === 'private'
                          ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm'
                          : 'border-zinc-250 bg-white text-zinc-500 hover:bg-zinc-50'
                      }`}
                    >
                      Private
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* STEP 4: Social handles & bio */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="space-y-1">
                <h3 className="text-base font-extrabold uppercase tracking-tight text-zinc-950">Stage 4: Social Dossier</h3>
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Connect profiles and specify travel pacing</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label htmlFor="register-instagram-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Instagram handle</label>
                  <input
                    type="text"
                    id="register-instagram-input"
                    placeholder="@username"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-brand-gold transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="register-twitter-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Twitter/X handle</label>
                  <input
                    type="text"
                    id="register-twitter-input"
                    placeholder="@username"
                    value={twitter}
                    onChange={(e) => setTwitter(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-brand-gold transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="register-linkedin-input" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">LinkedIn handle</label>
                  <input
                    type="text"
                    id="register-linkedin-input"
                    placeholder="in/username"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-brand-gold transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="register-travelstyle-select" className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Preferred Group Category</label>
                  <select
                    id="register-travelstyle-select"
                    value={travelStyle}
                    onChange={(e) => setTravelStyle(e.target.value as 'solo' | 'group' | 'friends' | 'family')}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold outline-none focus:border-brand-gold transition-all"
                  >
                    <option value="solo">Solo Travel Mode</option>
                    <option value="group">Stranger Squad</option>
                    <option value="friends">Friend party</option>
                    <option value="family">Family crew</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Pacing Style</label>
                  <select
                    value={pacing}
                    onChange={(e) => setPacing(e.target.value as 'Chill' | 'Moderate' | 'Chaos Mode')}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold outline-none focus:border-brand-gold transition-all"
                  >
                    <option value="Chill">Chill (Relaxed / Lounging)</option>
                    <option value="Moderate">Moderate (Active Walking)</option>
                    <option value="Chaos Mode">Chaos Mode (Endless Hikes & Raves)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-450">Explorer Bio Summary</label>
                <textarea
                  placeholder="Tell your squad what kind of explorer campaigns you seek..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={2}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold outline-none focus:border-brand-gold transition-all resize-none"
                />
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4 mt-8 pt-4 border-t border-zinc-150">
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 py-3 border border-zinc-200 rounded-xl text-xxs font-bold uppercase tracking-wider bg-white text-zinc-700 hover:bg-zinc-50 transition-colors flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back Stage
              </button>
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={
                  (step === 1 && (!username || !email || !password)) ||
                  (step === 2 && (!firstName || !lastName || !mobile)) ||
                  (step === 3 && !country)
                }
                className="flex-1 py-3 bg-zinc-900 border border-zinc-900 text-white rounded-xl text-xxs font-bold uppercase tracking-wider hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                Next Stage <ArrowRight className="h-3.5 w-3.5 text-brand-gold" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 bg-zinc-900 border border-zinc-900 text-white rounded-xl text-xxs font-bold uppercase tracking-wider hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {submitting ? (
                  <><div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating Account...</>
                ) : (
                  <>Launch Profile <ArrowRight className="h-3.5 w-3.5 text-brand-gold" /></>
                )}
              </button>
            )}
          </div>
        </form>

        <div className="text-center pt-4 border-t border-zinc-100">
          <p className="text-xxs font-bold text-zinc-400 uppercase tracking-wide">
            Already configured character?{' '}
            <Link href="/login" className="text-brand-gold hover:text-brand-gold-dark transition-colors font-extrabold underline ml-1">
              Authenticate here
            </Link>
          </p>
        </div>
      </div>

    </main>
  );
}
