'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '../../lib/supabase/client';
import { Leaf, LogIn, Mail, Lock, ShieldAlert, ArrowRight, Loader } from 'lucide-react';

/**
 * Modern Login component optimized with client-side feedback and clean brand aesthetics.
 */
export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    searchParams.get('auth_error') || searchParams.get('error') || null
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const redirectTarget = searchParams.get('redirect') ?? '/dashboard';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        setSuccessMsg('Authenticated successfully! Entering dashboard...');
        // Let the state set before redirecting smoothly
        setTimeout(() => {
          router.push(redirectTarget);
          router.refresh();
        }, 800);
      }
    } catch (err: any) {
      setErrorMsg('An unexpected connection issue occurred. Please check your networks and retry.');
      setLoading(false);
    }
  };

  const handleMagicLink = async () => {
    if (!email) {
      setErrorMsg('Please specify your email address to receive a secure login link.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${redirectTarget}`,
        },
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg('Check your email! We sent you a secure magic authentication link.');
      }
    } catch (err) {
      setErrorMsg('An unexpected error occurred sending magic link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F8F4] text-[#2D3A32] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans selection:bg-[#E0DED7]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center bg-[#5A7D66] p-3 rounded-full text-white shadow-sm ring-4 ring-[#D6E0D9]">
          <Leaf className="w-6 h-6 fill-current" />
        </div>
        <h2 className="mt-6 text-3xl font-serif font-bold text-gray-800 tracking-tight">
          Welcome back to CarbonWise
        </h2>
        <p className="mt-2 text-xs text-[#5C6B61] uppercase tracking-widest font-mono font-medium">
          Paris Steward Authentication Portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-gray-150 shadow-sm rounded-3xl sm:px-10">
          
          {/* Display notification logs */}
          {errorMsg && (
            <div className="mb-4 p-4 rounded-2xl bg-orange-50 border border-orange-100 text-xs text-[#C2845E] flex items-start space-x-2">
              <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-xs text-[#3E5C48] flex items-start space-x-2">
              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full mt-1.5 animate-ping shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-bold font-mono uppercase tracking-wider text-[#8A9A8F]">
                Email Address
              </label>
              <div className="mt-1.5 relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#8A9A8F]">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  disabled={loading}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="block w-full pl-11 pr-4 py-3 bg-[#F9F8F4] border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#5A7D66] focus:border-[#5A7D66]"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="block text-xs font-bold font-mono uppercase tracking-wider text-[#8A9A8F]">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#5A7D66] hover:text-[#2D3A32]"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="mt-1.5 relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#8A9A8F]">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  disabled={loading}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-11 pr-4 py-3 bg-[#F9F8F4] border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#5A7D66] focus:border-[#5A7D66]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#5A7D66] hover:bg-[#2D3A32] disabled:bg-gray-200 text-white font-bold text-xs uppercase tracking-widest rounded-full transition duration-150 flex items-center justify-center space-x-2 cursor-pointer shadow-sm disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader className="w-4 h-4 animate-spin text-white" />
              ) : (
                <LogIn className="w-4 h-4 text-white" />
              )}
              <span>{loading ? 'Sign In' : 'Sign In With Password'}</span>
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-[#F0EEE9]" />
            </div>
            <div className="relative flex justify-center text-xs font-mono uppercase tracking-wider">
              <span className="bg-white px-3 text-[#8A9A8F] text-[10px] font-bold">Or authenticate via</span>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleMagicLink}
              disabled={loading}
              type="button"
              className="w-full py-3 px-4 bg-white hover:bg-[#F9F8F4] border border-gray-200 text-[#5A7D66] font-bold text-xs uppercase tracking-wider rounded-full transition duration-150 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Request Magic Sign-In Link</span>
            </button>
          </div>

          <div className="mt-6 text-center border-t border-[#F0EEE9] pt-5">
            <p className="text-xs text-[#5C6B61]">
              New to CarbonWise?{' '}
              <Link href="/signup" className="font-bold text-[#5A7D66] hover:text-[#2D3A32] inline-flex items-center space-x-0.5">
                <span>Create an Account</span>
                <ArrowRight className="w-3" />
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
