'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
import { ArrowRight, Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';

const orbitalStyles = `
  @keyframes orbit-clockwise {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  @keyframes orbit-counter {
    0% { transform: rotate(360deg); }
    100% { transform: rotate(0deg); }
  }
  @keyframes drift-slow {
    0%, 100% { transform: translateY(0px) scale(1); }
    50% { transform: translateY(-6px) scale(1.03); }
  }
  @keyframes float-tag {
    0%, 100% { transform: translateY(0px); opacity: 0.9; }
    50% { transform: translateY(-4px); opacity: 1; }
  }
  .anim-orbit-cw { animation: orbit-clockwise 20s linear infinite; }
  .anim-orbit-ccw { animation: orbit-counter 16s linear infinite; }
  .anim-drift { animation: drift-slow 6s ease-in-out infinite; }
  .anim-float { animation: float-tag 4s ease-in-out infinite; }
`;

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Check if user is already logged in
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.push('/dashboard');
      }
    });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setErrorMsg(error.message);
      } else {
        router.push('/dashboard');
      }
    } catch {
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen py-16 px-4 bg-zinc-50/50 flex flex-col justify-center items-center relative overflow-hidden">
      <style dangerouslySetInnerHTML={{ __html: orbitalStyles }} />

      {/* Background Blur Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-brand-gold/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-gold/5 blur-[120px] pointer-events-none" />

      {/* Dual Column Card */}
      <div className="w-full max-w-4xl bg-white border border-zinc-200/90 rounded-[32px] shadow-premium-lg overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[560px] relative z-10 hover:border-brand-gold/30 transition-all duration-500">

        {/* Left: Animated Illustration */}
        <div className="md:col-span-5 bg-zinc-950 p-8 flex flex-col justify-between text-white relative overflow-hidden border-r border-zinc-900">
          <div className="absolute top-[-20%] left-[-20%] w-[240px] h-[240px] bg-brand-gold/10 rounded-full blur-[70px] pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[200px] h-[200px] bg-brand-gold/5 rounded-full blur-[60px] pointer-events-none" />

          <div className="space-y-1 z-10">
            <span className="text-[9px] font-black text-brand-gold uppercase tracking-widest block">WanderFlow Explorer Network</span>
            <h2 className="text-xl font-extrabold uppercase tracking-tight text-white leading-tight">
              Synchronize<br />Your Coordinates
            </h2>
          </div>

          {/* Animated orbital illustration */}
          <div className="relative h-52 w-full flex items-center justify-center z-10 anim-drift">
            <div className="absolute h-40 w-40 rounded-full border border-dashed border-zinc-800 anim-orbit-cw flex items-center justify-center">
              <span className="absolute top-0 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-brand-gold shadow-sm" />
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-zinc-500" />
            </div>
            <div className="absolute h-28 w-28 rounded-full border border-zinc-800/80 anim-orbit-ccw flex items-center justify-center">
              <span className="absolute top-1/2 right-0 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-white" />
              <span className="absolute top-1/2 left-0 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-brand-gold/60" />
            </div>
            <div className="h-16 w-16 rounded-full border border-brand-gold/40 bg-zinc-900 flex items-center justify-center animate-pulse shadow-lg">
              <svg className="h-7 w-7 text-brand-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
              </svg>
            </div>
            {/* Floating tags */}
            <div className="absolute -top-2 left-6 bg-zinc-900/90 border border-zinc-800 text-[8px] font-black uppercase px-2.5 py-1 rounded-lg tracking-wider anim-float" style={{ animationDelay: '0s' }}>
              🇯🇵 Tokyo ✓
            </div>
            <div className="absolute bottom-2 right-4 bg-zinc-900/90 border border-zinc-800 text-[8px] font-black uppercase px-2.5 py-1 rounded-lg tracking-wider anim-float" style={{ animationDelay: '2s' }}>
              🇪🇸 Ibiza ✦
            </div>
            <div className="absolute top-1/2 -left-2 bg-zinc-900/90 border border-brand-gold/30 text-[8px] font-black uppercase px-2.5 py-1 rounded-lg tracking-wider text-brand-gold anim-float" style={{ animationDelay: '1s' }}>
              🇮🇸 Reykjavik
            </div>
          </div>

          <div className="space-y-1 z-10">
            <p className="text-[10px] text-zinc-400 leading-relaxed font-medium">
              Connect with fellow travelers worldwide, plan adventures together, and discover new destinations tailored to your journey.
            </p>
            <span className="text-[7px] text-zinc-600 font-bold uppercase tracking-widest block pt-1">
              Verified Connections · AI Logistics · Global Network
            </span>
          </div>
        </div>

        {/* Right: Auth Form */}
        <div className="md:col-span-7 p-8 md:p-10 flex flex-col justify-center space-y-6 bg-white">
          <div className="space-y-1">
            <h2 className="text-2xl font-black tracking-tight text-black">Welcome Back</h2>
            <p className="text-xs font-semibold text-zinc-400">Sign in to access your WanderFlow account</p>
          </div>


          {errorMsg && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email-input" className="block text-xs font-bold text-zinc-700">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type="email"
                  id="login-email-input"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-4 py-3 text-sm font-medium placeholder-zinc-400 outline-none focus:border-brand-gold focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password-input" className="block text-xs font-bold text-zinc-700">Password</label>
                <Link href="/forgot-password" className="text-[10px] text-brand-gold hover:underline font-semibold">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password-input"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-10 py-3 text-sm font-medium placeholder-zinc-400 outline-none focus:border-brand-gold focus:bg-white transition-all"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-zinc-950 text-white rounded-xl text-sm font-bold hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>Sign In <ArrowRight className="h-4 w-4 text-brand-gold" /></>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-zinc-500">
            New to WanderFlow?{' '}
            <Link href="/register" className="text-zinc-900 font-bold hover:text-brand-gold transition-colors">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
