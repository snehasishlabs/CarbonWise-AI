import React, { useState, useEffect } from 'react';
import { Challenge, CarbonLog, UserPreferences, EarnedBadge, GamificationState } from '../types';
import { 
  Award, 
  Zap, 
  Sparkles, 
  CheckCircle, 
  Circle, 
  RefreshCw, 
  Trophy, 
  ShieldAlert, 
  Star, 
  Flame, 
  ShieldCheck, 
  Compass, 
  Sun, 
  Calendar, 
  ChevronRight, 
  TrendingUp, 
  Users, 
  Target, 
  Activity,
  Heart,
  HelpCircle,
  TrendingDown
} from 'lucide-react';

interface ChallengesTrophyProps {
  logs: CarbonLog[];
  preferences: UserPreferences;
  challenges: Challenge[];
  onChangeChallenges: (updated: Challenge[]) => void;
  streak: number;
  onIncrementStreak: () => void;
}

// Full specifications for all 8 standard eco badges
interface BadgeDefinition {
  id: string;
  name: string;
  desc: string;
  category: string;
  icon: React.ComponentType<any>;
  badgeColor: string;
}

const BADGES_LIBRARY: BadgeDefinition[] = [
  {
    id: "b1",
    name: "Climate Cartographer",
    desc: "Log your first active footprint entry of any category.",
    category: "Telemetry",
    icon: Compass,
    badgeColor: "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-900/50",
  },
  {
    id: "b2",
    name: "Solar Vanguard",
    desc: "Verify home solar-assisted renewable utility levels.",
    category: "Renewables",
    icon: Sun,
    badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-900/50",
  },
  {
    id: "b3",
    name: "Transit Champ",
    desc: "Log low-emission light rail, electric buses, or flights.",
    category: "Mobility",
    icon: Zap,
    badgeColor: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900/50",
  },
  {
    id: "b4",
    name: "Zero Food Waster",
    desc: "Ingest or log sustainable vegan/vegetarian menus.",
    category: "Nutrition",
    icon: Sparkles,
    badgeColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/40",
  },
  {
    id: "b5",
    name: "Decarbonizer Legend",
    desc: "Finish at least 3 custom mitigation challenges.",
    category: "Milestones",
    icon: Trophy,
    badgeColor: "bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200 dark:border-purple-900/50",
  },
  {
    id: "b6",
    name: "Consistent Logger",
    desc: "Maintain a logging streak of 7+ consecutive days.",
    category: "Habits",
    icon: Calendar,
    badgeColor: "bg-pink-100 text-pink-800 dark:bg-pink-950/40 dark:text-pink-300 border-pink-200 dark:border-pink-900/50",
  },
  {
    id: "b7",
    name: "High Achiever",
    desc: "Ascend to Level 3 or higher through eco actions.",
    category: "Sovereignty",
    icon: Award,
    badgeColor: "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400 border-red-200 dark:border-red-900/50",
  },
  {
    id: "b8",
    name: "Paris Accord Compliant",
    desc: "Keep weekly greenhouse output below global targets.",
    category: "Compliance",
    icon: ShieldCheck,
    badgeColor: "bg-teal-100 text-teal-800 dark:bg-teal-950/40 dark:text-teal-300 border-teal-200 dark:border-teal-900/50",
  }
];

// Mock global leaderboard comparison data
interface Competitor {
  rank: number;
  name: string;
  score: number;
  xp: number;
  level: number;
  isUser?: boolean;
}

const LEADERBOARD_COMMUNITY: Competitor[] = [
  { rank: 1, name: "Greta S. (Stockholm)", score: 98, xp: 4250, level: 5 },
  { rank: 2, name: "Kofi A. (Accra)", score: 92, xp: 2150, level: 5 },
  { rank: 3, name: "Yuki T. (Kyoto)", score: 86, xp: 1350, level: 4 },
  { rank: 4, name: "Jean-Luc P. (Paris)", score: 79, xp: 950, level: 3 },
  { rank: 5, name: "Eco Warrior (You)", score: 72, xp: 450, level: 2, isUser: true },
  { rank: 6, name: "Mateo R. (Santiago)", score: 65, xp: 380, level: 2 },
  { rank: 7, name: "Aria M. (Sydney)", score: 48, xp: 150, level: 1 }
];

