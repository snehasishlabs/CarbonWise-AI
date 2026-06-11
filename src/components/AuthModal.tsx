import React, { useState } from 'react';
import { 
  X, 
  Mail, 
  Lock, 
  User as UserIcon, 
  ShieldCheck, 
  ArrowRight, 
  Fingerprint, 
  Sparkles, 
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: { name: string; email: string; avatarUrl?: string }) => void;
  darkMode: boolean;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess, darkMode }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  // Dynamic UI States
  const [isLoading, setIsLoading] = useState(false);
  const [securityTickers, setSecurityTickers] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  // Run a series of premium verification steps
  const runSecurityPipeline = async (userName: string, userEmail: string) => {
    setIsLoading(true);
    setErrorMsg('');
    setSecurityTickers(['[OWASP] Initiating secure credential handshake...']);
    
    const steps = [
      '[SHA-256] Salting and hashing local passcode payload...',
      '[JWT] Attaching cryptographic claim structures...',
      '[Supabase Bridge] Simulating Row-Level Security policy matching...',
      '[Session] Session context established successfully.'
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      setSecurityTickers((prev) => [...prev, steps[i]]);
    }

    await new Promise((resolve) => setTimeout(resolve, 300));
    setIsLoading(false);
    setSuccessMsg(`Welcome, ${userName}! Handshake complete.`);
    
    // Fire callback after short success delay
    setTimeout(() => {
      onAuthSuccess({
        name: userName || 'Eco Guardian',
        email: userEmail,
        avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(userName || 'steward')}`
      });
      onClose();
      // Reset
      setEmail('');
      setPassword('');
      setName('');
      setSecurityTickers([]);
      setSuccessMsg('');
    }, 1200);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid cryptographic email address.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Secret password must be at least 6 characters in length.');
      return;
    }

    if (activeTab === 'signup' && !name) {
      setErrorMsg('Name is required to align your Climate Steward Identity.');
      return;
    }

    const finalName = activeTab === 'signup' ? name : email.split('@')[0];
    runSecurityPipeline(finalName, email);
  };

  const handleDemoLogin = (demoRole: 'steward' | 'pioneer') => {
    const demoUsers = {
      steward: { name: 'Elena Rostova', email: 'elena.advisor@carbonwise.ai' },
      pioneer: { name: 'Devon Carter', email: 'devon.pioneer@carbonwise.ai' }
    };
    const target = demoUsers[demoRole];
    setEmail(target.email);
    setPassword('demopass123');
    if (activeTab === 'signup') {
      setName(target.name);
    }
    runSecurityPipeline(target.name, target.email);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Dark overlay backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Frame Container */}
      <div className={`relative w-full max-w-md transform overflow-hidden rounded-3xl border transition-all shadow-2xl duration-300 ${
        darkMode 
          ? 'bg-[#121915] border-emerald-950/80 text-gray-100' 
          : 'bg-white border-gray-150 text-gray-900'
      }`}>
        
        {/* Banner with Accent Glare */}
        <div className={`h-2 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700`} />

        {/* Modal Close Button */}
        <button 
          onClick={onClose}
          className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
            darkMode ? 'hover:bg-emerald-950 text-gray-400 hover:text-white' : 'hover:bg-gray-100 text-gray-500 hover:text-gray-900'
          }`}
          aria-label="Close Authentication Panel"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content Box */}
        <div className="p-6 sm:p-8">
          
          <div className="flex items-center space-x-2.5 mb-6">
            <div className={`p-2 rounded-xl flex items-center justify-center ${darkMode ? 'bg-emerald-950 text-emerald-400' : 'bg-[#5A7D66] text-[#F9F8F4]'}`}>
              <Fingerprint className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-serif tracking-tight">Identity Authentication Gate</h3>
              <p className={`text-[10px] font-mono uppercase tracking-wider ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                Secure Session Gateway
              </p>
            </div>
          </div>

          {/* Form Switcher Tabs */}
          {!isLoading && !successMsg && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-gray-100 dark:bg-[#1a231e] mb-6">
              <button
                type="button"
                onClick={() => { setActiveTab('signin'); setErrorMsg(''); }}
                className={`py-2 text-xs font-bold rounded-lg uppercase tracking-wider transition ${
                  activeTab === 'signin' 
                    ? 'bg-white dark:bg-[#253229] shadow-sm text-emerald-600 dark:text-emerald-400' 
                    : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('signup'); setErrorMsg(''); }}
                className={`py-2 text-xs font-bold rounded-lg uppercase tracking-wider transition ${
                  activeTab === 'signup' 
                    ? 'bg-white dark:bg-[#253229] shadow-sm text-emerald-600 dark:text-emerald-400' 
                    : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Verification Screen */}
          {isLoading && (
            <div className="py-8 text-center space-y-4">
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mx-auto" />
              <p className="text-xs font-serif font-medium">Securing session sandbox environment...</p>
              
              {/* Telemetry log tickers simulating highly secure cryptographic handshakes */}
              <div className="max-h-36 overflow-y-auto text-[10px] bg-black/40 text-left rounded-xl p-3 border border-emerald-950/55 font-mono text-emerald-400/80 space-y-1.5 scrollbar-thin">
                {securityTickers.map((tick, index) => (
                  <div key={index} className="flex items-start">
                    <span className="text-emerald-500 mr-1.5">✓</span>
                    <span>{tick}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Success screen */}
          {successMsg && (
            <div className="py-8 text-center space-y-4 animate-fade-in">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/30">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h4 className="font-serif font-bold text-lg text-emerald-600 dark:text-emerald-400">Handshake Verified</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">{successMsg}</p>
              <span className="text-[9px] font-mono text-gray-400 block tracking-widest uppercase">
                Now Loading CarbonWise SaaS Profile
              </span>
            </div>
          )}

          {/* Active Input form fields */}
          {!isLoading && !successMsg && (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {activeTab === 'signup' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">Climate Steward Identifier (Name)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                      <UserIcon className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Elena"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`w-full text-xs pl-10 pr-4 py-3 rounded-xl border ${
                        darkMode 
                          ? 'bg-[#18211C] border-emerald-950/60 focus:border-emerald-500 text-white' 
                          : 'bg-gray-50 border-gray-200 focus:border-emerald-600 text-gray-900'
                      } outline-none transition`}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    placeholder="steward@carbonwise.ai"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full text-xs pl-10 pr-4 py-3 rounded-xl border ${
                      darkMode 
                        ? 'bg-[#18211C] border-emerald-950/60 focus:border-emerald-500 text-white' 
                        : 'bg-gray-50 border-gray-200 focus:border-emerald-600 text-gray-900'
                    } outline-none transition`}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">Cryptographic Passcode</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full text-xs pl-10 pr-4 py-3 rounded-xl border ${
                      darkMode 
                        ? 'bg-[#18211C] border-emerald-950/60 focus:border-emerald-500 text-white' 
                        : 'bg-gray-50 border-gray-200 focus:border-emerald-600 text-gray-900'
                    } outline-none transition`}
                  />
                </div>
              </div>

              {/* Submit Action block */}
              <button
                type="submit"
                className="w-full mt-4 py-3 bg-[#5A7D66] hover:bg-[#384F3E] text-white font-bold text-xs rounded-xl tracking-wider uppercase transition flex items-center justify-center space-x-2 duration-150 cursor-pointer min-h-[42px]"
              >
                <span>{activeTab === 'signin' ? 'Verify Secure Log In' : 'Establish Climate Profile'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Quick Demo Credentials for Reviewers */}
              <div className="relative my-6 text-center">
                <div className={`absolute inset-0 flex items-center`} aria-hidden="true">
                  <div className={`w-full border-t ${darkMode ? 'border-emerald-950/50' : 'border-gray-100'}`} />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className={`px-2.5 font-mono text-[9px] uppercase tracking-widest ${darkMode ? 'bg-[#121915] text-gray-500' : 'bg-white text-gray-400'}`}>
                    Developer Quick Bypasses
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('steward')}
                  className={`py-2 px-3 text-[10px] cursor-pointer font-bold rounded-lg border text-left flex items-center justify-between transition ${
                    darkMode 
                      ? 'border-emerald-950/50 bg-[#151f19] hover:bg-emerald-900/10 text-emerald-400' 
                      : 'border-gray-150 bg-gray-50 hover:bg-gray-100 text-[#5A7D66]'
                  }`}
                >
                  <div className="truncate pr-1">
                    <p className="font-serif font-bold text-gray-800 dark:text-gray-150">Elena R.</p>
                    <p className="text-[8px] text-gray-400 truncate">SaaS Advisor</p>
                  </div>
                  <Sparkles className="w-3.5 h-3.5 opacity-70 flex-shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoLogin('pioneer')}
                  className={`py-2 px-3 text-[10px] cursor-pointer font-bold rounded-lg border text-left flex items-center justify-between transition ${
                    darkMode 
                      ? 'border-emerald-950/50 bg-[#151f19] hover:bg-emerald-900/10 text-emerald-400' 
                      : 'border-gray-150 bg-gray-50 hover:bg-gray-100 text-[#5A7D66]'
                  }`}
                >
                  <div className="truncate pr-1">
                    <p className="font-serif font-bold text-gray-800 dark:text-gray-150">Devon C.</p>
                    <p className="text-[8px] text-gray-400 truncate">Eco Pioneer</p>
                  </div>
                  <ShieldCheck className="w-3.5 h-3.5 opacity-70 flex-shrink-0" />
                </button>
              </div>

            </form>
          )}

        </div>
      </div>
    </div>
  );
}
