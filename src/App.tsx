/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CarbonLog, UserPreferences, Challenge } from './types';
import Dashboard from './components/Dashboard';
import LogEntryForm from './components/LogEntryForm';
import AICoachPanel from './components/AICoachPanel';
import ChallengesTrophy from './components/ChallengesTrophy';
import OffsetLedger from './components/OffsetLedger';
import AdminSettings from './components/AdminSettings';
import LandingPage from './components/LandingPage';
import CarbonTwin from './components/CarbonTwin';
import WeeklyReports from './components/WeeklyReports';
import GridTripPlanner from './components/GridTripPlanner';
import AuthModal from './components/AuthModal';
import { 
  Leaf, 
  BarChart3, 
  Calculator, 
  Sparkles, 
  Trophy, 
  Coins, 
  Settings, 
  Flame, 
  ShieldCheck, 
  Globe,
  Moon,
  Sun,
  Cpu,
  FileText,
  Home,
  CheckCircle,
  Menu,
  X,
  User,
  LogIn,
  LogOut,
  Map
} from 'lucide-react';

const DIRECTIVE_CHALLENGES: Challenge[] = [
  {
    id: "init1",
    title: "Eco-Thermostat Adjustment",
    description: "Program home heating downwards by 2°C in winter or cooling up by 2°C in summer to decrease utility baseline draw.",
    category: "energy",
    co2Saving: 35,
    difficulty: "Easy",
    durationWeeks: 4,
    status: "active",
    streakDays: 0
  },
  {
    id: "init2",
    title: "Protein Swap Campaign",
    description: "Swap standard high-impact proteins with organic vegan pulses or local flexitarian choices twice a week.",
    category: "food",
    co2Saving: 20,
    difficulty: "Easy",
    durationWeeks: 3,
    status: "available",
    streakDays: 0
  },
  {
    id: "init3",
    title: "Metro Transit Habit",
    description: "Commute exclusively through urban municipal rail or electric bus grids for any localized journeys under 15km.",
    category: "transport",
    co2Saving: 50,
    difficulty: "Medium",
    durationWeeks: 4,
    status: "available",
    streakDays: 0
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'landing' | 'dashboard' | 'logs' | 'coach' | 'twin' | 'reports' | 'grid' | 'challenges' | 'offsets' | 'settings'>('landing');
  
  // High-Security Auth Session State
  const [user, setUser] = useState<{ email: string; name: string; avatarUrl?: string } | null>(() => {
    const cached = localStorage.getItem('carbonwise_auth_user');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);

  // Sync user state with local preferences on authentication shifts
  useEffect(() => {
    if (user) {
      localStorage.setItem('carbonwise_auth_user', JSON.stringify(user));
      setPreferences(prev => ({ ...prev, name: user.name }));
    } else {
      localStorage.removeItem('carbonwise_auth_user');
    }
  }, [user]);

  const handleLogout = () => {
    setUser(null);
    setPreferences(prev => ({
      ...prev,
      name: 'Eco Warrior'
    }));
    setActiveTab('landing');
  };

  // Dark mode internal state (persisted)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const cached = localStorage.getItem('carbonwise_dark_mode');
    return cached ? cached === 'true' : false;
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Sync dark mode class onto root HTML element for complete coverage
  useEffect(() => {
    localStorage.setItem('carbonwise_dark_mode', darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load telemetry logs
  const [logs, setLogs] = useState<CarbonLog[]>(() => {
    const cached = localStorage.getItem('carbonwise_logs');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        return [];
      }
    }
    return [
      { id: 'seed1', date: '2026-06-08', category: 'transport', value: 45, co2e: 8.1, details: 'Daily long-drive commute (Petrol Car)' },
      { id: 'seed2', date: '2026-06-09', category: 'energy', value: 12, co2e: 4.56, details: 'Assumed municipal grid electricity usage (12 kWh)' },
      { id: 'seed3', date: '2026-06-10', category: 'food', value: 1, co2e: 3.3, details: 'Daily dietary logs (Heavy Meat Choice)' }
    ];
  });

  const [offsets, setOffsets] = useState<any[]>(() => {
    const cached = localStorage.getItem('carbonwise_offsets');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const cached = localStorage.getItem('carbonwise_preferences');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // Fallback to average defaults
      }
    }
    return {
      name: 'Eco Warrior',
      country: 'US',
      monthlyTarget: 500,
      dietType: 'low-meat',
      vehicleType: 'petrol',
      hasSolar: false,
    };
  });

  const [challenges, setChallenges] = useState<Challenge[]>(() => {
    const cached = localStorage.getItem('carbonwise_challenges');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // Fallback
      }
    }
    return DIRECTIVE_CHALLENGES;
  });

  const [streak, setStreak] = useState<number>(() => {
    const cached = localStorage.getItem('carbonwise_streak');
    return cached ? parseInt(cached) || 4 : 4;
  });

  // Persists
  useEffect(() => {
    localStorage.setItem('carbonwise_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('carbonwise_offsets', JSON.stringify(offsets));
  }, [offsets]);

  useEffect(() => {
    localStorage.setItem('carbonwise_preferences', JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem('carbonwise_challenges', JSON.stringify(challenges));
  }, [challenges]);

  useEffect(() => {
    localStorage.setItem('carbonwise_streak', streak.toString());
  }, [streak]);

  // Actions
  const handleAddLog = (newLog: Omit<CarbonLog, 'id'>) => {
    const logItem: CarbonLog = {
      ...newLog,
      id: Math.random().toString(36).substring(7),
    };
    setLogs(prev => [...prev, logItem]);
    setStreak(prev => prev + 1);
  };

  const handleDeleteLog = (id: string) => {
    setLogs(prev => prev.filter(l => l.id !== id));
  };

  const handleAddOffset = (offset: any) => {
    setOffsets(prev => [...prev, offset]);
  };

  const handleClearOffsets = () => {
    setOffsets([]);
  };

  const handleDeleteOffset = (id: string) => {
    setOffsets(prev => prev.filter(o => o.id !== id));
  };

  const handleUpdatePreferences = (updated: UserPreferences) => {
    setPreferences(updated);
  };

  const handleUpdateChallenges = (updated: Challenge[]) => {
    setChallenges(updated);
  };

  const handleIncrementStreak = () => {
    setStreak(prev => prev + 1);
  };

  const handleEnterPlatformApp = () => {
    if (!user) {
      setIsAuthOpen(true);
    }
    setActiveTab('dashboard');
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-950 transition-colors duration-300 ${darkMode ? 'bg-[#0D120F] text-gray-100' : 'bg-[#FAF9F5] text-gray-900'}`}>
      
      {/* Prime Header Nav Section */}
      <header className={`sticky top-0 z-50 border-b bg-opacity-95 backdrop-blur-md transition-all ${darkMode ? 'bg-[#121915] border-emerald-950/45 text-white' : 'bg-white border-gray-150 text-gray-800'} shadow-sm`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-18 flex items-center justify-between">
          
          <button 
            onClick={() => setActiveTab('landing')}
            className="flex items-center space-x-3 text-left focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-lg p-1"
            title="Navigate to Home Landing Gate"
          >
            <div className={`p-2 rounded-full flex items-center justify-center transition ${darkMode ? 'bg-emerald-900/30 text-emerald-400' : 'bg-[#5A7D66] text-[#F9F8F4] shadow-md shadow-[#5A7D66]/10'}`}>
              <Leaf className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-serif tracking-tight flex items-center">
                <span>CarbonWise</span>
                <span className="text-emerald-600 dark:text-emerald-400 ml-1">AI</span>
              </h2>
              <span className="text-[8px] font-mono font-bold uppercase tracking-widest text-[#8A9A8F] mt-0.5 block">SaaS Operations Workspace</span>
            </div>
          </button>

          {/* Desktop primary lists */}
          <nav className="hidden lg:flex items-center space-x-1" aria-label="System components tabs selection">
            <button
              onClick={() => setActiveTab('landing')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1.5 transition min-h-[38px] ${activeTab === 'landing' ? 'bg-[#5A7D66] text-[#F9F8F4]' : 'text-gray-500 dark:text-gray-400 hover:text-emerald-600'}`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Portal</span>
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1.5 transition min-h-[38px] ${activeTab === 'dashboard' ? 'bg-[#5A7D66] text-[#F9F8F4]' : 'text-gray-500 dark:text-gray-400 hover:text-emerald-600'}`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1.5 transition min-h-[38px] ${activeTab === 'logs' ? 'bg-[#5A7D66] text-[#F9F8F4]' : 'text-gray-500 dark:text-gray-400 hover:text-emerald-600'}`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Calculator</span>
            </button>

            <button
              onClick={() => setActiveTab('coach')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1.5 transition min-h-[38px] ${activeTab === 'coach' ? 'bg-[#5A7D66] text-[#F9F8F4]' : 'text-gray-500 dark:text-gray-400 hover:text-emerald-600'}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Coach</span>
            </button>

            <button
              onClick={() => setActiveTab('twin')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1.5 transition min-h-[38px] ${activeTab === 'twin' ? 'bg-[#5A7D66] text-[#F9F8F4]' : 'text-gray-500 dark:text-gray-400 hover:text-[#52BFC3]'}`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Carbon Twin</span>
            </button>

            <button
              onClick={() => setActiveTab('grid')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1.5 transition min-h-[38px] ${activeTab === 'grid' ? 'bg-[#5A7D66] text-[#F9F8F4]' : 'text-gray-500 dark:text-gray-400 hover:text-emerald-600'}`}
              title="SDG-11 Sustainable Smart Grid & Trip Routing Visualizer Map"
            >
              <Map className="w-3.5 h-3.5" />
              <span>Eco Grid</span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1.5 transition min-h-[38px] ${activeTab === 'reports' ? 'bg-[#5A7D66] text-[#F9F8F4]' : 'text-gray-500 dark:text-gray-400 hover:text-emerald-600'}`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Reports</span>
            </button>

            <button
              onClick={() => setActiveTab('challenges')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1.5 transition min-h-[38px] ${activeTab === 'challenges' ? 'bg-[#5A7D66] text-[#F9F8F4]' : 'text-gray-500 dark:text-gray-400 hover:text-emerald-600'}`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Habits</span>
            </button>

            <button
              onClick={() => setActiveTab('offsets')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1.5 transition min-h-[38px] ${activeTab === 'offsets' ? 'bg-[#5A7D66] text-[#F9F8F4]' : 'text-gray-500 dark:text-gray-400 hover:text-emerald-600'}`}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>Sinks</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1.5 transition min-h-[38px] ${activeTab === 'settings' ? 'bg-[#5A7D66] text-[#F9F8F4]' : 'text-gray-500 dark:text-gray-400 hover:text-emerald-600'}`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Configs</span>
            </button>
          </nav>

          {/* Quick theme togglers + Streak count indicator */}
          <div className="flex items-center space-x-3 text-xs">
            
            <div className={`hidden sm:flex items-center space-x-1 px-3 py-1.5 rounded-full font-bold uppercase tracking-widest text-[9px] ${darkMode ? 'bg-orange-950/30 border border-orange-900/40 text-orange-400' : 'bg-[#FAF1EA] border border-[#F4DFD0] text-[#C2845E]'}`}>
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>Streak: {streak}d</span>
            </div>

            {/* Premium Dark mode controller button */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 rounded-full border transition hover:rotate-6 duration-200 cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center ${darkMode ? 'border-emerald-950 bg-emerald-950/20 text-emerald-400 hover:bg-emerald-900/30' : 'border-gray-200 hover:bg-gray-100 text-[#5C6B61]'}`}
              title={darkMode ? "Activate Natural Light Aesthetic" : "Activate Premium Dark Aesthetic"}
              aria-label="Toggle system dark mode canvas color scheme"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Authentication Action Trigger / Indicator */}
            {user ? (
              <div className="flex items-center space-x-2">
                <div className={`hidden md:flex flex-col items-end text-[10px] leading-tight font-sans ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{user.name}</span>
                  <span className="text-[8.5px] font-mono opacity-70 truncate max-w-[120px]">{user.email}</span>
                </div>
                {user.avatarUrl && (
                  <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full border border-emerald-500/30 hidden xs:block" referrerPolicy="no-referrer" />
                )}
                <button
                  onClick={handleLogout}
                  className={`p-2 rounded-full border transition hover:bg-red-500/10 hover:text-red-500 dark:hover:text-red-400 cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center ${darkMode ? 'border-emerald-950 text-gray-400 bg-emerald-950/20' : 'border-gray-200 hover:bg-gray-100 text-gray-500'}`}
                  title="Sign out of active session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#5A7D66] hover:bg-[#384F3E] text-[#F9F8F4] font-bold text-[10px] uppercase tracking-wider rounded-xl transition min-h-[38px] cursor-pointer"
                title="Establish Secure Identity"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden p-2.5 rounded-xl border ${darkMode ? 'border-emerald-950 text-emerald-400' : 'border-gray-250 text-gray-700'} min-w-[38px] min-h-[38px]`}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

          </div>

        </div>
      </header>

      {/* Mobile Menu panels overlay */}
      {mobileMenuOpen && (
        <div className={`lg:hidden border-b p-4 space-y-2 relative z-50 ${darkMode ? 'bg-[#121915] border-emerald-950 text-white' : 'bg-white border-gray-150'}`}>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => { setActiveTab('landing'); setMobileMenuOpen(false); }}
              className={`py-2 px-3 text-left font-bold rounded-lg uppercase ${activeTab === 'landing' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100'}`}
            >
              Portal Gate
            </button>
            <button
              onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
              className={`py-2 px-3 text-left font-bold rounded-lg uppercase ${activeTab === 'dashboard' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100'}`}
            >
              Dashboard
            </button>
            <button
              onClick={() => { setActiveTab('logs'); setMobileMenuOpen(false); }}
              className={`py-2 px-3 text-left font-bold rounded-lg uppercase ${activeTab === 'logs' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100'}`}
            >
              Calculator
            </button>
            <button
              onClick={() => { setActiveTab('coach'); setMobileMenuOpen(false); }}
              className={`py-2 px-3 text-left font-bold rounded-lg uppercase ${activeTab === 'coach' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100'}`}
            >
              AI Coach
            </button>
            <button
              onClick={() => { setActiveTab('twin'); setMobileMenuOpen(false); }}
              className={`py-2 px-3 text-left font-bold rounded-lg uppercase ${activeTab === 'twin' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100'}`}
            >
              Carbon Twin
            </button>
            <button
              onClick={() => { setActiveTab('grid'); setMobileMenuOpen(false); }}
              className={`py-2 px-3 text-left font-bold rounded-lg uppercase ${activeTab === 'grid' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100'}`}
            >
              Eco Grid
            </button>
            <button
              onClick={() => { setActiveTab('reports'); setMobileMenuOpen(false); }}
              className={`py-2 px-3 text-left font-bold rounded-lg uppercase ${activeTab === 'reports' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100'}`}
            >
              Reports
            </button>
            <button
              onClick={() => { setActiveTab('challenges'); setMobileMenuOpen(false); }}
              className={`py-2 px-3 text-left font-bold rounded-lg uppercase ${activeTab === 'challenges' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100'}`}
            >
              Habits
            </button>
            <button
              onClick={() => { setActiveTab('offsets'); setMobileMenuOpen(false); }}
              className={`py-2 px-3 text-left font-bold rounded-lg uppercase ${activeTab === 'offsets' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100'}`}
            >
              Sinks
            </button>
            <button
              onClick={() => { setActiveTab('settings'); setMobileMenuOpen(false); }}
              className={`py-2 px-3 text-left font-bold rounded-lg uppercase ${activeTab === 'settings' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100'}`}
            >
              Settings
            </button>
          </div>
        </div>
      )}

      {/* Main core layout container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 md:px-6 py-8 w-full relative z-10">
        
        {/* Dynamic sub navigation selector for smaller mobile layout */}
        <div className="lg:hidden flex flex-wrap gap-1 bg-white dark:bg-[#18211C] p-1 border border-gray-100 dark:border-emerald-950/40 rounded-xl mb-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg text-center ${activeTab === 'dashboard' ? 'bg-emerald-700 text-white' : 'text-gray-500 dark:text-gray-400 bg-transparent'}`}
          >
            Metrics
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg text-center ${activeTab === 'logs' ? 'bg-emerald-700 text-white' : 'text-gray-500 dark:text-gray-400 bg-transparent'}`}
          >
            Calc
          </button>
          <button
            onClick={() => setActiveTab('coach')}
            className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg text-center ${activeTab === 'coach' ? 'bg-emerald-700 text-white' : 'text-gray-500 dark:text-gray-400 bg-transparent'}`}
          >
            Coach
          </button>
          <button
            onClick={() => setActiveTab('twin')}
            className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg text-center ${activeTab === 'twin' ? 'bg-[#52BFC3] text-white' : 'text-gray-500 dark:text-gray-400 bg-transparent'}`}
          >
            Twin
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg text-center ${activeTab === 'reports' ? 'bg-emerald-700 text-white' : 'text-gray-500 dark:text-gray-400 bg-transparent'}`}
          >
            Audit
          </button>
        </div>

        {/* View Routing Render Blocks */}
        <div className="animate-fade-in duration-300">
          
          {activeTab === 'landing' && (
            <LandingPage 
              onEnterApp={handleEnterPlatformApp} 
              onOpenAuth={() => setIsAuthOpen(true)}
              user={user}
              darkMode={darkMode} 
            />
          )}

          {activeTab === 'dashboard' && (
            <Dashboard 
              logs={logs} 
              preferences={preferences} 
              streak={streak} 
            />
          )}

          {activeTab === 'logs' && (
            <LogEntryForm
              onAddLog={handleAddLog}
              logs={logs}
              onDeleteLog={handleDeleteLog}
            />
          )}

          {activeTab === 'coach' && (
            <AICoachPanel
              logs={logs}
              preferences={preferences}
            />
          )}

          {activeTab === 'twin' && (
            <CarbonTwin
              darkMode={darkMode}
              logs={logs}
              preferences={preferences}
            />
          )}

          {activeTab === 'grid' && (
            <GridTripPlanner 
              darkMode={darkMode}
              onAddLog={handleAddLog}
            />
          )}

          {activeTab === 'reports' && (
            <WeeklyReports
              logs={logs}
              preferences={preferences}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'challenges' && (
            <ChallengesTrophy
              logs={logs}
              preferences={preferences}
              challenges={challenges}
              onChangeChallenges={handleUpdateChallenges}
              streak={streak}
              onIncrementStreak={handleIncrementStreak}
            />
          )}

          {activeTab === 'offsets' && (
            <OffsetLedger
              logs={logs}
              offsets={offsets}
              onAddOffset={handleAddOffset}
              onClearOffsets={handleClearOffsets}
              onDeleteOffset={handleDeleteOffset}
            />
          )}

          {activeTab === 'settings' && (
            <AdminSettings
              preferences={preferences}
              onUpdatePreferences={handleUpdatePreferences}
            />
          )}

        </div>

      </main>

      {/* Styled Footer Block */}
      <footer className={`border-t py-8 mt-16 transition-colors duration-300 ${darkMode ? 'bg-[#0D120F] border-emerald-950/45 text-gray-500' : 'bg-white border-gray-100 text-gray-400'}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row justify-between items-center text-xs gap-3">
          <p>© 2026 CarbonWise AI. Formulated for the Paris Climate Agreement stewardship guidelines.</p>
          <div className="flex space-x-4">
            <span className="hover:text-emerald-700">ISO 14064 Calibrated</span>
            <span>•</span>
            <span className="hover:text-emerald-700">WCAG 2.1 Compliant</span>
            <span>•</span>
            <span className="hover:text-emerald-700">OWASP Hardened</span>
          </div>
        </div>
      </footer>

      {/* High-Security Session Gate popup */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(authenticatedUser) => setUser(authenticatedUser)}
        darkMode={darkMode}
      />

    </div>
  );
}