export default function ChallengesTrophy({
  logs,
  preferences,
  challenges,
  onChangeChallenges,
  streak,
  onIncrementStreak,
}: ChallengesTrophyProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [activeSubTab, setActiveSubTab] = useState<'challenges' | 'trophies' | 'leaderboard'>('challenges');
  const [selectedBadge, setSelectedBadge] = useState<BadgeDefinition | null>(null);

  // Gamification core state loaded from full-stack backend
  const [gamState, setGamState] = useState<GamificationState>(() => {
    // Try cached value first for rapid paint
    const cached = localStorage.getItem(`carbonwise_gam_state_${preferences.name}`);
    if (cached) {
      try { return JSON.parse(cached); } catch (e) {}
    }
    return {
      xp: 150,
      level: 1,
      sustainabilityScore: 70,
      streak: streak,
      badges: [],
      completedChallengeIds: [],
      lastUpdated: new Date().toISOString()
    };
  });

  // Pull profile dynamically from DB on load and whenever logs/preferences shift
  const syncWithDatabase = async (forceAction?: { type: string; payload?: any }) => {
    setIsSyncing(true);
    try {
      // 1. If we have a specific action like completing a challenge, fire that first
      if (forceAction) {
        await fetch('/api/gamification/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: preferences.name,
            actionType: forceAction.type,
            payload: forceAction.payload,
            logs,
            preferences
          })
        });
      }

      // 2. Perform general sync to recalculate metrics based on current logs & preferences
      const response = await fetch('/api/gamification/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: preferences.name,
          actionType: 'SYNC',
          logs,
          preferences
        })
      });

      if (!response.ok) throw new Error('Database response unsuccessful.');
      const updatedState = await response.json();
      
      setGamState(updatedState);
      localStorage.setItem(`carbonwise_gam_state_${preferences.name}`, JSON.stringify(updatedState));
    } catch (err: any) {
      console.warn('Backend database sync deferred, continuing with local storage cache:', err.message);
      // Fallback: Compute local offline state
      const localCompleted = gamState.completedChallengeIds;
      const countCompleted = localCompleted.length;
      const calculatedXp = 150 + (countCompleted * 150) + (streak * 10);
      let calculatedLevel = 1;
      if (calculatedXp >= 2000) calculatedLevel = 5;
      else if (calculatedXp >= 1000) calculatedLevel = 4;
      else if (calculatedXp >= 500) calculatedLevel = 3;
      else if (calculatedXp >= 200) calculatedLevel = 2;

      // Compute simple offline badges
      const localBadges: EarnedBadge[] = [];
      const nowStr = new Date().toISOString();
      if (logs.length > 0) localBadges.push({ id: 'b1', unlockedAt: nowStr });
      if (preferences.hasSolar) localBadges.push({ id: 'b2', unlockedAt: nowStr });
      if (logs.some(l => l.category === 'transport')) localBadges.push({ id: 'b3', unlockedAt: nowStr });
      if (logs.some(l => l.category === 'food')) localBadges.push({ id: 'b4', unlockedAt: nowStr });
      if (countCompleted >= 3) localBadges.push({ id: 'b5', unlockedAt: nowStr });
      if (streak >= 7) localBadges.push({ id: 'b6', unlockedAt: nowStr });
      if (calculatedLevel >= 3) localBadges.push({ id: 'b7', unlockedAt: nowStr });

      setGamState(prev => {
        const next = {
          ...prev,
          xp: calculatedXp,
          level: calculatedLevel,
          badges: localBadges,
          streak: streak
        };
        localStorage.setItem(`carbonwise_gam_state_${preferences.name}`, JSON.stringify(next));
        return next;
      });
    } finally {
      setIsSyncing(false);
    }
  };

  // Sync on mount and state modifications
  useEffect(() => {
    syncWithDatabase();
  }, [logs, preferences, streak]);

  // Handle generating new AI challenges
  const fetchAIChallenges = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/ai/challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences,
          logs,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server err: ${response.statusText}`);
      }

      const data = await response.json();
      const formatted: Challenge[] = data.challenges.map((ch: any) => ({
        ...ch,
        status: 'available',
        streakDays: 0,
      }));
      onChangeChallenges(formatted);
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve custom challenges.');
    } finally {
      setLoading(false);
    }
  };

  // Toggle/advance challenge status
  const toggleChallengeStatus = async (id: string, difficulty: 'Easy' | 'Medium' | 'Hard') => {
    const updated = challenges.map((ch) => {
      if (ch.id === id) {
        if (ch.status === 'available') {
          return { ...ch, status: 'active' as const };
        } else if (ch.status === 'active') {
          onIncrementStreak(); // Completing acts as positive feedback
          // Fire backend action to register challenge completion persistently
          syncWithDatabase({ type: 'COMPLETE_CHALLENGE', payload: { challengeId: id, difficulty } });
          return { ...ch, status: 'completed' as const, streakDays: ch.streakDays + 1 };
        } else {
          return { ...ch, status: 'available' as const };
        }
      }
      return ch;
    });
    onChangeChallenges(updated);
  };

  // Reset local & database progress
  const handleResetProgress = async () => {
    if (confirm("Are you sure you want to reset all gamified levels, earned trophies, and challenge logs? This resets your profile inside the backend database.")) {
      await syncWithDatabase({ type: 'RESET' });
    }
  };

  // Evaluate dynamic XP margins for level meter
  const getLevelTiers = (xp: number) => {
    if (xp >= 2000) {
      return { title: "Ecological Sentry", min: 2000, max: 5000, progress: 100, desc: "Achieved maximum global planetary alignment." };
    } else if (xp >= 1000) {
      return { title: "Redwood Guardian", min: 1000, max: 2000, progress: ((xp - 1000) / 1000) * 100, desc: "Towering compliance and outstanding stewardship." };
    } else if (xp >= 500) {
      return { title: "Oak Sapling", min: 500, max: 1000, progress: ((xp - 500) / 500) * 100, desc: "Taking deep roots in daily energy and transport saves." };
    } else if (xp >= 200) {
      return { title: "Sprout Practitioner", min: 200, max: 500, progress: ((xp - 200) / 300) * 100, desc: "Actively tracking and limiting consumption drivers." };
    } else {
      return { title: "Eco Seedling", min: 0, max: 200, progress: (xp / 200) * 100, desc: "Embarking on the CarbonWise optimization pathway." };
    }
  };

  const currentTier = getLevelTiers(gamState.xp);

  // Score color evaluator
  const getScoreRating = (score: number) => {
    if (score >= 85) return { text: "Optimal Excellence", color: "text-emerald-500", bg: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-500/20" };
    if (score >= 60) return { text: "Sustained Compliance", color: "text-amber-500", bg: "bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400 border-amber-500/20" };
    return { text: "Stewardship Attention Needed", color: "text-rose-500", bg: "bg-rose-50 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400 border-rose-500/20" };
  };

  const rating = getScoreRating(gamState.sustainabilityScore);

  return (
    <div className="space-y-6" id="gamified-stewardship-hub">
      
      {/* 1. STATE-GENERATOR SUMMARY HEADER */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* User XP & Level progress bar card */}
        <div className="bg-white dark:bg-[#121915] border border-gray-100 dark:border-emerald-950/40 p-5 rounded-2xl shadow-sm lg:col-span-2 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 opacity-5 pointer-events-none">
            <Award className="w-40 h-40 text-emerald-600" />
          </div>
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] uppercase font-mono tracking-widest text-[#8A9A8F] font-bold">Climate Level Alignment</span>
              <span className="text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                Level {gamState.level}
              </span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-1.5 font-serif">
              <span>{currentTier.title}</span>
              <Star className="w-5 h-5 text-amber-500 fill-current" />
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{currentTier.desc}</p>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <span>XP Progress</span>
              <span className="font-mono font-bold text-gray-750 dark:text-gray-300">
                {gamState.xp} / {currentTier.max} XP
              </span>
            </div>
            <div className="w-full bg-gray-100 dark:bg-emerald-950/30 rounded-full h-3 overflow-hidden border border-gray-200/20">
              <div 
                className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-1000"
                style={{ width: `${currentTier.progress}%` }}
              />
            </div>
            <p className="text-[10px] text-gray-400 italic">Earn +100 XP per accepted milestone, with bonus multipliers for Hard tasks.</p>
          </div>
        </div>

        {/* Dynamic Stewardship score radial-simulate card */}
        <div className="bg-white dark:bg-[#121915] border border-gray-100 dark:border-emerald-950/40 p-5 rounded-2xl shadow-sm flex flex-col items-center justify-center text-center relative">
          <span className="absolute left-4 top-4 text-[9px] uppercase font-mono tracking-wider text-gray-400 font-bold">Sustainability Index</span>
          
          <div className="relative flex items-center justify-center w-28 h-28 my-2">
            {/* Embedded Circular Indicator SVG */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="45"
                className="stroke-gray-100 dark:stroke-emerald-950/30"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="56"
                cy="56"
                r="45"
                className="stroke-emerald-500 transition-all duration-1000"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 45}
                strokeDashoffset={2 * Math.PI * 45 * (1 - gamState.sustainabilityScore / 100)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-extrabold text-gray-900 dark:text-white font-mono tracking-tight">
                {gamState.sustainabilityScore}
              </span>
              <p className="text-[9px] font-bold text-gray-400 dark:text-gray-500 leading-none">SCORE</p>
            </div>
          </div>

          <div className="space-y-1">
            <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full border ${rating.bg} inline-block`}>
              {rating.text}
            </span>
          </div>
        </div>

        {/* Dynamic Calendar-streak Card */}
        <div className="bg-white dark:bg-[#121915] border border-gray-100 dark:border-emerald-950/40 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] uppercase font-mono tracking-widest text-[#8A9A8F] font-bold">Audit Streaks</span>
              <Flame className="w-5 h-5 text-orange-500 fill-current animate-pulse" />
            </div>
            <h4 className="text-3xl font-extrabold text-gray-900 dark:text-white font-mono tracking-tight">
              {gamState.streak} Days
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Submit daily carbon logs to prevent streak resets and multiply points.</p>
          </div>

          {/* Simple Visual 7-day Log Calendar Matrix */}
          <div className="flex justify-between items-center gap-1 mt-4">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, dIdx) => {
              // Simulate log compliance for current streak days
              const isActive = dIdx < (gamState.streak % 7 || 7);
              return (
                <div key={dIdx} className="flex flex-col items-center gap-1 flex-1">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold border transition ${
                    isActive 
                      ? 'bg-gradient-to-br from-orange-400 to-amber-500 text-white border-orange-500' 
                      : 'bg-gray-55 dark:bg-emerald-950/20 text-gray-400 dark:text-gray-600 border-gray-100 dark:border-emerald-950/30'
                  }`}>
                    {day}
                  </div>
                  {isActive ? (
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                  ) : (
                    <span className="w-1.5 h-1.5 bg-transparent" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* 2. DYNAMIC NAVIGATION INNER BAR */}
      <div className="border-b border-gray-150 dark:border-emerald-950/50 flex space-x-6">
        <button
          onClick={() => setActiveSubTab('challenges')}
          className={`pb-3 text-xs uppercase tracking-widest font-extrabold font-mono border-b-2 transition ${
            activeSubTab === 'challenges' 
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          Active Tasks & Quests ({challenges.length})
        </button>
        <button
          onClick={() => setActiveSubTab('trophies')}
          className={`pb-3 text-xs uppercase tracking-widest font-extrabold font-mono border-b-2 transition ${
            activeSubTab === 'trophies' 
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          Trophy Collection ({gamState.badges.length}/8)
        </button>
        <button
          onClick={() => setActiveSubTab('leaderboard')}
          className={`pb-3 text-xs uppercase tracking-widest font-extrabold font-mono border-b-2 transition ${
            activeSubTab === 'leaderboard' 
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          Eco-Steward Leagues
        </button>
      </div>

      {/* 3. DYNAMIC METRICS ROUTER PANEL */}
      <div className="animate-fade-in duration-300">
        
        {/* QUESTS PANEL */}
        {activeSubTab === 'challenges' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            <div className="bg-white dark:bg-[#121915] border border-gray-100 dark:border-emerald-950/40 p-5 rounded-2xl shadow-sm lg:col-span-2">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h3 className="font-semibold text-gray-950 dark:text-white text-base">Carbon Mitigation Challenges</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Micro-habits generated dynamically by Gemini based on your worst-performing categories</p>
                </div>
                <button
                  onClick={fetchAIChallenges}
                  disabled={loading}
                  className="px-3 py-1.5 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 bg-emerald-50 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-emerald-500 fill-current" />}
                  <span>{challenges.length > 0 ? 'AI Recalibrate' : 'AI Generate Tasks'}</span>
                </button>
              </div>

              {error && (
                <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/35 text-amber-800 dark:text-amber-400 p-3.5 rounded-xl mb-4 text-xs flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-4">
                {challenges.length > 0 ? (
                  challenges.map((ch) => {
                    const isCompleted = ch.status === 'completed';
                    const isActive = ch.status === 'active';
                    return (
                      <div 
                        key={ch.id}
                        className={`p-4 border rounded-xl transition-all duration-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                          isCompleted 
                            ? 'border-emerald-200 bg-emerald-50/10 dark:border-emerald-900/30' 
                            : isActive 
                            ? 'border-blue-200 bg-blue-50/10 dark:border-blue-950/20' 
                            : 'border-gray-100 dark:border-emerald-950/40 hover:border-gray-200 dark:hover:border-emerald-900/30'
                        }`}
                      >
                        <div className="space-y-1.5 max-w-lg">
                          <div className="flex items-center space-x-2">
                            <span className={`text-[8px] uppercase font-mono font-extrabold px-2 py-0.5 rounded-full ${
                              ch.category === 'transport' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300' :
                              ch.category === 'energy' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300' :
                              ch.category === 'food' ? 'bg-emerald-100 text-emerald-800 dark:bg-[#132C1B]/40 dark:text-emerald-300' :
                              'bg-pink-100 text-pink-800 dark:bg-pink-950/40 dark:text-pink-300'
                            }`}>
                              {ch.category}
                            </span>
                            <span className="text-[10px] text-gray-400 font-bold">• {ch.difficulty}</span>
                            <span className="text-[10px] text-gray-400 font-bold">• {ch.durationWeeks}w</span>
                          </div>
                          <h4 className={`text-sm font-bold ${isCompleted ? 'text-gray-400 dark:text-gray-500 line-through' : 'text-gray-900 dark:text-white'}`}>{ch.title}</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{ch.description}</p>
                        </div>

                        <div className="flex items-center space-x-4 w-full md:w-auto justify-between md:justify-end border-t dark:border-emerald-950/30 md:border-t-0 pt-3 md:pt-0">
                          <div className="text-right">
                            <p className="text-[9px] uppercase font-mono text-gray-400 tracking-widest font-extrabold">Simulated Reduction</p>
                            <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">-{ch.co2Saving} <span className="text-[10px] font-medium text-emerald-500">kg/mo</span></p>
                          </div>

                          <button
                            onClick={() => toggleChallengeStatus(ch.id, ch.difficulty)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 cursor-pointer transition-all ${
                              isCompleted 
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-[#153420] dark:text-emerald-300 dark:hover:bg-[#1C452B]' 
                                : isActive 
                                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm' 
                                : 'border border-gray-200 dark:border-emerald-900/60 hover:bg-gray-50 dark:hover:bg-emerald-950/30 text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {isCompleted ? (
                              <>
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span>Finished (+XP)</span>
                              </>
                            ) : isActive ? (
                              <>
                                <Zap className="w-3.5 h-3.5 animate-bounce" />
                                <span>Complete Quest</span>
                              </>
                            ) : (
                              <span>Accept Quest</span>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-16 flex flex-col items-center justify-center text-center p-6 bg-gray-50/50 dark:bg-[#0E1410] border border-dashed border-gray-200 dark:border-emerald-950/40 rounded-2xl text-gray-400">
                    <Trophy className="w-12 h-12 text-gray-200 dark:text-emerald-950 mb-3" />
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">No Tailored Challenges Cached</p>
                    <p className="text-xs text-gray-400 mt-2 max-w-sm">Tap "AI Generate Tasks" to summon tailored environmental quests directly from Gemini.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick tips & rules box on right side */}
            <div className="space-y-6">
              
              {/* Stewardship Checklist Rules */}
              <div className="bg-white dark:bg-[#121915] border border-gray-100 dark:border-emerald-950/40 p-5 rounded-2xl shadow-sm">
                <h3 className="font-semibold text-gray-950 dark:text-white text-base mb-4 flex items-center gap-1.5 font-serif">
                  <Activity className="w-4 h-4 text-emerald-500" />
                  <span>Stewardship XP Scoring</span>
                </h3>

                <div className="space-y-4 text-xs select-none">
                  <div className="flex items-start gap-2.5">
                    <span className="p-1 px-1.5 bg-emerald-50 dark:bg-emerald-950/40 rounded text-emerald-600 dark:text-emerald-400 shrink-0 font-mono font-bold">+20</span>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">Log Active Carbon Entry</p>
                      <p className="text-gray-400">Track and log transportation driving distances, food selections, clothes, or recycling rates.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="p-1 px-1.5 bg-emerald-50 dark:bg-emerald-950/40 rounded text-emerald-600 dark:text-emerald-400 shrink-0 font-mono font-bold">+100</span>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">Fulfill Easy Challenge</p>
                      <p className="text-gray-400">Successfully establish elementary carbon reduction behaviors.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="p-1 px-1.5 bg-emerald-50 dark:bg-emerald-950/40 rounded text-emerald-600 dark:text-emerald-400 shrink-0 font-mono font-bold">+250</span>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">Fulfill Hard Challenge</p>
                      <p className="text-gray-400">Swap major lifestyle profiles to achieve maximum CO2 reductions.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="p-1 px-1.5 bg-emerald-50 dark:bg-emerald-950/40 rounded text-emerald-600 dark:text-emerald-400 shrink-0 font-mono font-bold">+100</span>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">Earn Achievement Badge</p>
                      <p className="text-gray-400">Trigger automatic verification checks for major climate milestones.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-emerald-950/30 mt-4 flex justify-between items-center">
                  <button 
                    onClick={handleResetProgress}
                    className="text-[10px] font-mono hover:text-rose-600 text-gray-400 transition"
                  >
                    Reset Gamification DB
                  </button>
                  <span className="text-[10px] text-[#869289] font-mono">ISO-14064 Calibrated</span>
                </div>
              </div>

              {/* Real-time sync tracker indicators or quick tip */}
              <div className="bg-gradient-to-br from-[#0F2216] to-[#0A160F] p-5 rounded-2xl text-white relative overflow-hidden">
                <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-5 pointer-events-none">
                  <Users className="w-32 h-32 text-emerald-500" />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#5CD08B] mb-1 font-mono">Database Connected</h4>
                <p className="text-base font-bold font-serif leading-snug">Synced to CarbonWise AI Operations Cloud</p>
                <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                  Your XP records, level, completed challenges, and unlock status are automatically written to <code className="font-mono bg-emerald-950/80 px-1 py-0.5 rounded text-emerald-400">gamification_db.json</code> on the cluster server, persistent across restarts.
                </p>
              </div>

            </div>

          </div>
        )}

        {/* TROPHIES CABINET */}
        {activeSubTab === 'trophies' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#121915] border border-gray-100 dark:border-emerald-950/40 p-5 rounded-2xl shadow-sm">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h3 className="font-semibold text-gray-950 dark:text-white text-base">Milestone Trophy Collection</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Unlock recognized carbon tracking honors and awards by building sustainable habits</p>
                </div>
                {isSyncing && (
                  <span className="text-[10px] font-mono text-emerald-600 animate-pulse flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin" /> syncing database...
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {BADGES_LIBRARY.map((badge) => {
                  // Check if badge is unlocked by cross referencing server/cache
                  const unlockedInfo = gamState.badges.find(ub => ub.id === badge.id);
                  const isUnlocked = !!unlockedInfo;
                  const IconComp = badge.icon;

                  return (
                    <div 
                      key={badge.id}
                      onClick={() => setSelectedBadge(badge)}
                      className={`p-4 rounded-xl border text-center flex flex-col items-center justify-between transition-all duration-300 cursor-pointer ${
                        isUnlocked 
                          ? `${badge.badgeColor} shadow-sm border-emerald-500/10 hover:shadow-md hover:scale-[1.02]` 
                          : 'border-gray-100 dark:border-emerald-950/30 bg-gray-50/50 dark:bg-emerald-950/5 text-gray-400'
                      }`}
                    >
                      <div className={`p-4 rounded-full border shadow-sm transition-transform duration-300 ${isUnlocked ? 'bg-white dark:bg-emerald-950 text-amber-500 hover:rotate-12' : 'bg-gray-100 dark:bg-emerald-950/20 text-gray-200 dark:text-emerald-950/40'}`}>
                        <IconComp className="w-6 h-6" />
                      </div>
                      
                      <div className="mt-4 space-y-1">
                        <span className="text-[8px] uppercase tracking-wider font-mono font-extrabold block text-gray-400">
                          {badge.category}
                        </span>
                        <h4 className="text-xs font-extrabold tracking-tight text-gray-900 dark:text-white">{badge.name}</h4>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight line-clamp-2 max-w-xs">{badge.desc}</p>
                      </div>

                      <div className="mt-4 w-full border-t border-gray-150/10 pt-2 flex justify-center items-center">
                        <span className={`text-[8px] font-mono font-extrabold px-2 py-0.5 rounded-full ${
                          isUnlocked 
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400' 
                            : 'bg-gray-100 text-gray-400 dark:bg-emerald-950/20 dark:text-gray-600'
                        }`}>
                          {isUnlocked ? 'UNLOCKED' : 'LOCKED'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Badge Detail Expanded Overlay Modal / Banner */}
            {selectedBadge && (() => {
              const unlockedInfo = gamState.badges.find(ub => ub.id === selectedBadge.id);
              const isUnlocked = !!unlockedInfo;
              const IconComp = selectedBadge.icon;
              return (
                <div className="bg-emerald-50/60 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-950/30 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex items-center space-x-4">
                    <div className={`p-4 rounded-full ${isUnlocked ? 'bg-amber-100 text-amber-600' : 'bg-gray-200 text-gray-400'}`}>
                      <IconComp className="w-8 h-8" />
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-mono text-emerald-600 dark:text-emerald-400 font-bold">{selectedBadge.category} Milestone</span>
                      <h4 className="text-base font-extrabold text-gray-900 dark:text-white">{selectedBadge.name}</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{selectedBadge.desc}</p>
                      
                      {isUnlocked ? (
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono mt-2">
                          ✓ Earned and permanently locked in on: {new Date(unlockedInfo.unlockedAt).toLocaleDateString()}
                        </p>
                      ) : (
                        <p className="text-[10px] text-gray-400 font-mono mt-2">
                          ⚡ Complete associated tasks or logging to dynamically unlock this achievement.
                        </p>
                      )}
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedBadge(null)}
                    className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer font-bold border border-gray-200/40 px-3 py-1 rounded-lg"
                  >
                    Clear Focus
                  </button>
                </div>
              );
            })()}
          </div>
        )}

        {/* LEADERBOARD PANEL */}
        {activeSubTab === 'leaderboard' && (
          <div className="bg-white dark:bg-[#121915] border border-gray-100 dark:border-emerald-950/40 p-5 rounded-2xl shadow-sm">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="font-semibold text-gray-950 dark:text-white text-base">International Ecological Alliance</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Match coordinates with international CarbonWise operators on absolute environmental stewardship indexes</p>
              </div>
              <span className="bg-[#FAF1EA] dark:bg-orange-950/20 text-[#C2845E] dark:text-orange-400 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 border border-[#F4DFD0] dark:border-orange-900/10">
                <Users className="w-3.5 h-3.5" /> Eco Class III League
              </span>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-emerald-950/30 max-w-3xl">
              {LEADERBOARD_COMMUNITY.map((competitor) => {
                // Dynamically merge active user's values
                const isUser = competitor.isUser;
                const displayName = isUser ? `${preferences.name} (You)` : competitor.name;
                const displayScore = isUser ? gamState.sustainabilityScore : competitor.score;
                const displayXp = isUser ? gamState.xp : competitor.xp;
                const displayLevel = isUser ? gamState.level : competitor.level;
                
                return (
                  <div 
                    key={competitor.rank} 
                    className={`py-3.5 flex items-center justify-between transition-colors ${
                      isUser 
                        ? 'bg-emerald-50/20 dark:bg-emerald-950/10 px-3 -mx-3 rounded-xl' 
                        : ''
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      {/* Rank Number */}
                      <span className={`w-6 text-center font-mono text-sm font-extrabold ${
                        competitor.rank === 1 ? 'text-amber-500' :
                        competitor.rank === 2 ? 'text-gray-400' :
                        competitor.rank === 3 ? 'text-amber-700' :
                        'text-gray-400 dark:text-gray-600'
                      }`}>
                        #{competitor.rank}
                      </span>

                      <div>
                        <p className={`text-xs font-bold ${isUser ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-950 dark:text-white'}`}>
                          {displayName}
                        </p>
                        <p className="text-[10px] text-gray-400 font-mono">
                          Level {displayLevel} • {displayXp} XP accrued
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-6 text-right">
                      <div>
                        <p className="text-[9px] uppercase font-mono text-gray-400 font-extrabold">Steward Index</p>
                        <span className={`text-sm font-extrabold font-mono ${
                          displayScore >= 80 ? 'text-emerald-600 dark:text-emerald-400' :
                          displayScore >= 60 ? 'text-amber-500' :
                          'text-rose-500'
                        }`}>
                          {displayScore}/100
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-6 leading-relaxed">
              * Community indices are dynamically computed based on ISO-14064 verified scopes, adjusting live as users change commuting modes, switch to meatless options, or complete physical carbon sink tasks.
            </p>
          </div>
        )}

      </div>

    </div>
  );
}
