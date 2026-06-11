'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { createClient } from '../../lib/supabase/client';
import { Leaf, Mail, ShieldAlert, ArrowLeft, Loader, Send } from 'lucide-react';

/**
 * Clean forgot password request interface.
 */
export default function ForgotPasswordPage() {
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/update-password`,
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      setSuccessMsg(
        'If an account matches this email, a secure password update link has been successfully dispatch.'
      );
      setEmail('');
    } catch (err) {
      setErrorMsg('Could not establish link. Verify connections or key registries.');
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
          Recover Credentials
        </h2>
        <p className="mt-2 text-xs text-[#5C6B61] uppercase tracking-widest font-mono font-medium">
          Secure link dispatch center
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
            <div className="mb-4 p-4 rounded-2xl bg-[#F0EEE9] border border-gray-250 text-xs text-[#2D3A32] flex items-start space-x-2">
              <div className="w-2.5 h-2.5 bg-[#5A7D66] rounded-full mt-1.5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleResetRequest} className="space-y-5">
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#5A7D66] hover:bg-[#2D3A32] disabled:bg-gray-200 text-white font-bold text-xs uppercase tracking-widest rounded-full transition duration-150 flex items-center justify-center space-x-2 cursor-pointer shadow-sm disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader className="w-4 h-4 animate-spin text-white" />
              ) : (
                <Send className="w-3.5 h-3.5 text-white" />
              )}
              <span>{loading ? 'Processing...' : 'Send Password Reset Link'}</span>
            </button>
          </form>

          <div className="mt-6 text-center border-t border-[#F0EEE9] pt-5">
            <p className="text-xs text-[#5C6B61]">
              Remembered your credentials?{' '}
              <Link href="/login" className="font-bold text-[#5A7D66] hover:text-[#2D3A32] inline-flex items-center space-x-0.5">
                <ArrowLeft className="w-3" />
                <span>Back to Login</span>
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
