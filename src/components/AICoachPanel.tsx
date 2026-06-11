import React, { useState, useEffect } from 'react';
import { CarbonLog, UserPreferences, CategoryType, EMISSION_FACTORS } from '../types';
import { 
  Sparkles, 
  MessageSquare, 
  ArrowRight, 
  Download, 
  Send, 
  RefreshCw, 
  AlertCircle, 
  Info, 
  Calendar, 
  Brain, 
  Sliders, 
  CheckSquare, 
  Square, 
  Check, 
  Activity, 
  Leaf, 
  Lightbulb, 
  Flame,
  Award
} from 'lucide-react';

interface AICoachPanelProps {
  logs: CarbonLog[];
  preferences: UserPreferences;
}

type SubTabType = 'chat' | 'weekly-plan' | 'recommendations' | 'behavioral' | 'sandbox';

export default function AICoachPanel({ logs, preferences }: AICoachPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>('chat');
  
  // General Q&A / Audit States
  const [report, setReport] = useState<string>(() => {
    return localStorage.getItem('carbonwise_coach_audit') || '';
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [userQuery, setUserQuery] = useState<string>('');

  // Weekly Plan States
  const [weeklyPlan, setWeeklyPlan] = useState<string>(() => {
    return localStorage.getItem('carbonwise_coach_weekly_plan') || '';
  });
  const [weeklyLoading, setWeeklyLoading] = useState<boolean>(false);
  const [weeklyError, setWeeklyError] = useState<string>('');
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>(() => {
    const cached = localStorage.getItem('carbonwise_coach_tasks');
    return cached ? JSON.parse(cached) : {};
  });

  // Behavioral States
  const [behavioralPlan, setBehavioralPlan] = useState<string>(() => {
    return localStorage.getItem('carbonwise_coach_behavioral') || '';
  });
  const [behavioralLoading, setBehavioralLoading] = useState<boolean>(false);
  const [behavioralError, setBehavioralError] = useState<string>('');

  // Sandbox States
  const [sandboxTransitKm, setSandboxTransitKm] = useState<number>(30);
  const [sandboxMeatlessDays, setSandboxMeatlessDays] = useState<number>(2);
  const [sandboxSolarKwh, setSandboxSolarKwh] = useState<number>(5);
  const [sandboxRecyclingRatio, setSandboxRecyclingRatio] = useState<number>(50);
  const [sandboxThermostatOffset, setSandboxThermostatOffset] = useState<'none' | 'cool-2' | 'warm-2'>('none');
  const [sandboxEval, setSandboxEval] = useState<string>(() => {
    return localStorage.getItem('carbonwise_coach_sandbox_eval') || '';
  });
  const [sandboxLoading, setSandboxLoading] = useState<boolean>(false);
  const [sandboxError, setSandboxError] = useState<string>('');

  // Persistent Storage Sync
  useEffect(() => {
    localStorage.setItem('carbonwise_coach_audit', report);
  }, [report]);

  useEffect(() => {
    localStorage.setItem('carbonwise_coach_weekly_plan', weeklyPlan);
  }, [weeklyPlan]);

  useEffect(() => {
    localStorage.setItem('carbonwise_coach_behavioral', behavioralPlan);
  }, [behavioralPlan]);

  useEffect(() => {
    localStorage.setItem('carbonwise_coach_sandbox_eval', sandboxEval);
  }, [sandboxEval]);

  useEffect(() => {
    localStorage.setItem('carbonwise_coach_tasks', JSON.stringify(completedTasks));
  }, [completedTasks]);

  // Determine highest emission driver
  const categoryTotals: Record<CategoryType, number> = { transport: 0, energy: 0, food: 0, shopping: 0, waste: 0 };
  let totalLogsCO2e = 0;
  logs.forEach(log => {
    // Graceful handling to prevent runtime key lookup crashes
    const cat = log.category || 'energy';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + log.co2e;
    totalLogsCO2e += log.co2e;
  });

  const highestCategory = (Object.entries(categoryTotals).reduce((a, b) => a[1] > b[1] ? a : b)[0]) as CategoryType;

  // Sandbox instant calculations (Deterministic physics mode)
  const calcSandboxSavings = () => {
    const tSavings = sandboxTransitKm * EMISSION_FACTORS.transport.petrol; // replace driving with active
    const fSavings = sandboxMeatlessDays * (EMISSION_FACTORS.food['heavy-meat'] - EMISSION_FACTORS.food.vegan); // replace heavy meat days with vegan
    const eSavings = (sandboxSolarKwh * EMISSION_FACTORS.energy.electricityGrid) + (sandboxThermostatOffset !== 'none' ? 1.5 : 0);
    const wSavings = (sandboxRecyclingRatio / 100) * 1.5 * EMISSION_FACTORS.waste.landfill; // divert waste landfill to recycle
    return tSavings + fSavings + eSavings + wSavings;
  };

  const currentSandboxSavings = calcSandboxSavings();

  // API Action: Trigger general Audit or conversation chat
  const triggerAudit = async (customPromptExtension?: string) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences,
          logs,
          customPromptExtension: customPromptExtension || '',
          action: 'audit'
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please wait 1 minute before generating again.');
        }
        throw new Error(`Server returned error: ${response.statusText}`);
      }

      const data = await response.json();
      setReport(data.report || 'No report generated.');
    } catch (err: any) {
      setError(err.message || 'Unable to connect to the Gemini coaching server.');
    } finally {
      setLoading(false);
    }
  };

  // Chat Form Submit
  const submitChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim()) return;

    const query = userQuery;
    setUserQuery('');
    await triggerAudit(query);
  };

  // API Action: Fetch structured 4-week Plan
  const triggerWeeklyPlan = async () => {
    setWeeklyLoading(true);
    setWeeklyError('');
    try {
      const response = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences,
          logs,
          action: 'weekly-plan'
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please wait 1 minute before generating again.');
        }
        throw new Error(`Server returned error: ${response.statusText}`);
      }

      const data = await response.json();
      setWeeklyPlan(data.report || 'No action plan generated.');
    } catch (err: any) {
      setWeeklyError(err.message || 'Unable to fetch the carbon reduction planner.');
    } finally {
      setWeeklyLoading(false);
    }
  };

  // API Action: Fetch behavioral psychology loops
  const triggerBehavioralCoaching = async () => {
    setBehavioralLoading(true);
    setBehavioralError('');
    try {
      const response = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences,
          logs,
          action: 'behavioral'
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please wait 1 minute before generating again.');
        }
        throw new Error(`Server returned error: ${response.statusText}`);
      }

      const data = await response.json();
      setBehavioralPlan(data.report || 'No behavioral plan generated.');
    } catch (err: any) {
      setBehavioralError(err.message || 'Unable to fetch behavioral feedback.');
    } finally {
      setBehavioralLoading(false);
    }
  };

  // API Action: Run AI Evaluation of Sandbox Sliders
  const triggerSandboxEvaluation = async () => {
    setSandboxLoading(true);
    setSandboxError('');
    try {
      const response = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences,
          logs,
          action: 'sandbox',
          sandboxInputs: {
            transportReducedKm: sandboxTransitKm,
            meatlessDays: sandboxMeatlessDays,
            solarKwhDaily: sandboxSolarKwh,
            recyclingRatio: sandboxRecyclingRatio,
            thermostatOffsetType: sandboxThermostatOffset
          }
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please wait 1 minute before generating again.');
        }
        throw new Error(`Server returned error: ${response.statusText}`);
      }

      const data = await response.json();
      setSandboxEval(data.report || 'No sandbox evaluation generated.');
    } catch (err: any) {
      setSandboxError(err.message || 'Unable to run AI sandbox comparison.');
    } finally {
      setSandboxLoading(false);
    }
  };

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  // Convert raw markdown helper to elements safely without external dependencies
  const formatMarkdown = (md: string, planType?: 'weekly' | 'default') => {
    if (!md) return null;
    
    const lines = md.split('\n');
    return lines.map((line, idx) => {
      let trimmed = line.trim();
      
      // Headers
      if (trimmed.startsWith('####')) {
        return <h5 key={idx} className="text-xs font-bold text-[#2D3A32] mt-4 mb-2 uppercase tracking-wide flex items-center"><Activity className="w-3.5 h-3.5 mr-1 text-emerald-600 inline" /> {trimmed.slice(4).trim()}</h5>;
      }
      if (trimmed.startsWith('###')) {
        return <h4 key={idx} className="text-sm font-bold text-[#1F2E24] mt-5 mb-2 border-b border-[#F0EEE9] pb-1.5 flex items-center"><Sparkles className="w-4 h-4 mr-1 text-emerald-600 inline" /> {trimmed.slice(3).trim()}</h4>;
      }
      if (trimmed.startsWith('##')) {
        return <h3 key={idx} className="text-base font-extrabold text-[#111C15] mt-6 mb-3">{trimmed.slice(2).trim()}</h3>;
      }
      if (trimmed.startsWith('#')) {
        return <h2 key={idx} className="text-lg font-black text-emerald-950 mt-6 mb-4">{trimmed.slice(1).trim()}</h2>;
      }

      // Check lists (Interactive if in weekly plan mode)
      if (planType === 'weekly' && trimmed.startsWith('- []')) {
        const taskText = trimmed.slice(4).trim();
        const taskId = `task-${idx}-${taskText.slice(0, 15).replace(/\s+/g, '_')}`;
        const isChecked = !!completedTasks[taskId];
        return (
          <div key={idx} className="flex items-start space-x-2.5 my-2.5 group cursor-pointer" onClick={() => toggleTask(taskId)}>
            <button className="focus:outline-none transition mt-0.5" aria-label="Toggle task checklist item">
              {isChecked ? (
                <div className="bg-[#5A7D66] border border-[#5A7D66] text-white rounded-md p-0.5">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
              ) : (
                <div className="w-4 border border-[#C8C3BC] h-4 rounded-md hover:border-[#5A7D66] bg-white transition" />
              )}
            </button>
            <span className={`text-xs select-none leading-relaxed transition ${isChecked ? 'line-through text-gray-400' : 'text-gray-700 font-medium group-hover:text-gray-900'}`}>
              {parseInlineBold(taskText)}
            </span>
          </div>
        );
      }

      // Bullet Lists
      if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
        const itemText = trimmed.slice(1).trim();
        return (
          <ul key={idx} className="list-disc pl-5 my-1.5 text-xs text-gray-650 leading-relaxed">
            <li>{parseInlineBold(itemText)}</li>
          </ul>
        );
      }

      // Numbered Lists
      if (/^\d+\./.test(trimmed)) {
        const itemText = trimmed.replace(/^\d+\./, '').trim();
        return (
          <ol key={idx} className="list-decimal pl-5 my-1.5 text-xs text-gray-655 leading-relaxed">
            <li>{parseInlineBold(itemText)}</li>
          </ol>
        );
      }

      // Blockquotes
      if (trimmed.startsWith('>')) {
        const quoteText = trimmed.slice(1).trim();
        return (
          <div key={idx} className="border-l-4 border-[#5A7D66] bg-[#FAF9F5] p-3 rounded-r-xl my-3 text-xs italic text-[#3A453E]">
            {parseInlineBold(quoteText)}
          </div>
        );
      }

      // Empty Lines
      if (!trimmed) {
        return <div key={idx} className="h-2" />;
      }

      // Default Paragraph
      return (
        <p key={idx} className="text-xs text-gray-600 my-2 leading-relaxed">
          {parseInlineBold(trimmed)}
        </p>
      );
    });
  };

  const parseInlineBold = (text: string) => {
    const parts = text.split('**');
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-extrabold text-[#1F2E24]">{part}</strong>;
      }
      return part;
    });
  };

  const handleExport = (content: string, filename: string) => {
    if (!content) return;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${filename}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Precompiled Category Recommendation Cards
  const expertSuggestions = [
    {
      category: 'transport',
      icon: '🚗',
      title: 'Ditch Single-Occupancy Commuting',
      text: 'Vehicular transit generates 0.18kg CO2e per kilometer. Transitioning commutes to a subway/rail grid drops this impact to 0.03kg (83% reduction). Carpooling cuts personal emissions in half immediately.',
      saving: '45-90 kg CO2e / month',
      difficulty: 'Easy to Medium'
    },
    {
      category: 'energy',
      icon: '🔌',
      title: 'Tackle the Vampire Load',
      text: 'Standby draw accounts for 5-10% of standard home utility bills. Unplugging televisions, routers, chargers, and desktop systems via a smart timed power strip removes this silent carbon baseline.',
      saving: '15-30 kg CO2e / month',
      difficulty: 'Easy'
    },
    {
      category: 'energy',
      icon: '🌡️',
      title: 'Set and Forget: Eco Thermostat',
      text: 'Nudging your thermostat 2°C down in winter or 2°C up in summer reduces seasonal HVAC grid loads by up to 15%. Pre-programming offsets when sleeping optimizes physical power efficiency.',
      saving: '35-70 kg CO2e / month',
      difficulty: 'Easy'
    },
    {
      category: 'food',
      icon: '🥩',
      title: 'Reprogram High-Methane Proteins',
      text: 'Bovine agriculture generates massive methane (CH4) outputs. Transitioning to vegetable proteins, grains, or lentil stews for just two days per week trims nutritional carbon impacts by 50%.',
      saving: '24-48 kg CO2e / month',
      difficulty: 'Medium'
    },
    {
      category: 'shopping',
      icon: '🛍️',
      title: 'Buy Secondhand or Repair',
      text: 'Manufacturing and fast-fashion distribution emit high quantities of CO2e per dollar. Delaying clothing runs or buying durable thrift items minimizes individual cradle-to-retail scopes.',
      saving: '20-40 kg CO2e / month',
      difficulty: 'Medium'
    },
    {
      category: 'waste',
      icon: '🗑️',
      title: 'Aerobic Composting Diversion',
      text: 'Food waste trapped in anaerobic landfills anaerobically decays to produce high-warming methane gas. Separating food leftovers into a backyard/municipal compost pile yields harmless aerobic decomposition.',
      saving: '12-25 kg CO2e / month',
      difficulty: 'Easy'
    }
  ];

  const filteredSuggestions = expertSuggestions.filter(s => s.category === highestCategory || s.category === 'energy');

  return (
    <div className="bg-white dark:bg-[#121915] border border-gray-150 dark:border-emerald-950/45 p-6 md:p-8 rounded-3xl shadow-sm" id="ai-coach-panel">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-[#F0EEE9] dark:border-emerald-950/45 pb-5 mb-6 gap-4">
        <div>
          <span className="bg-[#FAF1EA] dark:bg-emerald-900/20 text-[#C2845E] dark:text-emerald-400 text-[9px] font-bold tracking-widest uppercase px-3 py-1 rounded-full inline-flex items-center">
            <Sparkles className="w-3 mr-1" /> Gemini Pro Assisted
          </span>
          <h3 className="font-serif font-bold text-gray-800 dark:text-gray-100 text-xl mt-2">CarbonWise AI Coach</h3>
          <p className="text-xs text-[#5C6B61] dark:text-gray-400 mt-1">SaaS-grade behavioral coaching, weekly action checklists, and sandbox simulations</p>
        </div>

        {/* Universal Tab Actions */}
        <div className="flex flex-wrap gap-2">
          {activeSubTab === 'chat' && report && (
            <button
              onClick={() => handleExport(report, `CarbonWise_Advice_${preferences.name}`)}
              className="px-4 py-2 border border-gray-250 dark:border-emerald-800 text-gray-700 dark:text-gray-300 hover:text-gray-900 rounded-full text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 transition duration-150 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Audit</span>
            </button>
          )}
          {activeSubTab === 'weekly-plan' && weeklyPlan && (
            <button
              onClick={() => handleExport(weeklyPlan, `CarbonWise_Weekly_Plan_${preferences.name}`)}
              className="px-4 py-2 border border-gray-250 dark:border-emerald-800 text-gray-700 dark:text-gray-300 hover:text-gray-900 rounded-full text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 transition duration-150 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Plan</span>
            </button>
          )}

          <div className="flex items-center space-x-1 text-xs">
            {activeSubTab === 'chat' && (
              <button
                onClick={() => triggerAudit()}
                disabled={loading}
                className="px-5 py-2 bg-[#5A7D66] hover:bg-[#2D3A32] text-white rounded-full text-xs font-bold uppercase tracking-widest transition flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{report ? 'Refresh Diagnostics' : 'Synthesize Advice'}</span>
              </button>
            )}
            {activeSubTab === 'weekly-plan' && (
              <button
                onClick={triggerWeeklyPlan}
                disabled={weeklyLoading}
                className="px-5 py-2 bg-[#5A7D66] hover:bg-[#2D3A32] text-white rounded-full text-xs font-bold uppercase tracking-widest transition flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
              >
                {weeklyLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Calendar className="w-3.5 h-3.5" />}
                <span>{weeklyPlan ? 'Refresh action steps' : 'Generate Weekly Checklist'}</span>
              </button>
            )}
            {activeSubTab === 'behavioral' && (
              <button
                onClick={triggerBehavioralCoaching}
                disabled={behavioralLoading}
                className="px-5 py-2 bg-[#5A7D66] hover:bg-[#2D3A32] text-white rounded-full text-xs font-bold uppercase tracking-widest transition flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
              >
                {behavioralLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Brain className="w-3.5 h-3.5" />}
                <span>{behavioralPlan ? 'Refresh Roadmaps' : 'Analyze habits'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex border-b border-[#F0EEE9] dark:border-emerald-950/45 pb-px mb-6 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveSubTab('chat')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider relative whitespace-nowrap px-1 transition cursor-pointer flex items-center space-x-1 border-b-2 ${activeSubTab === 'chat' ? 'border-[#5A7D66] text-[#2D3A32] dark:text-emerald-400' : 'border-transparent text-gray-500 hover:text-gray-850'}`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Interactive Advice</span>
        </button>
        <button
          onClick={() => setActiveSubTab('weekly-plan')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider relative whitespace-nowrap px-1 transition cursor-pointer flex items-center space-x-1 border-b-2 ${activeSubTab === 'weekly-plan' ? 'border-[#5A7D66] text-[#2D3A32] dark:text-emerald-400' : 'border-transparent text-gray-500 hover:text-gray-850'}`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Weekly Plans</span>
        </button>
        <button
          onClick={() => setActiveSubTab('recommendations')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider relative whitespace-nowrap px-1 transition cursor-pointer flex items-center space-x-1 border-b-2 ${activeSubTab === 'recommendations' ? 'border-[#5A7D66] text-[#2D3A32] dark:text-emerald-400' : 'border-transparent text-gray-500 hover:text-gray-850'}`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Expert Recommendations</span>
        </button>
        <button
          onClick={() => setActiveSubTab('behavioral')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider relative whitespace-nowrap px-1 transition cursor-pointer flex items-center space-x-1 border-b-2 ${activeSubTab === 'behavioral' ? 'border-[#5A7D66] text-[#2D3A32] dark:text-emerald-400' : 'border-transparent text-gray-500 hover:text-gray-850'}`}
        >
          <Brain className="w-3.5 h-3.5" />
          <span>Behavioral Coaching</span>
        </button>
        <button
          onClick={() => setActiveSubTab('sandbox')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider relative whitespace-nowrap px-1 transition cursor-pointer flex items-center space-x-1 border-b-2 ${activeSubTab === 'sandbox' ? 'border-[#5A7D66] text-[#2D3A32] dark:text-emerald-400' : 'border-transparent text-gray-500 hover:text-gray-850'}`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Mitigation Sandbox</span>
        </button>
      </div>

      {/* Main Tab Views Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side Metadata Panel */}
        <div className="space-y-4 lg:col-span-1">
          
          <div className="bg-[#F9F8F4] dark:bg-[#18211C] border border-[#F0EEE9] dark:border-emerald-950/45 p-5 rounded-2xl text-xs space-y-3">
            <div className="flex items-center text-[#2D3A32] dark:text-gray-200 font-semibold font-serif text-sm">
              <Info className="w-4 h-4 mr-1.5 text-[#5A7D66]" />
              <span>Diagnostics Center</span>
            </div>
            <p className="text-[#5C6B61] dark:text-gray-400 leading-relaxed">The AI coach translates your logged footprint and preferences into specific carbon accounting paths consistent with Paris climate scopes.</p>
            
            <div className="text-[10px] text-gray-500 font-mono pt-2 border-t border-[#F0EEE9] dark:border-emerald-950/45 space-y-2">
              <div className="flex justify-between">
                <span>Active Log Count:</span>
                <span className="text-[#5A7D66] font-bold">{logs.length} items</span>
              </div>
              <div className="flex justify-between">
                <span>Total CO2e Logged:</span>
                <span className="text-orange-600 dark:text-orange-400 font-bold">{totalLogsCO2e.toFixed(1)} kg</span>
              </div>
              <div className="flex justify-between">
                <span>Monthly Target:</span>
                <span className="text-emerald-600 font-bold">{preferences.monthlyTarget} kg</span>
              </div>
              <div className="flex justify-between">
                <span>Primary Carbon Driver:</span>
                <span className="text-red-700 dark:text-red-400 font-extrabold uppercase">{highestCategory || 'None'}</span>
              </div>
              <div className="flex justify-between items-center bg-white dark:bg-emerald-950/20 p-1.5 rounded border border-[#FAF1EA] dark:border-emerald-900/40 mt-1">
                <span className="flex items-center text-[9px] font-sans font-bold text-[#C2845E] dark:text-emerald-400">
                  <Flame className="w-3 mr-0.5 fill-current animate-pulse" /> Streak Level
                </span>
                <span className="text-[#C2845E] dark:text-emerald-400 font-bold">4 days</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-[10px] font-mono font-extrabold text-[#8A9A8F] uppercase tracking-widest">Coaching presets</h4>
            <button
              onClick={() => {
                setActiveSubTab('chat');
                triggerAudit('Provide three short, high-efficiency energy conservation tactics for my heating configurations.');
              }}
              disabled={loading}
              className="w-full text-left p-3.5 border border-[#F0EEE9] dark:border-emerald-950/45 hover:border-[#5A7D66] dark:hover:border-emerald-650 hover:bg-[#F9F8F4] dark:hover:bg-[#18211C] rounded-2xl text-xs font-semibold text-gray-700 dark:text-gray-300 transition flex items-center justify-between cursor-pointer group"
            >
              <span>🏡 Home energy conservation wins</span>
              <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#5A7D66] group-hover:translate-x-1 transition" />
            </button>
            <button
              onClick={() => {
                setActiveSubTab('chat');
                triggerAudit('Compare the typical CO2e food impact of regular beef intake versus poultry or plant options.');
              }}
              disabled={loading}
              className="w-full text-left p-3.5 border border-[#F0EEE9] dark:border-emerald-950/45 hover:border-[#5A7D66] dark:hover:border-emerald-650 hover:bg-[#F9F8F4] dark:hover:bg-[#18211C] rounded-2xl text-xs font-semibold text-gray-700 dark:text-gray-300 transition flex items-center justify-between cursor-pointer group"
            >
              <span>🥗 Green nutrition protein audits</span>
              <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#5A7D66] group-hover:translate-x-1 transition" />
            </button>
            <button
              onClick={() => {
                setActiveSubTab('chat');
                triggerAudit('How much carbon savings do I yield by swapping local fossil fuel car commuting for rail systems?');
              }}
              disabled={loading}
              className="w-full text-left p-3.5 border border-[#F0EEE9] dark:border-emerald-950/45 hover:border-[#5A7D66] dark:hover:border-emerald-650 hover:bg-[#F9F8F4] dark:hover:bg-[#18211C] rounded-2xl text-xs font-semibold text-gray-700 dark:text-gray-300 transition flex items-center justify-between cursor-pointer group"
            >
              <span>✈️ Fuel commutes vs Rail offsets</span>
              <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#5A7D66] group-hover:translate-x-1 transition" />
            </button>
          </div>

        </div>

        {/* Right Side Adaptive Panel */}
        <div className="lg:col-span-2">
          
          {/* Subtab 1: Interactive Chat */}
          {activeSubTab === 'chat' && (
            <div className="flex flex-col h-[420px] border border-[#F0EEE9] dark:border-emerald-950/45 rounded-2xl overflow-hidden bg-[#F9F8F4]/50 dark:bg-emerald-950/10">
              <div className="flex-1 overflow-y-auto p-5 scrollbar-thin scrollbar-thumb-gray-200">
                {error && (
                  <div className="bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 text-red-750 dark:text-red-400 p-4 rounded-lg flex items-start space-x-2 text-xs mb-4">
                    <AlertCircle className="w-4 h-4 mt-0.5" />
                    <div>
                      <p className="font-bold">Execution Warning</p>
                      <p className="mt-0.5">{error}</p>
                    </div>
                  </div>
                )}

                {loading ? (
                  <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-4">
                    <div className="p-3.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full animate-bounce">
                      <Sparkles className="w-8 h-8 animate-spin" />
                    </div>
                    <div>
                      <h4 className="text-gray-800 dark:text-gray-200 font-bold text-sm">Synthesizing Personal Diagnostics...</h4>
                      <p className="text-xs text-gray-400 dark:text-gray-500 max-w-xs mt-1">Applying global emission coefficients and regional carbon budget margins...</p>
                    </div>
                  </div>
                ) : report ? (
                  <div className="space-y-4">
                    {formatMarkdown(report)}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center p-6 text-center text-gray-400">
                    <MessageSquare className="w-10 h-10 text-gray-250 mb-2" />
                    <h4 className="text-sm font-semibold text-gray-500">No AI Advice Synthesized Yet</h4>
                    <p className="text-xs text-gray-400 max-w-xs mt-1">Select a Preset below, prompt the conversational bar, or click 'Synthesize Advice' for a complete carbon footprint audit.</p>
                  </div>
                )}
              </div>

              {/* Chat Input Console */}
              <form onSubmit={submitChat} className="border-t border-[#F0EEE9] dark:border-emerald-950/45 p-3 bg-white dark:bg-[#121915] flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Ask Coach to fine-tune recommendation policies..."
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  disabled={loading}
                  className="flex-1 text-xs border border-gray-200 dark:border-emerald-900/40 rounded-full px-4 py-2.5 bg-transparent dark:text-gray-100 focus:outline-[#5A7D66] focus:ring-1 focus:ring-[#5A7D66]"
                />
                <button
                  type="submit"
                  disabled={loading || !userQuery.trim()}
                  className="p-2.5 bg-[#5A7D66] hover:bg-[#2D3A32] disabled:bg-gray-100 dark:disabled:bg-emerald-950 text-white disabled:text-gray-300 rounded-full transition cursor-pointer"
                  title="Submit carbon query prompt"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}

          {/* Subtab 2: Weekly Plans */}
          {activeSubTab === 'weekly-plan' && (
            <div className="border border-[#F0EEE9] dark:border-emerald-950/45 rounded-2xl bg-[#F9F8F4]/30 dark:bg-emerald-950/10 p-5 h-[420px] overflow-y-auto scrollbar-thin">
              <div className="flex items-center justify-between border-b border-[#F0EEE9] dark:border-emerald-950/45 pb-3 mb-4">
                <div className="flex items-center text-sm font-bold text-gray-800 dark:text-gray-100">
                  <Calendar className="w-4 h-4 mr-1.5 text-[#5A7D66]" />
                  <span>4-Week Guided Reduction Checklist</span>
                </div>
                <div className="text-[10px] bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-400 px-2.5 py-1 rounded-full font-bold flex items-center">
                  <Award className="w-3.5 h-3.5 mr-1" /> Persistent Tracking
                </div>
              </div>

              {weeklyError && (
                <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-xs mb-4">
                  {weeklyError}
                </div>
              )}

              {weeklyLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
                  <div>
                    <h5 className="text-gray-800 dark:text-gray-200 font-bold text-sm">Building Custom 4-Week Activity Loop...</h5>
                    <p className="text-xs text-gray-400 mt-0.5">Adapting tasks to focus on mitigation parameters</p>
                  </div>
                </div>
              ) : weeklyPlan ? (
                <div className="space-y-4">
                  <p className="text-xs text-[#5C6B61] leading-relaxed italic bg-emerald-50/45 dark:bg-emerald-950/25 p-3 rounded-xl border border-emerald-100/30">
                    💡 Click actions directly to toggle completed checks. Your checklist states carry across visits to maintain high-fidelity habits.
                  </p>
                  {formatMarkdown(weeklyPlan, 'weekly')}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-450 space-y-3">
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-900/10 rounded-full text-emerald-600">
                    <Calendar className="w-8 h-8" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-gray-700 dark:text-gray-300 text-sm">No Active Action Plan Generated</h5>
                    <p className="text-xs text-gray-400 max-w-xs mt-1">Tap the 'Generate Weekly Checklist' button in the top right to assemble a tailored 4-week mitigation playbook.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Subtab 3: Recommendations */}
          {activeSubTab === 'recommendations' && (
            <div className="space-y-4 h-[420px] overflow-y-auto pr-1">
              <div className="flex items-center justify-between border-b border-[#F0EEE9] dark:border-emerald-950/45 pb-3">
                <span className="text-xs font-bold text-gray-800 dark:text-gray-100 uppercase tracking-widest flex items-center">
                  <Lightbulb className="w-4 h-4 mr-1 text-[#C2845E]" /> Carbon reduction policies
                </span>
                <span className="text-[10px] text-gray-400 font-mono">Based on ISO 14064 coefficients</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredSuggestions.map((s, idx) => (
                  <div key={idx} className="bg-white dark:bg-[#18211C] p-4 rounded-2xl border border-gray-150 dark:border-emerald-950/45 flex flex-col justify-between hover:shadow-sm transition">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xl" role="img" aria-hidden="true">{s.icon}</span>
                        <span className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 font-mono font-bold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">{s.category}</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-gray-900 dark:text-gray-100 leading-snug">{s.title}</h4>
                      <p className="text-[11px] text-[#5C6B61] dark:text-gray-400 mt-1.5 leading-relaxed">{s.text}</p>
                    </div>
                    <div className="border-t border-[#F9F8F4] dark:border-emerald-950/45 pt-3 mt-3 flex justify-between text-[10px] font-bold">
                      <span className="text-[#C2845E]">Est: {s.saving}</span>
                      <span className="text-emerald-700 dark:text-emerald-400">Difficulty: {s.difficulty}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Subtab 4: Behavioral Coaching */}
          {activeSubTab === 'behavioral' && (
            <div className="border border-[#F0EEE9] dark:border-emerald-950/45 rounded-2xl bg-[#F9F8F4]/30 dark:bg-emerald-950/10 p-5 h-[420px] overflow-y-auto scrollbar-thin">
              <div className="flex items-center justify-between border-b border-[#F0EEE9] dark:border-emerald-950/45 pb-3 mb-4">
                <div className="flex items-center text-sm font-bold text-gray-800 dark:text-gray-100">
                  <Brain className="w-4 h-4 mr-1.5 text-[#5A7D66]" />
                  <span>Habit Redesign Center (Cue, Craving, Reward)</span>
                </div>
              </div>

              {behavioralError && (
                <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-xs mb-4">
                  {behavioralError}
                </div>
               )}

              {behavioralLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
                  <div>
                    <h5 className="text-gray-800 dark:text-gray-200 font-bold text-sm">Decoding habit triggers...</h5>
                    <p className="text-xs text-gray-400 mt-0.5">Reprogramming carbon loops using cognitive behavioral tips</p>
                  </div>
                </div>
              ) : behavioralPlan ? (
                <div className="space-y-4">
                  {formatMarkdown(behavioralPlan)}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-450 space-y-3">
                  <div className="p-3 bg-indigo-50 dark:bg-[#1a1f3c] text-indigo-600 rounded-full">
                    <Brain className="w-8 h-8" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-gray-700 dark:text-gray-300 text-sm">No Habit Analysis Completed</h5>
                    <p className="text-xs text-gray-400 max-w-xs mt-1">Tap the 'Analyze habits' button in the top right to let the AI Coach analyze your roadblocks and suggest a habit loop swap.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Subtab 5: Mitigation Sandbox */}
          {activeSubTab === 'sandbox' && (
            <div className="space-y-5 h-[420px] overflow-y-auto pr-1">
              <div className="bg-[#FAF9F5] dark:bg-[#18211C] p-4 rounded-2xl border border-gray-150 dark:border-emerald-950/45 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-gray-950 dark:text-white uppercase tracking-wider flex items-center">
                    <Sliders className="w-4 h-4 mr-1 text-[#5A7D66]" /> Mitigation Sandbox Projections
                  </h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Toggle weekly levers to visualize projected physical carbon offsets instantly</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-emerald-700 dark:text-emerald-400">-{currentSandboxSavings.toFixed(1)} kg</div>
                  <div className="text-[9px] font-mono font-bold uppercase text-gray-400">Weekly Savings</div>
                </div>
              </div>

              {/* Sliders Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-transparent rounded-2xl border border-gray-100 dark:border-transparent p-1">
                
                {/* Transit Lever */}
                <div className="bg-[#FBFBFA]/70 dark:bg-[#18211C]/50 p-3 rounded-2xl border border-gray-150 dark:border-emerald-950/45 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-gray-800 dark:text-gray-200">
                    <span>🚗 Swap Driving for Transit</span>
                    <span className="text-emerald-700 font-mono font-extrabold">{sandboxTransitKm} km/wk</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="300"
                    step="10"
                    value={sandboxTransitKm} 
                    onChange={(e) => setSandboxTransitKm(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#5A7D66]"
                  />
                  <div className="text-[10px] text-gray-400 italic">Savings: ~{(sandboxTransitKm * EMISSION_FACTORS.transport.petrol).toFixed(1)} kg CO2e / week</div>
                </div>

                {/* Diet Lever */}
                <div className="bg-[#FBFBFA]/70 dark:bg-[#18211C]/50 p-3 rounded-2xl border border-gray-150 dark:border-emerald-950/45 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-gray-800 dark:text-gray-200">
                    <span>🥗 Meatless Diet Days</span>
                    <span className="text-emerald-700 font-mono font-extrabold">{sandboxMeatlessDays} days/wk</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="7" 
                    step="1"
                    value={sandboxMeatlessDays} 
                    onChange={(e) => setSandboxMeatlessDays(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#5A7D66]"
                  />
                  <div className="text-[10px] text-gray-400 italic">Savings: ~{(sandboxMeatlessDays * (EMISSION_FACTORS.food['heavy-meat'] - EMISSION_FACTORS.food.vegan)).toFixed(2)} kg CO2e / week</div>
                </div>

                {/* Solar Lever */}
                <div className="bg-[#FBFBFA]/70 dark:bg-[#18211C]/50 p-3 rounded-2xl border border-gray-150 dark:border-emerald-950/45 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-gray-800 dark:text-gray-200">
                    <span>☀️ Daily Rooftop Solar</span>
                    <span className="text-emerald-700 font-mono font-extrabold">{sandboxSolarKwh} kWh/day</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="30" 
                    step="1"
                    value={sandboxSolarKwh} 
                    onChange={(e) => setSandboxSolarKwh(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#5A7D66]"
                  />
                  <div className="text-[10px] text-gray-400 italic">Savings: ~{(sandboxSolarKwh * EMISSION_FACTORS.energy.electricityGrid).toFixed(1)} kg CO2e / week</div>
                </div>

                {/* Waste diversion */}
                <div className="bg-[#FBFBFA]/70 dark:bg-[#18211C]/50 p-3 rounded-2xl border border-gray-150 dark:border-emerald-950/45 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-gray-800 dark:text-gray-200">
                    <span>♻️ Recycled Waste Diversion</span>
                    <span className="text-emerald-700 font-mono font-extrabold">{sandboxRecyclingRatio}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    step="5"
                    value={sandboxRecyclingRatio} 
                    onChange={(e) => setSandboxRecyclingRatio(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#5A7D66]"
                  />
                  <div className="text-[10px] text-gray-400 italic">Savings: ~{((sandboxRecyclingRatio / 100) * 1.5 * EMISSION_FACTORS.waste.landfill).toFixed(2)} kg CO2e / week</div>
                </div>

                {/* Thermostat Select */}
                <div className="bg-[#FBFBFA]/70 dark:bg-[#18211C]/50 p-3 rounded-2xl border border-gray-150 dark:border-emerald-950/45 space-y-2 md:col-span-2">
                  <div className="flex justify-between text-xs font-bold text-gray-800 dark:text-gray-200">
                    <span>🌡️ Thermostat Energy Conservation Setting</span>
                    <span className="text-emerald-700 font-extrabold font-mono uppercase text-[10px]">
                      {sandboxThermostatOffset === 'none' ? 'Municipal defaults' : sandboxThermostatOffset === 'cool-2' ? 'Vented cooling (A/C +2°C)' : 'Sober heating (-2°C)'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSandboxThermostatOffset('none')}
                      className={`py-1.5 rounded-lg text-[10px] font-bold text-center border transition ${sandboxThermostatOffset === 'none' ? 'bg-[#5A7D66] border-[#5A7D66] text-white' : 'border-gray-200 h-full text-gray-650 hover:bg-gray-50 dark:border-emerald-950/40'}`}
                    >
                      None
                    </button>
                    <button
                      type="button"
                      onClick={() => setSandboxThermostatOffset('cool-2')}
                      className={`py-1.5 rounded-lg text-[10px] font-bold text-center border transition ${sandboxThermostatOffset === 'cool-2' ? 'bg-[#5A7D66] border-[#5A7D66] text-white' : 'border-gray-200 h-full text-gray-650 hover:bg-gray-50 dark:border-emerald-950/40'}`}
                    >
                      A/C +2°C
                    </button>
                    <button
                      type="button"
                      onClick={() => setSandboxThermostatOffset('warm-2')}
                      className={`py-1.5 rounded-lg text-[10px] font-bold text-center border transition ${sandboxThermostatOffset === 'warm-2' ? 'bg-[#5A7D66] border-[#5A7D66] text-white' : 'border-gray-200 h-full text-gray-650 hover:bg-gray-50 dark:border-emerald-950/40'}`}
                    >
                      Heat -2°C
                    </button>
                  </div>
                </div>

              </div>

              {/* Run AI analysis of sandbox configuration */}
              <div className="pt-2 flex flex-col items-stretch space-y-3">
                <button
                  type="button"
                  onClick={triggerSandboxEvaluation}
                  disabled={sandboxLoading}
                  className="w-full py-2.5 bg-[#2D3A32] hover:bg-[#5A7D66] text-white text-xs font-bold uppercase tracking-widest rounded-xl transition flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {sandboxLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-orange-400" />}
                  <span>Evaluate settings with AI Coach</span>
                </button>

                {sandboxError && (
                  <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-xs">
                    {sandboxError}
                  </div>
                )}

                {sandboxEval && (
                  <div className="p-4 bg-emerald-50/40 dark:bg-[#18211C] border border-[#F0EEE9] dark:border-emerald-950/45 rounded-2xl text-xs space-y-4">
                    <div className="flex items-center text-emerald-800 dark:text-emerald-400 font-extrabold border-b border-emerald-100/30 pb-1.5">
                      <Sparkles className="w-4 h-4 mr-1 text-orange-400 animate-pulse" /> Sandbox AI Consultation Feedback
                    </div>
                    <div>
                      {formatMarkdown(sandboxEval)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
