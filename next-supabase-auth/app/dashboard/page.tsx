import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '../../lib/supabase/server';
import { Leaf, LogOut, ShieldCheck, User, Calendar, Cpu, KeyRound } from 'lucide-react';

/**
 * Authenticated Next.js Server Component demonstrating protected route data retrieval.
 * Directly queries the server-side Supabase cookie-authenticated context.
 */
export default async function DashboardPage() {
  const supabase = await createClient();

  // Retrieve auth identity securely from serverside cookie signature
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirection guard just in case middleware is bypassed
  if (!user) {
    redirect('/login');
  }

  // Retrieve user metadata parameters
  const fullName = user.user_metadata?.full_name || 'Carbon Pioneer';
  const email = user.email || 'anonymous@domain.com';
  const createdAt = new Date(user.created_at).toLocaleDateString();

  return (
    <div className="min-h-screen bg-[#F9F8F4] text-[#2D3A32] font-sans">
      
      {/* Dashboard Top bar */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-[#5A7D66] p-2 rounded-full text-white">
              <Leaf className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h1 className="text-lg font-serif font-bold text-gray-800 leading-none">
                CarbonWise Auth
              </h1>
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#8A9A8F] mt-1 block">
                Secure Session Active
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100/60">
              <ShieldCheck className="w-4 h-4 text-[#5A7D66]" />
              <span className="text-[10px] font-mono font-semibold text-[#5A7D66] uppercase">
                JWT Authenticated
              </span>
            </div>

            {/* Logout Action (handled through a form mapping to safe serverside hooks, 
                or clientside callbacks) */}
            <form action="/api/auth/signout" method="POST">
              <button
                type="submit"
                className="px-4 py-2 bg-[#FAF1EA] hover:bg-orange-100 border border-[#F4DFD0] text-[#C2845E] rounded-full text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 transition duration-150 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        
        {/* Welcome card */}
        <div className="bg-white border border-gray-150 rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden mb-8">
          <div className="absolute right-0 top-0 p-8 opacity-5">
            <Leaf className="w-64 h-64 text-[#5A7D66]" />
          </div>
          
          <div className="relative z-10">
            <span className="bg-[#FAF1EA] text-[#C2845E] text-[9px] font-bold tracking-widest uppercase px-3 py-1 rounded-full inline-flex items-center">
              Protected Directory
            </span>
            <h2 className="text-3xl font-serif font-bold text-gray-800 mt-3">
              Hello, {fullName}!
            </h2>
            <p className="text-sm text-[#5C6B61] mt-1 max-w-xl">
              You are successfully logged in using Next.js 15 App Router & Supabase cookie-secured sessions. All route parameters are verified cryptographically.
            </p>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Session Data */}
          <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center space-x-3 text-gray-800 mb-4 pb-3 border-b border-[#F0EEE9]">
              <div className="p-2.5 bg-[#F9F8F4] text-[#5A7D66] rounded-full border border-[#F0EEE9]">
                <User className="w-4 h-4" />
              </div>
              <h3 className="font-serif font-bold">Profile Identity</h3>
            </div>
            <div className="space-y-3.5 text-xs">
              <div>
                <span className="text-[#8A9A8F] block font-mono uppercase text-[9px] tracking-wider">User Reference ID</span>
                <span className="font-mono text-gray-700 bg-[#F9F8F4] px-2 py-1 rounded block truncate mt-1 border border-[#F0EEE9]">
                  {user.id}
                </span>
              </div>
              <div>
                <span className="text-[#8A9A8F] block font-mono uppercase text-[9px] tracking-wider">Email Coordinates</span>
                <span className="text-gray-850 font-semibold mt-0.5 block">{email}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Security Parameters */}
          <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center space-x-3 text-gray-800 mb-4 pb-3 border-b border-[#F0EEE9]">
              <div className="p-2.5 bg-[#F9F8F4] text-[#5A7D66] rounded-full border border-[#F0EEE9]">
                <KeyRound className="w-4 h-4" />
              </div>
              <h3 className="font-serif font-bold">Security Metadata</h3>
            </div>
            <div className="space-y-3.5 text-xs">
              <div>
                <span className="text-[#8A9A8F] block font-mono uppercase text-[9px] tracking-wider">Identity Origin Provider</span>
                <span className="text-gray-850 font-semibold mt-0.5 block capitalize">{user.app_metadata?.provider || 'Email/Password'}</span>
              </div>
              <div>
                <span className="text-[#8A9A8F] block font-mono uppercase text-[9px] tracking-wider">Authentication Scope</span>
                <span className="font-mono text-gray-700 bg-emerald-50/50 text-[#3E5C48] px-2 py-1 rounded block mt-1 border border-emerald-100/50">
                  Authenticated User Session (JWT)
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: System Details */}
          <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center space-x-3 text-gray-800 mb-4 pb-3 border-b border-[#F0EEE9]">
              <div className="p-2.5 bg-[#F9F8F4] text-[#5A7D66] rounded-full border border-[#F0EEE9]">
                <Cpu className="w-4 h-4" />
              </div>
              <h3 className="font-serif font-bold">System Environment</h3>
            </div>
            <div className="space-y-3.5 text-xs">
              <div>
                <span className="text-[#8A9A8F] block font-mono uppercase text-[9px] tracking-wider">Next.js Framework</span>
                <span className="text-gray-850 font-semibold mt-0.5 block">v15.0.x (App Router)</span>
              </div>
              <div>
                <span className="text-[#8A9A8F] block font-mono uppercase text-[9px] tracking-wider">Creation Timestamp</span>
                <span className="text-gray-850 font-semibold mt-0.5 block flex items-center">
                  <Calendar className="w-3.5 h-3.5 mr-1 text-[#8A9A8F]" />
                  {createdAt}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Return Button */}
        <div className="mt-12 text-center">
          <Link
            href="/"
            className="px-6 py-2.5 border border-gray-250 text-gray-700 hover:text-gray-900 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center space-x-1.5 transition"
          >
            <span>Return to CarbonWise Platform</span>
          </Link>
        </div>

      </main>
    </div>
  );
}
