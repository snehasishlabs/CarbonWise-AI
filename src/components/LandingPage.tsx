import React from 'react';
import { Leaf, ArrowRight, Sparkles, Activity, ShieldCheck, Zap, BarChart3, Globe, Compass, CheckCircle } from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenAuth: () => void;
  user: { name: string; email: string; avatarUrl?: string } | null;
  darkMode: boolean;
}

export default function LandingPage({ onEnterApp, onOpenAuth, user, darkMode }: LandingPageProps) {
  return (
    <div className={`transition-colors duration-300 ${darkMode ? 'bg-[#111613] text-gray-100' : 'bg-[#FAF9F5] text-gray-900'} min-h-screen font-sans`}>
      
      {/* Absolute Background Accent Glare */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] overflow-hidden pointer-events-none z-0 opacity-40">
        <div className={`absolute top-[-250px] left-[20%] w-[600px] h-[600px] rounded-full filter blur-[120px] ${darkMode ? 'bg-emerald-950/40' : 'bg-emerald-100/60'}`} />
        <div className={`absolute top-[-200px] right-[10%] w-[500px] h-[500px] rounded-full filter blur-[100px] ${darkMode ? 'bg-orange-950/20' : 'bg-orange-50/50'}`} />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-16 pb-24 text-center md:pt-24 md:pb-32">
        <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-4 py-1.5 rounded-full text-xs font-mono font-bold tracking-widest uppercase mb-6">
          <Leaf className="w-3.5 h-3.5 animate-bounce" />
          <span>PARIS AGREEMENT STEWARDSHIP • ISO 14064 COMPLIANT</span>
        </div>

        {user ? (
          <div className="mb-6 inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-3 py-1 rounded-full text-xs font-mono font-bold">
            {user.avatarUrl && (
              <img src={user.avatarUrl} alt={user.name} className="w-5 h-5 rounded-full border border-emerald-500/30" referrerPolicy="no-referrer" />
            )}
            <span>ACTIVE SESSION: {user.name} ({user.email})</span>
          </div>
        ) : (
          <div className="mb-6 inline-flex items-center space-x-2 bg-gray-500/10 border border-gray-500/20 text-gray-500 dark:text-gray-400 px-3 py-1 rounded-full text-xs font-mono">
            <span>PRE-AUTHENTICATED PREVIEW MODE</span>
          </div>
        )}

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-serif font-semibold tracking-tight leading-[1.08] max-w-4xl mx-auto mb-8">
          Decarbonize your life with <span className="text-emerald-600 dark:text-emerald-400 font-medium italic">intelligent</span> analytics.
        </h1>

        <p className={`text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          CarbonWise AI is a premium SaaS operating system for personal carbon tracking. Log metrics, simulate your future twin, and unlock custom-tailored reduction campaigns powered by Gemini.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-md mx-auto">
          <button
            onClick={onEnterApp}
            className="w-full sm:w-auto px-8 py-4 bg-[#5A7D66] hover:bg-[#384F3E] text-white font-bold text-sm rounded-full tracking-wider uppercase transition shadow-lg shadow-emerald-900/10 hover:shadow-emerald-900/25 flex items-center justify-center space-x-2 hover:translate-y-[-2px] duration-150 cursor-pointer min-h-[48px]"
            aria-label="Access carbon dashboards and logger apps"
            id="landing-hero-cta"
          >
            <span>{user ? 'Enter Dashboard' : 'Launch Executive Workspace'}</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
          
          {!user ? (
            <button
              onClick={onOpenAuth}
              className={`w-full sm:w-auto px-8 py-4 border ${darkMode ? 'border-gray-800 hover:bg-gray-900 text-gray-300' : 'border-gray-200 hover:bg-white text-gray-700'} font-bold text-sm rounded-full tracking-wider uppercase transition flex items-center justify-center min-h-[48px] duration-150 cursor-pointer`}
            >
              Secure Sign In
            </button>
          ) : (
            <button
              onClick={onEnterApp}
              className={`w-full sm:w-auto px-8 py-4 border ${darkMode ? 'border-gray-800 hover:bg-gray-900 text-gray-300' : 'border-gray-200 hover:bg-white text-gray-700'} font-bold text-sm rounded-full tracking-wider uppercase transition flex items-center justify-center min-h-[48px] duration-150 cursor-pointer`}
            >
              Verify System Stats
            </button>
          )}
        </div>

        {/* Global Key Statistics banner (Apple style metrics layout) */}
        <div className="mt-16 md:mt-24 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <div className={`p-6 rounded-3xl border ${darkMode ? 'bg-black/30 border-gray-800/80' : 'bg-white border-gray-150'} transition-all`}>
            <span className={`text-[10px] font-mono tracking-widest uppercase font-bold ${darkMode ? 'text-gray-500' : 'text-[#8A9A8F]'}`}>CO2 Reduction Target</span>
            <p className="text-3xl font-serif font-bold text-emerald-600 dark:text-emerald-400 mt-1">-55%</p>
            <span className="text-[10px] text-gray-400 mt-1.5 block">Paris Accord Baseline</span>
          </div>
          <div className={`p-6 rounded-3xl border ${darkMode ? 'bg-black/30 border-gray-800/80' : 'bg-white border-gray-150'} transition-all`}>
            <span className={`text-[10px] font-mono tracking-widest uppercase font-bold ${darkMode ? 'text-gray-500' : 'text-[#8A9A8F]'}`}>Tracking Precision</span>
            <p className="text-3xl font-serif font-bold mt-1">99.8%</p>
            <span className="text-[10px] text-gray-400 mt-1.5 block">ISO 14064 Calibrated</span>
          </div>
          <div className={`p-6 rounded-3xl border ${darkMode ? 'bg-black/30 border-gray-800/80' : 'bg-white border-gray-150'} transition-all`}>
            <span className={`text-[10px] font-mono tracking-widest uppercase font-bold ${darkMode ? 'text-gray-500' : 'text-[#8A9A8F]'}`}>AI Recommendation Cycle</span>
            <p className="text-3xl font-serif font-bold text-orange-500 mt-1">Real-Time</p>
            <span className="text-[10px] text-gray-400 mt-1.5 block">Gemini Flash Assisted</span>
          </div>
          <div className={`p-6 rounded-3xl border ${darkMode ? 'bg-black/30 border-gray-800/80' : 'bg-white border-gray-150'} transition-all`}>
            <span className={`text-[10px] font-mono tracking-widest uppercase font-bold ${darkMode ? 'text-gray-500' : 'text-[#8A9A8F]'}`}>Privacy & Storage</span>
            <p className="text-3xl font-serif font-bold mt-1">Local</p>
            <span className="text-[10px] text-gray-400 mt-1.5 block">Secure Sandbox-First</span>
          </div>
        </div>
      </section>

      {/* Bento Grid Features Layout */}
      <section id="features-bento" className={`relative z-10 py-20 px-6 border-t ${darkMode ? 'bg-[#141a16] border-gray-800' : 'bg-[#F2EFE8] border-gray-200'}`}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-serif font-semibold tracking-tight">An ecosystem engineered for planetary health.</h2>
            <p className={`text-sm mt-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Gain rigorous visibility over all carbon-intensive habits through standard-compliant metrics and futuristic simulator twins.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Bento Card 1: Dashboard Tracker */}
            <div className={`p-8 rounded-3xl border md:col-span-2 flex flex-col justify-between min-h-[300px] transition-all hover:scale-[1.01] ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-white border-gray-150'}`}>
              <div>
                <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl w-fit mb-6">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold mb-3">Live Carbon Trajectory</h3>
                <p className={`text-xs leading-relaxed max-w-xl ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Monitor your daily cumulative carbon footprint against a personalized Paris-aligned target budget. Interactive Area/Pie charts partition emissions instantly into categories including transport, grid energy, and nutrition.
                </p>
              </div>
              <div className="mt-6 flex items-center text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                <span>Real-Time Charts</span>
                <Sparkles className="w-3.5 h-3.5 ml-1.5" />
              </div>
            </div>

            {/* Bento Card 2: AI Coach */}
            <div className={`p-8 rounded-3xl border flex flex-col justify-between min-h-[300px] transition-all hover:scale-[1.01] ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-white border-gray-150'}`}>
              <div>
                <div className="p-3 bg-orange-500/10 text-orange-500 rounded-2xl w-fit mb-6">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold mb-3">Gemini 3.5 Assistant</h3>
                <p className={`text-xs leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  A premium AI counselor reviews your logistics history and generates custom carbon reduction roadmaps, specific protein swap plans, and grid optimization ideas.
                </p>
              </div>
              <div className="mt-6 flex items-center text-xs font-bold text-orange-500 uppercase tracking-widest">
                <span>Hyper-Personalized</span>
              </div>
            </div>

            {/* Bento Card 3: Carbon Twin */}
            <div className={`p-8 rounded-3xl border flex flex-col justify-between min-h-[300px] transition-all hover:scale-[1.01] ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-white border-gray-150'}`}>
              <div>
                <div className="p-3 bg-teal-500/10 text-teal-500 rounded-2xl w-fit mb-6">
                  <Globe className="w-6 h-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold mb-3">Carbon Twin</h3>
                <p className={`text-xs leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Examine your simulated digital shadow footprint. Adjust variables for transit, diet, solar array investments, and retail spending to project a 10-year emissions accumulation trajectory.
                </p>
              </div>
              <div className="mt-6 flex items-center text-xs font-mono font-bold text-teal-600 dark:text-teal-400 uppercase tracking-widest">
                <span>10-Year Predictions</span>
              </div>
            </div>

            {/* Bento Card 4: Reports */}
            <div className={`p-8 rounded-3xl border md:col-span-2 flex flex-col justify-between min-h-[300px] transition-all hover:scale-[1.01] ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-white border-gray-150'}`}>
              <div>
                <div className="p-3 bg-purple-500/10 text-purple-500 rounded-2xl w-fit mb-6">
                  <Activity className="w-6 h-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold mb-3">Biweekly Executive Reports</h3>
                <p className={`text-xs leading-relaxed max-w-xl ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Generate PDF report simulations on biweekly intervals. Compute dynamic grading indexes (Grade A+, B, C) based on real relative budget efficiency scores. Features rigorous carbon indicators to share with enterprise audit schemes or family groups.
                </p>
              </div>
              <div className="mt-6 flex items-center text-xs font-mono font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest">
                <span>ISO Carbon Grading</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sustainable Philosophy Callout */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center relative z-10">
        <h3 className="text-2xl font-serif font-bold mb-4">Every minor reduction creates cosmic waves.</h3>
        <p className={`text-xs leading-relaxed max-w-2xl mx-auto mb-8 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          If 10% of global households adjusted their heating baselines, switched grocery targets by 30%, and swapped short drives with active transit habits, over 1.2 gigatons of CO₂ would be prevented from heating up the atmosphere annually.
        </p>

        <button
          onClick={onEnterApp}
          className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-full uppercase tracking-widest transition shadow-md cursor-pointer button-min-touch"
        >
          Initialize Carbon Tracker
        </button>
      </section>

    </div>
  );
}
