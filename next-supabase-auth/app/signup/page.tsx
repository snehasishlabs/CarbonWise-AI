'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '../../lib/supabase/client';
import { Leaf, UserPlus, Mail, Lock, User, ShieldAlert, ArrowLeft, Loader } from 'lucide-react';

/**
 * Clean registration page component matching current branding palettes.
 */
export default function SignUpPage() {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (password.length < 8) {
      setErrorMsg('For your protection, passwords must contain at least 8 alphanumeric characters.');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
          emailRedirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        // If automatic email confirmations are required by Supabase configurations:
        setSuccessMsg(
          'Registration request processed! Check your email inbox to activate your credentials.'
        );
        setEmail('');
        setPassword('');
        setName('');
      }
    } catch (err) {
      setErrorMsg('A system error occurred. Please test your configurations and try again.');
      setLoading(false);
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
          Establish an Account
        </h2>
        <p className="mt-2 text-xs text-[#5C6B61] uppercase tracking-widest font-mono font-medium">
          Start carbon mitigation audits today
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-gray-150 shadow-sm rounded-3xl sm:px-10">
          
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

          <form onSubmit={handleSignUp} className="space-y-5">
            <div>
              <label htmlFor="name" className="block text-xs font-bold font-mono uppercase tracking-wider text-[#8A9A8F]">
                Full Name
              </label>
              <div className="mt-1.5 relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#8A9A8F]">
                  <User className="h-4 w-4" />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  disabled={loading}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="block w-full pl-11 pr-4 py-3 bg-[#F9F8F4] border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#5A7D66] focus:border-[#5A7D66]"
                />
              </div>
            </div>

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
              <label htmlFor="password" className="block text-xs font-bold font-mono uppercase tracking-wider text-[#8A9A8F]">
                Password
              </label>
              <div className="mt-1.5 relative rounded-full shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#8A9A8F]">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  disabled={loading}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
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
                <UserPlus className="w-4 h-4 text-white" />
              )}
              <span>{loading ? 'Processing...' : 'Register Credentials'}</span>
            </button>
          </form>

          <div className="mt-6 text-center border-t border-[#F0EEE9] pt-5">
            <p className="text-xs text-[#5C6B61]">
              Already have an account?{' '}
              <Link href="/login" className="font-bold text-[#5A7D66] hover:text-[#2D3A32] inline-flex items-center space-x-0.5">
                <ArrowLeft className="w-3" />
                <span>Return to Login</span>
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
