import React, { useState, useEffect } from 'react';
import { UserPreferences } from '../types';
import { User, ShieldCheck, Database, Key, HelpCircle, Check, Code, GitPullRequest, Settings, Terminal } from 'lucide-react';

interface AdminSettingsProps {
  preferences: UserPreferences;
  onUpdatePreferences: (updated: UserPreferences) => void;
}

export default function AdminSettings({ preferences, onUpdatePreferences }: AdminSettingsProps) {
  const [name, setName] = useState(preferences.name);
  const [country, setCountry] = useState(preferences.country);
  const [monthlyTarget, setMonthlyTarget] = useState(preferences.monthlyTarget);
  const [dietType, setDietType] = useState(preferences.dietType);
  const [vehicleType, setVehicleType] = useState(preferences.vehicleType);
  const [hasSolar, setHasSolar] = useState(preferences.hasSolar);

  const [activeInstructionTab, setActiveInstructionTab] = useState<'supabase' | 'environment' | 'testing' | 'nextjs-auth'>('supabase');
  const [selectedAuthFile, setSelectedAuthFile] = useState<string>('server');

  // Pre-compiled code repositories for full-scale compliance viewing
  const authCodeGists: Record<string, { title: string; path: string; language: string; content: string }> = {
    server: {
      title: 'Server-Side Cookie Client (SSR)',
      path: '/next-supabase-auth/lib/supabase/server.ts',
      language: 'typescript',
      content: `import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Creates a server-side Supabase client with Next.js 15 async cookies support.
 */
export async function createClient() {
  const cookieStore = await cookies();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  }

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Ignore - standard for Server Component rendering cycles
        }
      },
    },
  });
}`
    },
    client: {
      title: 'Browser Client Integration',
      path: '/next-supabase-auth/lib/supabase/client.ts',
      language: 'typescript',
      content: `import { createBrowserClient } from '@supabase/ssr';

/**
 * Safe client-side Supabase browser wrapper.
 */
export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase browser environments.');
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}`
    },
    middleware: {
      title: 'Session & Router Protection Middleware',
      path: '/next-supabase-auth/middleware.ts',
      language: 'typescript',
      content: `import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from './lib/supabase/middleware';

/**
 * Next.js 15 root router middleware. Handles redirections and auth state guards.
 */
export async function middleware(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const path = request.nextUrl.pathname;

  const isProtectedRoute = path.startsWith('/dashboard') || path.startsWith('/profile');
  const isAuthPage = path.startsWith('/login') || path.startsWith('/signup');

  if (isProtectedRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirect', path);
    return NextResponse.redirect(url);
  }

  if (isAuthPage && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return response;
}`
    },
    callback: {
      title: 'PKCE Session Auth Callback',
      path: '/next-supabase-auth/app/api/auth/callback/route.ts',
      language: 'typescript',
      content: `import { NextResponse } from 'next/server';
import { createClient } from '../../../lib/supabase/server';

/**
 * Exchange Authorization Code for cryptographic session tokens.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(\`\${origin}\${next}\`);
    }
  }

  return NextResponse.redirect(\`\${origin}/login?error=auth-failure\`);
}`
    },
    login: {
      title: 'Interactive Client login page',
      path: '/next-supabase-auth/app/login/page.tsx',
      language: 'tsx',
      content: `'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert(error.message);
    } else {
      router.push('/dashboard');
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col max-w-sm mx-auto space-y-4 pt-12">
      <h2 className="text-xl font-bold font-serif">Sign in</h2>
      <form onSubmit={handleLogin} className="space-y-3">
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="w-full border p-2 rounded" />
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full border p-2 rounded" />
        <button type="submit" disabled={loading} className="w-full bg-emerald-700 text-white p-2 text-xs uppercase font-bold tracking-wider rounded">
          {loading ? 'Entering...' : 'Log In'}
        </button>
      </form>
    </div>
  );
}`
    }
  };

  // Config Status fetch
  const [config, setConfig] = useState<any>({
    hasGeminiKey: false,
    hasSupabaseKey: false,
    appUrl: '',
    localTime: '',
  });

  useEffect(() => {
    fetch('/api/config-status')
      .then(res => res.json())
      .then(data => setConfig(data))
      .catch(() => {});
  }, []);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePreferences({
      name,
      country,
      monthlyTarget,
      dietType,
      vehicleType,
      hasSolar,
    });
  };

  return (
    <div className="space-y-6" id="admin-settings-panel">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* User Multipliers Preference form */}
        <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm lg:col-span-1">
          <div className="flex items-center space-x-2 text-gray-900 border-b border-gray-50 pb-3 mb-4">
            <Settings className="w-5 h-5 text-emerald-600" />
            <h3 className="font-sans font-semibold text-base">Carbon Baseline Multipliers</h3>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label htmlFor="pref-name" className="block text-xs font-mono font-extrabold text-gray-500 uppercase tracking-widest">Full Name</label>
              <input
                id="pref-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs border border-gray-200 rounded-lg p-2.5 mt-1 focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="pref-region" className="block text-xs font-mono font-extrabold text-gray-500 uppercase tracking-widest">Region Baseline</label>
              <select
                id="pref-region"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full text-xs border border-gray-200 bg-white rounded-lg p-2.5 mt-1 focus:outline-none"
              >
                <option value="US">United States (avg 14.5t/year)</option>
                <option value="EU">European Union (avg 6.4t/year)</option>
                <option value="IN">India (avg 1.9t/year)</option>
                <option value="GLOBAL">Global Average (avg 4.5t/year)</option>
              </select>
            </div>

            <div>
              <label htmlFor="pref-target" className="block text-xs font-mono font-extrabold text-gray-500 uppercase tracking-widest">Monthly Target Budget Limit</label>
              <div className="flex items-center space-x-4 mt-1">
                <input
                  id="pref-target"
                  type="range"
                  min="100"
                  max="2000"
                  step="50"
                  value={monthlyTarget}
                  onChange={(e) => setMonthlyTarget(parseInt(e.target.value))}
                  className="flex-1 accent-emerald-600"
                />
                <span className="text-xs font-extrabold font-mono text-gray-800">{monthlyTarget} kg</span>
              </div>
            </div>

            <div>
              <label htmlFor="pref-diet" className="block text-xs font-mono font-extrabold text-gray-500 uppercase tracking-widest">Primary Dietary Option</label>
              <select
                id="pref-diet"
                value={dietType}
                onChange={(e) => setDietType(e.target.value as any)}
                className="w-full text-xs border border-gray-200 bg-white rounded-lg p-2.5 mt-1 focus:outline-none"
              >
                <option value="vegan">Vegan Lifestyle (lowest-impact)</option>
                <option value="vegetarian">Vegetarian Lifestyle</option>
                <option value="low-meat">Flexitarian Diet (medium-impact)</option>
                <option value="heavy-meat">High Meat Diet (highest-impact)</option>
              </select>
            </div>

            <div>
              <label htmlFor="pref-vehicle" className="block text-xs font-mono font-extrabold text-gray-500 uppercase tracking-widest">Routine Travel Medium</label>
              <select
                id="pref-vehicle"
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as any)}
                className="w-full text-xs border border-gray-200 bg-white rounded-lg p-2.5 mt-1 focus:outline-none"
              >
                <option value="petrol">Internal Combustion Petrol</option>
                <option value="diesel">Internal Combustion Diesel</option>
                <option value="hybrid">Hybrid Fuel/Battery Engine</option>
                <option value="ev">Fully Electric Car (EV)</option>
                <option value="none">Rely on Public Transport / Bike</option>
              </select>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <input
                id="pref-solar"
                type="checkbox"
                checked={hasSolar}
                onChange={(e) => setHasSolar(e.target.checked)}
                className="accent-emerald-600 w-4 h-4 cursor-pointer"
              />
              <label htmlFor="pref-solar" className="text-xs text-gray-600 font-semibold cursor-pointer">Unify residential Solar power baselines</label>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-extrabold transition tracking-tight cursor-pointer shadow-sm"
            >
              Update baseline metrics
            </button>
          </form>
        </div>

        {/* DevOps Setup instructions and credentials integrity details */}
        <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm lg:col-span-2 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-50 pb-3 gap-2">
            <div>
              <h3 className="font-sans font-semibold text-gray-900 text-base flex items-center">
                <ShieldCheck className="w-5 h-5 text-blue-600 mr-1" /> Credential Integrity & Deployment Guide
              </h3>
              <p className="text-xs text-gray-400">Security configurations and schemas required to host CarbonWise AI in production</p>
            </div>
          </div>

          {/* Quick status lights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 border border-gray-100 bg-gray-50 rounded-lg flex items-center justify-between">
              <span className="text-gray-500 font-medium">Gemini AI Client Status:</span>
              <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold ${config.hasGeminiKey ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                {config.hasGeminiKey ? '● Configured' : '○ Heuristic Fallback enabled'}
              </span>
            </div>
            <div className="p-3 border border-gray-100 bg-gray-50 rounded-lg flex items-center justify-between">
              <span className="text-gray-500 font-medium">Supabase Bridge Connection:</span>
              <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold ${config.hasSupabaseKey ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-500'}`}>
                {config.hasSupabaseKey ? '● Connected' : '○ Local Storage Rollback'}
              </span>
            </div>
          </div>

          {/* Tab selectors */}
          <div className="flex border-b border-gray-100 text-xs overflow-x-auto whitespace-nowrap">
            <button
              onClick={() => setActiveInstructionTab('supabase')}
              className={`py-2 px-4 font-bold border-b-2 cursor-pointer transition ${activeInstructionTab === 'supabase' ? 'border-[#5A7D66] text-[#5A7D66]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
            >
              Supabase RLS Schema
            </button>
            <button
              onClick={() => setActiveInstructionTab('environment')}
              className={`py-2 px-4 font-bold border-b-2 cursor-pointer transition ${activeInstructionTab === 'environment' ? 'border-[#5A7D66] text-[#5A7D66]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
            >
              Secret Variables
            </button>
            <button
              onClick={() => setActiveInstructionTab('testing')}
              className={`py-2 px-4 font-bold border-b-2 cursor-pointer transition ${activeInstructionTab === 'testing' ? 'border-[#5A7D66] text-[#5A7D66]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
            >
              Test Suites
            </button>
            <button
              onClick={() => setActiveInstructionTab('nextjs-auth')}
              className={`py-2 px-4 font-bold border-b-2 cursor-pointer transition ${activeInstructionTab === 'nextjs-auth' ? 'border-[#5A7D66] text-[#5A7D66]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
            >
              Next.js 15 + Supabase Auth
            </button>
          </div>

          {/* Tab contexts */}
          <div className="text-xs bg-gray-50 p-4 rounded-xl border border-gray-100 font-mono scrollbar-thin overflow-x-auto">
            {activeInstructionTab === 'supabase' && (
              <div className="space-y-4 font-sans text-gray-600">
                <div className="flex items-center space-x-1.5 font-bold text-gray-800 font-mono text-xs">
                  <Database className="w-4 h-4 text-[#5A7D66]" />
                  <span>SUPABASE TABLE STRUCTURES & ROW-LEVEL SECURITY</span>
                </div>
                <p className="text-xs leading-relaxed">
                  To prevent unauthorized data exfiltration, always configure <strong>Row-Level Security (RLS)</strong> on Supabase. Execute the following security parameters directly in your SQL console:
                </p>
                <pre className="bg-gray-900 text-slate-100 p-3.5 rounded-lg text-[10px] font-mono leading-relaxed overflow-x-auto">
{`-- 1. Create table structure for carbon entries
CREATE TABLE carbon_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  category VARCHAR(20) NOT NULL CHECK (category IN ('transport', 'energy', 'food', 'shopping')),
  value NUMERIC NOT NULL,
  co2e NUMERIC NOT NULL,
  details VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT clock_timestamp()
);

-- 2. Activate Row-Level Security
ALTER TABLE carbon_logs ENABLE ROW LEVEL SECURITY;

-- 3. Define secure authorization policies
CREATE POLICY "Users can only read their personal carbon logs"
ON carbon_logs FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can only write their own carbon logs"
ON carbon_logs FOR INSERT
WITH CHECK (auth.uid() = user_id);`}
                </pre>
              </div>
            )}

            {activeInstructionTab === 'environment' && (
              <div className="space-y-4 font-sans text-gray-600">
                <div className="flex items-center space-x-1.5 font-bold text-gray-800 font-mono text-xs">
                  <Key className="w-4 h-4 text-emerald-600" />
                  <span>ENVIRONMENT CONFIGURATION SUMMARY</span>
                </div>
                <p className="text-xs leading-relaxed">
                  Keys are fully isolated server-side and never injected on-the-wire into client bundles. Create your local <code>.env</code> with variables matched to the following structure:
                </p>
                <pre className="bg-gray-900 text-slate-100 p-3.5 rounded-lg text-[10px] font-mono leading-relaxed overflow-x-auto">
{`# .env Configuration Parameters
# Highly private keys - Maintain safe gitignore
GEMINI_API_KEY="AI_Studio_provided_Gemini_Pro_Key"

# Supabase connectivity pointers
SUPABASE_URL="https://your-project-id.supabase.co"
SUPABASE_ANON_KEY="your-public-anonymous-key"

# Node variables
NODE_ENV="production"
PORT=3000
APP_URL="${config.appUrl}"`}
                </pre>
              </div>
            )}

            {activeInstructionTab === 'testing' && (
              <div className="space-y-4 font-sans text-gray-600">
                <div className="flex items-center space-x-1.5 font-bold text-gray-800 font-mono text-xs">
                  <Terminal className="w-4 h-4 text-purple-600" />
                  <span>AUTOMATED TESTING SPECIFICATION</span>
                </div>
                <p className="text-xs leading-relaxed">
                  CarbonWise AI features automated tests for both mathematical coefficient algorithms and API proxy controllers. Execute testing suites via the console:
                </p>
                <div className="space-y-2">
                  <p className="font-bold text-gray-700 text-xs font-mono">• Run unit checks on emission factors:</p>
                  <pre className="bg-gray-900 text-slate-100 p-3.5 rounded-lg text-[10px] font-mono">
{`npm run test:unit`}
                  </pre>
                  <p className="font-bold text-gray-700 text-xs font-mono">• Perform end-to-end integration simulation checks:</p>
                  <pre className="bg-gray-900 text-slate-100 p-3.5 rounded-lg text-[10px] font-mono">
{`npm run test:integration`}
                  </pre>
                </div>
              </div>
            )}

            {activeInstructionTab === 'nextjs-auth' && (
              <div className="space-y-4 font-sans text-gray-600">
                <div className="flex items-center space-x-1.5 font-bold text-[#5A7D66] font-mono text-xs">
                  <ShieldCheck className="w-4 h-4 text-[#5A7D66]" />
                  <span>NEXT.JS 15 + SUPABASE COOKIE AUTHENTICATION</span>
                </div>
                <p className="text-xs leading-relaxed">
                  This production-ready authentication block uses <strong>Next.js 15 (App Router)</strong> and <strong>Supabase Auth</strong> with cookies for secure server-side verification and routing logic. Files are created in <code>/next-supabase-auth</code>.
                </p>
                
                {/* File Sub-Selector */}
                <div className="flex flex-wrap gap-2 py-1">
                  {Object.keys(authCodeGists).map((key) => (
                    <button
                      key={key}
                      onClick={() => setSelectedAuthFile(key)}
                      className={`px-3 py-1.5 text-[10px] font-mono font-bold rounded-lg cursor-pointer transition ${selectedAuthFile === key ? 'bg-[#5A7D66] text-white' : 'bg-gray-100 hover:bg-gray-200 text-[#5A7D66]'}`}
                    >
                      {key.toUpperCase()}
                    </button>
                  ))}
                </div>

                <div className="pt-2">
                  <div className="flex justify-between items-center bg-gray-200 px-3 py-1.5 rounded-t-lg text-[10px] text-gray-700 font-mono font-bold">
                    <span>PATH: <span className="text-gray-950 font-extrabold">{authCodeGists[selectedAuthFile].path}</span></span>
                    <span className="bg-[#5A7D66] text-white px-2 py-0.5 rounded uppercase text-[8px] tracking-wider">{authCodeGists[selectedAuthFile].title}</span>
                  </div>
                  <pre className="bg-gray-900 text-slate-100 p-3.5 rounded-b-lg text-[10px] font-mono leading-relaxed overflow-x-auto max-h-96 overflow-y-auto">
                    {authCodeGists[selectedAuthFile].content}
                  </pre>
                </div>

                <div className="p-3 bg-indigo-50/50 border border-indigo-150 rounded-xl space-y-2">
                  <h4 className="text-xs font-bold text-gray-850">Auth Security highlights:</h4>
                  <ul className="list-disc pl-5 text-xs space-y-1 text-gray-600">
                    <li><strong>JWT Integrity Checks:</strong> Relies on Supabase`s <code>getUser()</code> rather than <code>getSession()</code> to verify token signatures against database registers.</li>
                    <li><strong>Next.js 15 Cookie Helpers:</strong> Compliant with asynchronous headers/cookies functions using <code>await cookies()</code> inside SSR queries.</li>
                    <li><strong>PKCE OAuth Workflows:</strong> Eliminates credential leaking over URLs during third-party redirections.</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
