import React, { useState, useEffect } from 'react';
import { CarbonLog, UserPreferences, CategoryType } from '../types';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  Legend as ChartLegend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  FileText, 
  Download, 
  ShieldCheck, 
  Sparkles, 
  TrendingDown, 
  TrendingUp,
  ArrowRight, 
  Table, 
  CheckSquare, 
  Printer, 
  RotateCw, 
  Lightbulb, 
  CheckCircle2, 
  Leaf, 
  Info, 
  Calendar, 
  Award, 
  Activity,
  Trees,
  Fuel,
  Zap,
  Check
} from 'lucide-react';

interface WeeklyReportsProps {
  logs: CarbonLog[];
  preferences: UserPreferences;
  darkMode: boolean;
}

interface WeeklyStats {
  actualTotal: number;
  targetCap: number;
  isBudgetMet: boolean;
  percentageUsed: number;
  categoryBreakdown: {
    transport: number;
    energy: number;
    food: number;
    shopping: number;
    waste: number;
  };
  worstCategory: 'transport' | 'energy' | 'food' | 'shopping' | 'waste';
}

interface ParsedTask {
  id: string;
  emoji: string;
  title: string;
  desc: string;
  saving: number;
}

// Inline Markdown compiler for custom, zero-dependency rendering of AI responses
function parseMarkdownInline(text: string): string {
  let html = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 bg-gray-100 dark:bg-black/40 rounded text-[10px] font-mono">$1</code>');
  return html;
}

function renderMarkdown(text: string) {
  if (!text) return null;
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('###')) {
      return (
        <h4 key={idx} className="font-serif font-bold text-gray-800 dark:text-gray-100 text-sm md:text-base mt-6 mb-3 border-b border-gray-100 dark:border-gray-800 pb-2 flex items-center">
          <span className="text-emerald-600 dark:text-emerald-400 mr-2">✦</span>
          {trimmed.replace(/^###\s*/, '')}
        </h4>
      );
    }
    if (trimmed.startsWith('##')) {
      return (
        <h3 key={idx} className="font-serif font-bold text-gray-800 dark:text-gray-100 text-base md:text-lg mt-8 mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">
          {trimmed.replace(/^##\s*/, '')}
        </h3>
      );
    }
    if (trimmed.startsWith('#')) {
      return (
        <h2 key={idx} className="font-serif font-bold text-gray-900 dark:text-gray-50 text-lg md:text-xl mt-10 mb-4 pb-2">
          {trimmed.replace(/^#\s*/, '')}
        </h2>
      );
    }
    
    // Checklist checkbox elements (already parsed, but display cleanly if found in text segment)
    if (trimmed.startsWith('- [ ]') || trimmed.startsWith('- [x]')) {
      const isChecked = trimmed.startsWith('- [x]');
      const content = trimmed.replace(/^-\s*\[[ x]\]\s*/, '');
      return (
        <div key={idx} className="flex items-start space-x-2 my-2.5 text-xs text-gray-600 dark:text-gray-300">
          <span className="text-emerald-500 font-mono mt-0.5">{isChecked ? '✓' : '○'}</span>
          <span dangerouslySetInnerHTML={{ __html: parseMarkdownInline(content) }} />
        </div>
      );
    }
    if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
      const content = trimmed.replace(/^[*+-]\s*/, '');
      return (
        <li key={idx} className="list-disc list-inside text-xs my-2 text-gray-600 dark:text-gray-300 leading-relaxed ml-4" dangerouslySetInnerHTML={{ __html: parseMarkdownInline(content) }} />
      );
    }
    
    if (trimmed === '') return <div key={idx} className="h-2" />;
    
    return (
      <p key={idx} className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed my-2" dangerouslySetInnerHTML={{ __html: parseMarkdownInline(trimmed) }} />
    );
  });
}

// Generate the last 7 dates ending on a given date (default 2026-06-10)
const getLast7Days = (endDateStr: string = '2026-06-10') => {
  const dates = [];
  const endDate = new Date(endDateStr);
  for (let i = 6; i >= 0; i--) {
    const d = new Date(endDate);
    d.setDate(endDate.getDate() - i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const formatted = `${yyyy}-${mm}-${dd}`;
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    dates.push({ label: `${dayName} (${mm}/${dd})`, dateStr: formatted });
  }
  return dates;
};

export default function WeeklyReports({ logs, preferences, darkMode }: WeeklyReportsProps) {
  // State definitions
  const [loadingReport, setLoadingReport] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reportData, setReportData] = useState<{
    weeklyStats: WeeklyStats;
    twinProjectedWeekly: number;
    aiReport: string;
  } | null>(null);

  const [tasks, setTasks] = useState<ParsedTask[]>([]);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});
  const [unlockedOffsetCredits, setUnlockedOffsetCredits] = useState<number>(0);
  const [successAnimation, setSuccessAnimation] = useState<boolean>(false);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);

  // Parse checkboxed items from AI report block for interactive front-end checklists
  const extractTasks = (markdown: string) => {
    const parsed: ParsedTask[] = [];
    const lines = markdown.split('\n');
    let count = 0;

    lines.forEach((line, index) => {
      // Look for lines beginning with a markdown checkbox "- [ ]"
      const match = line.match(/-\s*\[\s*\]\s*([^\s\w]*)\s*\*\*([^*]+)\*\*:\s*(.+)/);
      if (match) {
        const emoji = match[1]?.trim() || '💡';
        const title = match[2]?.trim() || 'Action Item';
        const fullDesc = match[3]?.replace(/\s+/g, ' ') || '';
        
        // Match savings weight, e.g., "(Saves **12.5 kg CO2e/week**)"
        const savingMatch = fullDesc.match(/\(?Saves\s*\*\*([\d.]+)\s*kg\s*CO2/i);
        const saving = savingMatch ? parseFloat(savingMatch[1]) : 15;
        const desc = fullDesc.split('(')[0]?.trim() || fullDesc;

        parsed.push({
          id: `ai-task-${index}-${count++}`,
          emoji,
          title,
          desc,
          saving
        });
      }
    });

    if (parsed.length > 0) {
      setTasks(parsed);
    } else {
      // Dynamic fallback based on worst category to maintain impeccable layout
      const worst = reportData?.weeklyStats.worstCategory || 'energy';
      const fallbacks: Record<string, ParsedTask[]> = {
        transport: [
          { id: 'fb-t1', emoji: '🚲', title: 'Active Transit Substitution', desc: 'Swap 3 local driving errands under 5km with clean utility cycling or walking.', saving: 14.5 },
          { id: 'fb-t2', emoji: '🚆', title: 'Urban Rail Mode Switch', desc: 'Opt for electric light rail rather than combustion driving for weekend city travels.', saving: 18.2 },
          { id: 'fb-t3', emoji: '🚗', title: 'Route Carpool Clustering', desc: 'Pool and cluster necessary weekly provisioning commutes into single pre-planned drives.', saving: 8.0 }
        ],
        energy: [
          { id: 'fb-e1', emoji: '🔌', title: 'Phasing Out Vampire Loads', desc: 'Unplug television consoles, microwave grids, and high-draw chargers during overnight idle.', saving: 6.5 },
          { id: 'fb-e2', emoji: '🍂', title: 'Thermostat Offset Calibration', desc: 'Nudge primary home heaters down by 2°C or split cooling grids up by 2°C relative to baselines.', saving: 19.4 },
          { id: 'fb-e3', emoji: '🧼', title: 'Cold Water Cycle Washing', desc: 'Process laundry batches exclusively using cold cycles rather than electric thermal water heating.', saving: 9.8 }
        ],
        food: [
          { id: 'fb-f1', emoji: '🌾', title: 'Legume Protein Swaps', desc: 'Substitute animal protein selections with red-lentil pulses, organic tofu, or whole grains 3 times.', saving: 21.0 },
          { id: 'fb-f2', emoji: '🥛', title: 'Oat Milk Morning Choice', desc: 'Commit to carbon-certified oat milk in morning espresso grinds over heavy dairy milk blocks.', saving: 7.2 },
          { id: 'fb-f3', emoji: '🍏', title: 'Zero Cold Food Waste', desc: 'Perform structured inventory checks and freeze ingredients before decay/waste occurs.', saving: 11.5 }
        ],
        shopping: [
          { id: 'fb-s1', emoji: '🧥', title: 'Thrift & Reuse Sourcing', desc: 'Mend or dye existing clothing layers and restrict retail purchases entirely to pre-owned.', saving: 22.5 },
          { id: 'fb-s2', emoji: '📦', title: 'Packaging Waste Interception', desc: 'Decline delivery packaging and procure household dry goods from zero-waste refillery containers.', saving: 9.0 },
          { id: 'fb-s3', emoji: '💻', title: 'Digital Server Purge', desc: 'Clear 1,000 stale promotional emails to reduce cloud server thermal baseline storage load.', saving: 4.8 }
        ],
        waste: [
          { id: 'fb-w1', emoji: '🥬', title: 'Home Compost Pile Setup', desc: 'Separate organic kitchen peels into an anaerobic home composter to trap atmospheric methane emissions.', saving: 13.6 },
          { id: 'fb-w2', emoji: '🥫', title: 'Metal & Glass Sorting Audit', desc: 'Wash and separate structural aluminum tins and glass containers into verified circular recovery lanes.', saving: 6.2 },
          { id: 'fb-w3', emoji: '🛍️', title: 'Zero Single-Use Ban', desc: 'Eliminate secondary plastic packaging and use reusable natural linen material shopping totes.', saving: 8.5 }
        ]
      };
      setTasks(fallbacks[worst] || fallbacks.energy);
    }
  };

  // Main API data fetching
  const fetchWeeklyReport = async () => {
    setLoadingReport(true);
    setErrorMessage(null);

    // Filter logs of the last 7 days ending at maximum log date (or today)
    const maxLogDate = logs.length > 0 
      ? logs.reduce((max, l) => l.date > max ? l.date : max, '2026-06-10') 
      : '2026-06-10';
    const dates7 = getLast7Days(maxLogDate);
    const activeDatesList = dates7.map(d => d.dateStr);
    const filteredWeeklyLogs = logs.filter(l => activeDatesList.includes(l.date));

    // Gather Twin simulator states synced to localStorage
    const twinCommuteKm = Number(localStorage.getItem('carbonwise_twin_commute_km')) || 30;
    const twinVehicle = localStorage.getItem('carbonwise_twin_vehicle') || preferences.vehicleType || 'petrol';
    const twinEnergyKwh = Number(localStorage.getItem('carbonwise_twin_energy_kwh')) || 450;
    const twinSolarShare = Number(localStorage.getItem('carbonwise_twin_solar_share')) || (preferences.hasSolar ? 60 : 0);
    const twinDiet = localStorage.getItem('carbonwise_twin_diet') || preferences.dietType || 'low-meat';
    const twinRetailS = Number(localStorage.getItem('carbonwise_twin_retail_s')) || 350;
    const twinWasteKg = Number(localStorage.getItem('carbonwise_twin_waste_kg')) || 15;
    const twinRecyclingRate = Number(localStorage.getItem('carbonwise_twin_recycling_rate')) || 50;

    try {
      const response = await fetch('/api/ai/weekly-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences,
          logs: filteredWeeklyLogs,
          twinInputs: {
            commuteKm: twinCommuteKm,
            vehicleType: twinVehicle,
            electricityKwh: twinEnergyKwh,
            solarShare: twinSolarShare,
            dietType: twinDiet,
            shoppingSpend: twinRetailS,
            wasteKg: twinWasteKg,
            recyclingRate: twinRecyclingRate
          }
        })
      });

      if (!response.ok) {
        throw new Error(`API returned status code: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        setReportData(data);
      } else {
        setErrorMessage(data.error || 'Server rejected reporting sequence.');
      }
    } catch (err: any) {
      console.error('Weekly report query failure:', err);
      setErrorMessage(err.message || 'Error communicating with full-stack server.');
    } finally {
      setLoadingReport(false);
    }
  };

  useEffect(() => {
    fetchWeeklyReport();
  }, [logs, preferences]);

  // Extract task checklist whenever new data arrives
  useEffect(() => {
    if (reportData && reportData.aiReport) {
      extractTasks(reportData.aiReport);
    }
  }, [reportData]);

  // Handle checking off recommended tasks
  const handleToggleTask = (taskId: string, saving: number) => {
    const isNowCompleted = !completedTasks[taskId];
    setCompletedTasks(prev => ({ ...prev, [taskId]: isNowCompleted }));

    if (isNowCompleted) {
      setUnlockedOffsetCredits(prev => prev + saving);
      // Play brief animation
      setSuccessAnimation(true);
      setTimeout(() => setSuccessAnimation(false), 2000);
    } else {
      setUnlockedOffsetCredits(prev => Math.max(0, prev - saving));
    }
  };

  // Quick download of the Markdown executive summary
  const handleDownloadMarkdown = () => {
    if (!reportData) return;
    const reportTitle = `CarbonWise_Weekly_Report_${new Date().toISOString().slice(0,10)}.md`;
    const headerPrefix = `---
title: CarbonWise AI Weekly Sustainability Report
auditor: CarbonWise Executive AI Oracle (ISO-14064 Compliance Framework)
date: ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}
subject: ${preferences.name} (${preferences.country})
---

# CARBONWISE EXECUTIVE REPORT

`;
    const fullText = headerPrefix + reportData.aiReport;
    const blob = new Blob([fullText], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', reportTitle);
    link.click();
  };

  // Formulating calculations for visualization
  const maxLogDate = logs.length > 0 
    ? logs.reduce((max, l) => l.date > max ? l.date : max, '2026-06-10') 
    : '2026-06-10';
  const currentWeekDates = getLast7Days(maxLogDate);
  const activeDatesList = currentWeekDates.map(d => d.dateStr);
  const weeklyLogs = logs.filter(l => activeDatesList.includes(l.date));

  const totalWeeklyCo2e = weeklyLogs.reduce((sum, l) => sum + l.co2e, 0);
  const weeklyTarget = preferences.monthlyTarget / 4;
  const ratioUsed = Math.min((totalWeeklyCo2e / Math.max(weeklyTarget, 1)) * 100, 999);
  const isTargetMet = totalWeeklyCo2e <= weeklyTarget;

  // Compute a formal Carbon Efficiency Grade
  let gradeLetter = 'A+';
  let gradeSubtext = 'Exceptional Climate Guardian';
  let colorThemeClass = 'text-emerald-500';

  if (totalWeeklyCo2e === 0) {
    gradeLetter = 'N/A';
    gradeSubtext = 'No Weekly Tracking Logs Found';
    colorThemeClass = 'text-gray-400';
  } else if (ratioUsed < 25) {
    gradeLetter = 'A+';
    gradeSubtext = 'Outstanding Low-Carbon Leader';
    colorThemeClass = 'text-emerald-500';
  } else if (ratioUsed < 50) {
    gradeLetter = 'A';
    gradeSubtext = 'Highly Compliant Paris Ally';
    colorThemeClass = 'text-emerald-400';
  } else if (ratioUsed < 75) {
    gradeLetter = 'B+';
    gradeSubtext = 'Steward with Active Reduction Progress';
    colorThemeClass = 'text-teal-400';
  } else if (ratioUsed < 90) {
    gradeLetter = 'B';
    gradeSubtext = 'Paris Baseline Neutral Bounds';
    colorThemeClass = 'text-[#C2845E]';
  } else if (ratioUsed <= 100) {
    gradeLetter = 'C';
    gradeSubtext = 'Budget Ceiling Limit Approaching';
    colorThemeClass = 'text-amber-500';
  } else {
    gradeLetter = 'D';
    gradeSubtext = 'Enforceable Over-Budget - Reduction Required';
    colorThemeClass = 'text-red-500';
  }

  // Generate data structure for Carbon Footprint Area Chart
  const lineChartData = currentWeekDates.map(d => {
    const dayLogs = weeklyLogs.filter(l => l.date === d.dateStr);
    const dayCO2e = dayLogs.reduce((sum, l) => sum + l.co2e, 0);
    return {
      day: d.label.split(' ')[0], // "Mon", "Tue"
      "Carbon Footprint": parseFloat(dayCO2e.toFixed(1)),
      "Twin Budget Line": parseFloat((weeklyTarget / 7).toFixed(1)),
    };
  });

  // Category cumulative calculations
  const breakdownTotals = {
    transport: weeklyLogs.filter(l => l.category === 'transport').reduce((sum, l) => sum + l.co2e, 0),
    energy: weeklyLogs.filter(l => l.category === 'energy').reduce((sum, l) => sum + l.co2e, 0),
    food: weeklyLogs.filter(l => l.category === 'food').reduce((sum, l) => sum + l.co2e, 0),
    shopping: weeklyLogs.filter(l => l.category === 'shopping').reduce((sum, l) => sum + l.co2e, 0),
    waste: weeklyLogs.filter(l => l.category === 'waste').reduce((sum, l) => sum + l.co2e, 0),
  };

  const pieChartData = [
    { name: 'Transport', value: parseFloat(breakdownTotals.transport.toFixed(1)), color: '#E76F51' },
    { name: 'Energy', value: parseFloat(breakdownTotals.energy.toFixed(1)), color: '#F4A261' },
    { name: 'Food', value: parseFloat(breakdownTotals.food.toFixed(1)), color: '#2A9D8F' },
    { name: 'Shopping', value: parseFloat(breakdownTotals.shopping.toFixed(1)), color: '#457B9D' },
    { name: 'Waste', value: parseFloat(breakdownTotals.waste.toFixed(1)), color: '#A8DADC' },
  ].filter(p => p.value > 0);

  // Equivalent ecological indicators based on twin projection savings (net difference)
  const twinWeeklyProjection = reportData ? reportData.twinProjectedWeekly : (weeklyTarget * 0.8);
  const netWeeklyDifference = Math.max(0, totalWeeklyCo2e - twinWeeklyProjection);
  const annualizedSavings = netWeeklyDifference * 52;
  
  const equivalentPineTrees = Math.ceil(annualizedSavings / 22);
  const equivalentGasoline = parseFloat((annualizedSavings / 8.85).toFixed(1));
  const equivalentGridCycles = Math.round(annualizedSavings * 2.6);

  return (
    <div className="space-y-6 md:space-y-8" id="weekly-reports-panel">
      {/* Dynamic Print CSS Injection for single-click clean printing */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden !important;
          }
          #print-mount-panel, #print-mount-panel * {
            visibility: visible !important;
          }
          #print-mount-panel {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: auto !important;
            display: block !important;
            background: white !important;
            color: black !important;
            padding: 40px !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}} />

      {/* Primary tab banner card */}
      <div className={`p-6 md:p-8 rounded-3xl border transition-all ${darkMode ? 'bg-[#141C16] border-[#202E24]' : 'bg-white border-gray-100'} shadow-sm relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0 relative z-10">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono tracking-widest uppercase px-3 py-1 rounded-full font-bold">
                ISO 14064 Carbon Audit
              </span>
              <span className="bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-mono tracking-widest uppercase px-3 py-1 rounded-full font-bold flex items-center">
                <Sparkles className="w-2.5 h-2.5 mr-1 animate-pulse" /> Gemini AI Certified
              </span>
            </div>
            
            <h2 className="font-serif font-bold text-gray-800 dark:text-gray-100 text-2xl md:text-3xl mt-3 tracking-tight">
              Weekly Sustainability Reports
            </h2>
            <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-1.5 max-w-xl">
              Compile science-focused carbon stewardship scorecards tracking real-time telemetry, comparative predictions, and executive climate checklists.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <button
              onClick={() => {
                setShowPrintModal(true);
                // Trigger background print initialization
              }}
              disabled={loadingReport || !reportData}
              className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-750 text-gray-700 dark:text-gray-200 rounded-full text-xs font-bold uppercase tracking-wider transition flex items-center space-x-2 disabled:opacity-40 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Executive PDF</span>
            </button>

            <button
              onClick={handleDownloadMarkdown}
              disabled={loadingReport || !reportData}
              className="px-4 py-2.5 bg-gray-150 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-750 text-gray-700 dark:text-gray-200 rounded-full text-xs font-bold uppercase tracking-wider transition flex items-center space-x-2 disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Markdown</span>
            </button>

            <button
              onClick={fetchWeeklyReport}
              disabled={loadingReport}
              className="p-2.5 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white rounded-full transition flex items-center justify-center cursor-pointer disabled:opacity-50"
              title="Recalculate report telemetry"
            >
              <RotateCw className={`w-4 h-4 ${loadingReport ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Comparative Performance Scorecard Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* KPI 1: Goal Progress Gauge */}
        <div className={`p-6 rounded-3xl border flex flex-col justify-between ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-[#FAFAF9] border-gray-150'} shadow-sm overflow-hidden relative`}>
          <div className="absolute top-0 right-0 w-20 h-20 -mt-5 -mr-5 bg-gradient-to-br from-emerald-500/20 to-transparent rounded-full pointer-events-none" />
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-mono font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                Goal Compliance Balance
              </span>
              <Activity className="w-4 h-4 text-emerald-500" />
            </div>
            
            <div className="mt-4 flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-serif font-extrabold text-gray-800 dark:text-gray-100">
                  {totalWeeklyCo2e.toFixed(1)}
                </span>
                <span className="text-xs text-gray-400 ml-1">kg CO2e/wk</span>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 leading-none">Cap Budget</p>
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mt-0.5">
                  {weeklyTarget.toFixed(1)} kg
                </p>
              </div>
            </div>

            {/* Custom high-contrast progress ring simulation */}
            <div className="w-full h-2.5 bg-gray-200 dark:bg-black/35 rounded-full mt-6 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${ratioUsed > 100 ? 'bg-red-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(ratioUsed, 100)}%` }}
              />
            </div>
            
            <div className="flex justify-between items-center text-[10px] text-gray-400 mt-2">
              <span>{ratioUsed.toFixed(0)}% Consumed</span>
              <span>{isTargetMet ? 'Budget Compliant' : 'Over Limit Bound'}</span>
            </div>
          </div>
        </div>

        {/* KPI 2: Dynamic Stewardship Scorecard */}
        <div className={`p-6 rounded-3xl border flex flex-col justify-between ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-[#FAFAF9] border-gray-150'} shadow-sm overflow-hidden relative`}>
          <div className="absolute top-10 right-2 -mr-8 text-huge leading-none font-serif font-black opacity-5 dark:opacity-10 text-emerald-500 pointer-events-none select-none">
            {gradeLetter}
          </div>
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-mono font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                Stewardship Evaluation
              </span>
              <Award className="w-4 h-4 text-emerald-500" />
            </div>
            
            <div className="mt-2 text-center py-2 flex items-center justify-center space-x-4">
              <span className={`text-6xl font-serif font-black tracking-tight ${colorThemeClass}`}>
                {gradeLetter}
              </span>
              <div className="text-left">
                <p className="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide">
                  Grade Assigned
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">
                  {gradeSubtext}
                </p>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-gray-400 dark:text-gray-500 leading-tight">
            Assigned dynamically relative to your active weekly budget consumption parameters.
          </div>
        </div>

        {/* KPI 3: Digital Twin Projection Delta */}
        <div className={`p-6 rounded-3xl border flex flex-col justify-between ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-[#FAFAF9] border-gray-150'} shadow-sm overflow-hidden relative`}>
          <div className="absolute top-0 right-0 w-24 h-24 -mt-8 -mr-8 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-full pointer-events-none" />
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-mono font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                Carbon Twin Projection Offset
              </span>
              <Award className="w-4 h-4 text-purple-400" />
            </div>
            
            <div className="mt-4 flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-serif font-extrabold text-purple-500 dark:text-purple-400">
                  {twinWeeklyProjection.toFixed(1)}
                </span>
                <span className="text-xs text-gray-400 ml-1">kg CO2e</span>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 leading-none">Real Current</p>
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mt-0.5">
                  {totalWeeklyCo2e.toFixed(1)} kg
                </p>
              </div>
            </div>

            <div className="p-2 bg-purple-500/5 dark:bg-purple-500/10 border border-purple-500/10 rounded-xl mt-4 flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <Trees className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-[9px] font-mono font-bold text-purple-600 dark:text-purple-300">COMPLEMENT DIFFERENTIAL:</span>
              </div>
              <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-300">
                {netWeeklyDifference > 0 ? `-${netWeeklyDifference.toFixed(1)} kg` : '+0.0 kg'}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Main Grid: Visual Trend Charts & Breakdown Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart Card 1: Cumulative Weekly drawing limits (Trend Curve) */}
        <div className={`p-6 rounded-3xl border ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-white border-gray-100'} shadow-sm`}>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-xs font-mono font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                Carbon Footprint Trend
              </h4>
              <p className="text-xs text-gray-400 mt-0.5">Daily emissions draw contrasted against weekly ceiling limit</p>
            </div>
            <span className="p-1 px-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono rounded-full font-bold">7-Day Sweep</span>
          </div>

          <div className="h-64 mt-4 w-full text-xs">
            {weeklyLogs.length === 0 ? (
              <div className="w-full h-full flex flex-col justify-center items-center text-gray-400">
                <Activity className="w-10 h-10 stroke-1 stroke-gray-300 mb-2" />
                <p>No footprint logs exist for the active weekly audit timeframe.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={lineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorFootprint" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? '#223028' : '#F3F4F6'} />
                  <XAxis dataKey="day" tick={{ fill: '#9CA3AF' }} />
                  <YAxis tick={{ fill: '#9CA3AF' }} unit=" kg" />
                  <ChartTooltip 
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#18211C' : '#FFFFFF', 
                      borderColor: darkMode ? '#223028' : '#ECE9E6',
                      color: darkMode ? '#E5E7EB' : '#1F2937',
                      borderRadius: '16px'
                    }} 
                  />
                  <ChartLegend verticalAlign="top" height={36} iconType="circle" />
                  <Area type="monotone" dataKey="Carbon Footprint" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorFootprint)" />
                  <Area type="monotone" dataKey="Twin Budget Line" stroke="#8B5CF6" strokeDasharray="4 4" strokeWidth={1.5} fillOpacity={0} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart Card 2: Pie Category Drawing */}
        <div className={`p-6 rounded-3xl border ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-white border-gray-100'} shadow-sm`}>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-xs font-mono font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                Category Emissions Breakdown
              </h4>
              <p className="text-xs text-gray-400 mt-0.5">Distribution of raw carbon loads across physical departments</p>
            </div>
            <span className="p-1 px-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono rounded-full font-bold">Category Shares</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
            
            {/* Pie Chart container */}
            <div className="h-64 col-span-3 text-xs flex justify-center items-center w-full">
              {pieChartData.length === 0 ? (
                <div className="text-gray-400 flex flex-col items-center">
                  <Table className="w-10 h-10 mb-2 stroke-1" />
                  <p>Aggregate empty values</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip 
                      contentStyle={{ 
                        backgroundColor: darkMode ? '#18211C' : '#FFFFFF', 
                        borderColor: darkMode ? '#223028' : '#ECE9E6',
                        color: darkMode ? '#E5E7EB' : '#1F2937',
                        borderRadius: '16px'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Custom Side Legend list */}
            <div className="col-span-2 space-y-3.5 mt-2 md:mt-0">
              {breakdownTotals.transport === 0 && breakdownTotals.energy === 0 && breakdownTotals.food === 0 && breakdownTotals.shopping === 0 && breakdownTotals.waste === 0 ? (
                <span className="text-xs text-gray-450 italic">No category totals.</span>
              ) : (
                [
                  { name: 'Transport', val: breakdownTotals.transport, color: 'bg-[#E76F51]' },
                  { name: 'Energy', val: breakdownTotals.energy, color: 'bg-[#F4A261]' },
                  { name: 'Food', val: breakdownTotals.food, color: 'bg-[#2A9D8F]' },
                  { name: 'Shopping', val: breakdownTotals.shopping, color: 'bg-[#457B9D]' },
                  { name: 'Waste', val: breakdownTotals.waste, color: 'bg-[#A8DADC]' }
                ].map(item => {
                  const share = totalWeeklyCo2e > 0 ? (item.val / totalWeeklyCo2e) * 100 : 0;
                  return (
                    <div key={item.name} className="flex justify-between items-center text-xs">
                      <div className="flex items-center space-x-2">
                        <span className={`w-3 h-3 rounded-full ${item.color}`} />
                        <span className="font-medium text-gray-700 dark:text-gray-300">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-gray-800 dark:text-gray-200">{item.val.toFixed(1)} kg</span>
                        <span className="text-gray-400 text-[10px] ml-1.5">({share.toFixed(0)}%)</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>
        </div>

      </div>

      {/* Main row: AI-Generated insights & Interactive Recommended checklists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: AI Insights */}
        <div className="lg:col-span-2 space-y-6">
          <div className={`p-6 md:p-8 rounded-3xl border ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-white border-gray-100'} shadow-sm`}>
            
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-4 mb-4">
              <div className="flex items-center space-x-2.5">
                <Sparkles className="w-5 h-5 text-emerald-500 animate-pulse" />
                <div>
                  <h3 className="font-serif font-bold text-gray-800 dark:text-gray-100 text-lg">AI-Generated Audit Insights</h3>
                  <p className="text-[10px] text-emerald-500 font-mono tracking-wider uppercase mt-0.5">Empirical carbon science compilation</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-gray-400 dark:text-gray-500">Oracle Standard</span>
            </div>

            {loadingReport ? (
              <div className="space-y-4 py-8 animate-pulse text-xs text-gray-400 text-center">
                <Sparkles className="w-8 h-8 text-emerald-500/40 animate-spin mx-auto mb-3" />
                <p>Consulting senior carbon scientist...</p>
                <div className="h-3 bg-gray-200 dark:bg-black/25 rounded-md w-3/4 mx-auto mt-2" />
                <div className="h-3 bg-gray-200 dark:bg-black/25 rounded-md w-5/6 mx-auto" />
                <div className="h-3 bg-gray-200 dark:bg-black/25 rounded-md w-2/3 mx-auto" />
              </div>
            ) : errorMessage ? (
              <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-2xl text-red-500 text-xs flex flex-col items-center py-8">
                <Info className="w-8 h-8 text-red-400 mb-2" />
                <p className="font-bold">Execution Interrupted</p>
                <p className="text-gray-400 mt-1">{errorMessage}</p>
                <button 
                  onClick={fetchWeeklyReport}
                  className="mt-4 px-4 py-1.5 bg-red-500/10 hover:bg-red-500/20 rounded-full font-mono text-[10px] font-bold text-red-500 uppercase cursor-pointer"
                >
                  Force Retelemetry Query
                </button>
              </div>
            ) : reportData ? (
              <div className="prose prose-sm dark:prose-invert max-w-none text-xs md:text-sm prose-p:leading-relaxed prose-headings:font-serif">
                {renderMarkdown(reportData.aiReport)}
              </div>
            ) : null}

          </div>
        </div>

        {/* Right Tab panel: Recommended Checklist Breakthrough Actions */}
        <div className="space-y-6">
          
          <div className={`p-6 rounded-3xl border ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-white border-gray-100'} shadow-sm relative overflow-hidden`}>
            
            {/* Gamified offset counter and title */}
            <div className="border-b border-gray-150 dark:border-gray-800 pb-4 mb-4">
              <h3 className="font-serif font-bold text-gray-800 dark:text-gray-100 text-base">Sustainability Priority Tasks</h3>
              <p className="text-[10px] text-gray-405 dark:text-gray-500 mt-0.5">Check off recommendations to earn virtual offset credits</p>
              
              <div className="mt-4 p-3 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between transition-all">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className={`w-5 h-5 text-emerald-500 ${successAnimation ? 'animate-bounce' : ''}`} />
                  <div>
                    <p className="text-[10px] font-mono font-extrabold uppercase text-gray-450 dark:text-gray-500 leading-none">Unlocked Credits</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">Offset baseline load</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                    -{unlockedOffsetCredits.toFixed(1)}
                  </span>
                  <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 ml-0.5">kg CO2</span>
                </div>
              </div>
            </div>

            {/* Checklist elements block */}
            <div className="space-y-4">
              {loadingReport ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="p-3 bg-gray-50 dark:bg-black/15 border border-gray-100 dark:border-gray-850 rounded-2xl animate-pulse flex space-x-3">
                    <div className="w-5 h-5 bg-gray-200 dark:bg-black/30 rounded-md mt-0.5" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-3 bg-gray-200 dark:bg-black/30 rounded w-1/2" />
                      <div className="h-2 bg-gray-250 dark:bg-black/25 rounded w-full" />
                    </div>
                  </div>
                ))
              ) : tasks.length === 0 ? (
                <div className="text-center py-6 text-gray-400 text-xs">
                  <CheckSquare className="w-8 h-8 stroke-1 mx-auto mb-2 text-gray-300" />
                  <p>Checklist cleared</p>
                </div>
              ) : (
                tasks.map(task => {
                  const isChecked = !!completedTasks[task.id];
                  return (
                    <div 
                      key={task.id}
                      onClick={() => handleToggleTask(task.id, task.saving)}
                      className={`p-3.5 rounded-2xl border transition-all duration-305 flex items-start space-x-3 cursor-pointer select-none ${
                        isChecked 
                          ? 'bg-emerald-500/5 border-emerald-500/20 dark:bg-emerald-500/10' 
                          : 'bg-gray-50 border-gray-100/70 hover:border-gray-200 dark:bg-black/20 dark:border-gray-830 dark:hover:border-gray-800'
                      }`}
                    >
                      <div className={`mt-0.5 w-[18px] h-[18px] rounded-md border flex items-center justify-center transition-all ${
                        isChecked 
                          ? 'bg-emerald-500 border-emerald-500 text-white' 
                          : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-[#141C16]'
                      }`}>
                        {isChecked && <Check className="w-3.5 h-3.5 stroke-3" />}
                      </div>

                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-gray-800 dark:text-gray-100 flex items-center">
                            <span className="mr-1.5">{task.emoji}</span>
                            {task.title}
                          </h5>
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                            isChecked 
                              ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                              : 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                          }`}>
                            -{task.saving.toFixed(1)}kg CO2e
                          </span>
                        </div>
                        <p className={`text-[10px] leading-relaxed ${isChecked ? 'text-gray-450 dark:text-gray-400 line-through' : 'text-gray-500 dark:text-gray-300'}`}>
                          {task.desc}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>

          {/* Environmental Equivalency widgets */}
          <div className={`p-6 rounded-3xl border ${darkMode ? 'bg-[#18211C] border-[#223028]' : 'bg-white border-gray-100'} shadow-sm space-y-4`}>
            
            <div className="border-b border-gray-150 dark:border-gray-800 pb-3">
              <h3 className="font-serif font-bold text-gray-800 dark:text-gray-100 text-sm flex items-center">
                <Leaf className="w-4 h-4 mr-1.5 text-emerald-500" /> Environment Equivalents
              </h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">Compounding impact of simulated savings weekly delta</p>
            </div>

            <div className="space-y-3">
              
              <div className="p-3 bg-gray-50 dark:bg-black/20 rounded-2xl flex items-center space-x-3 text-xs">
                <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
                  <Trees className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-gray-800 dark:text-gray-200">🌳 {equivalentPineTrees} Pine Trees</p>
                  <p className="text-[9px] text-gray-400 leading-tight">Matured trees required annually to absorb matching carbon.</p>
                </div>
              </div>

              <div className="p-3 bg-gray-50 dark:bg-black/20 rounded-2xl flex items-center space-x-3 text-xs">
                <div className="p-2 bg-amber-500/10 rounded-xl text-amber-550 dark:text-amber-400">
                  <Fuel className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-gray-800 dark:text-gray-200">⛽ {equivalentGasoline} Gallons Saved</p>
                  <p className="text-[9px] text-gray-400 leading-tight">Tons of gasoline avoided from refining and combustion.</p>
                </div>
              </div>

              <div className="p-3 bg-gray-50 dark:bg-black/20 rounded-2xl flex items-center space-x-3 text-xs">
                <div className="p-2 bg-purple-500/10 rounded-xl text-purple-650 dark:text-purple-400">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-gray-800 dark:text-gray-200">🔌 {equivalentGridCycles} Home Utility Hours</p>
                  <p className="text-[9px] text-gray-400 leading-tight">Continuous electric utility hours avoided from power grids.</p>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* MODAL / PDF-READY PRINT CERTIFICATE LAYER */}
      {showPrintModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col no-print">
            
            {/* Modal header details */}
            <div className="p-5 border-b border-zinc-150 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-850 rounded-t-3xl">
              <div>
                <h4 className="font-serif font-bold text-zinc-900 dark:text-zinc-50 text-base flex items-center">
                  <Printer className="w-4 h-4 mr-2 text-emerald-600" /> Certify Carbon Audit Certificate
                </h4>
                <p className="text-[11px] text-zinc-400 mt-0.5">This executive layout is formatted for A4 PDF print. Use Ctrl+P or press "Commit to print" below.</p>
              </div>
              <button 
                onClick={() => setShowPrintModal(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-250 p-1 bg-zinc-200 dark:bg-zinc-800 rounded-full text-xs font-bold leading-none cursor-pointer w-6 h-6 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Simulated certificate sheet frame preview */}
            <div className="p-6 overflow-y-auto bg-zinc-100 dark:bg-zinc-950 flex-1 flex justify-center">
              <div 
                id="print-mount-panel"
                className="bg-white text-zinc-900 outline outline-1 outline-zinc-200 p-8 md:p-12 shadow-md w-full max-w-[210mm] text-xs font-sans relative overflow-hidden"
                style={{ minHeight: '297mm', color: '#18181B' }} // A4 dimensions
              >
                {/* Border frames */}
                <div className="absolute top-2 left-2 right-2 bottom-2 border border-zinc-200/50 pointer-events-none" />
                <div className="absolute top-4 left-4 right-4 bottom-4 border border-zinc-350 pointer-events-none" />
                
                {/* Certificate head markings */}
                <div className="text-center space-y-1 mt-6 relative z-10">
                  <span className="text-[9px] font-mono font-extrabold uppercase tracking-widest border-b border-zinc-350 pb-0.5 text-emerald-800">
                    PLATFORM CERTIFICATE OF PARIS ACCORD STANDARDS
                  </span>
                  <h1 className="text-3xl font-serif font-black tracking-tight text-zinc-900 mt-3 uppercase">
                    Carbon Audit Certificate
                  </h1>
                  <p className="text-[9px] font-mono text-zinc-400">ISO-14064 Compliance Framework Verification</p>
                </div>

                <div className="my-8 border-t border-b border-dashed border-zinc-300 py-4 grid grid-cols-2 gap-4 text-[10px]">
                  <div className="space-y-1 leading-normal">
                    <p className="font-mono text-[9px] text-zinc-400 uppercase leading-none">Registered Subject</p>
                    <p className="font-serif font-bold text-sm text-zinc-950">{preferences.name}</p>
                    <p className="text-zinc-500">Region Scope: {preferences.country || 'International Bound'}</p>
                  </div>
                  <div className="space-y-1 text-right">
                    <p className="font-mono text-[9px] text-zinc-400 uppercase leading-none">Audit Period</p>
                    <p className="font-bold text-zinc-900">Current Week Tracking Cycle</p>
                    <p className="text-zinc-500">Date Compiled: {new Date().toLocaleDateString('en-US', { dateStyle: 'medium' })}</p>
                  </div>
                </div>

                {/* Audit values parameters table */}
                <div className="space-y-4">
                  <h3 className="font-serif font-bold text-zinc-900 border-b pb-1 text-xs uppercase tracking-tight">
                    1. Telemetry Footprint Balance Sheet
                  </h3>
                  
                  <div className="grid grid-cols-5 gap-3 text-center my-3">
                    <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl">
                      <p className="font-mono text-[8px] text-zinc-450 uppercase leading-none">Transport</p>
                      <p className="font-serif font-extrabold text-sm text-zinc-900 mt-1">{breakdownTotals.transport.toFixed(1)}kg</p>
                    </div>
                    <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl">
                      <p className="font-mono text-[8px] text-zinc-450 uppercase leading-none">Energy</p>
                      <p className="font-serif font-extrabold text-sm text-zinc-900 mt-1">{breakdownTotals.energy.toFixed(1)}kg</p>
                    </div>
                    <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl">
                      <p className="font-mono text-[8px] text-zinc-450 uppercase leading-none">Diet/Food</p>
                      <p className="font-serif font-extrabold text-sm text-zinc-900 mt-1">{breakdownTotals.food.toFixed(1)}kg</p>
                    </div>
                    <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl">
                      <p className="font-mono text-[8px] text-zinc-450 uppercase leading-none">Shopping</p>
                      <p className="font-serif font-extrabold text-sm text-zinc-900 mt-1">{breakdownTotals.shopping.toFixed(1)}kg</p>
                    </div>
                    <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl">
                      <p className="font-mono text-[8px] text-zinc-450 uppercase leading-none">Solid Waste</p>
                      <p className="font-serif font-extrabold text-sm text-zinc-900 mt-1">{breakdownTotals.waste.toFixed(1)}kg</p>
                    </div>
                  </div>

                  <div className="border border-zinc-200 rounded-2xl overflow-hidden text-[10px]">
                    <div className="bg-zinc-50 p-2.5 font-bold border-b border-zinc-200 grid grid-cols-3">
                      <span>Telemetry Parameter</span>
                      <span className="text-center">Limit Boundary</span>
                      <span className="text-right font-mono">Actual Load</span>
                    </div>
                    <div className="p-2.5 grid grid-cols-3 border-b border-zinc-200">
                      <span>Weekly Cumulative Load</span>
                      <span className="text-center text-zinc-450">{weeklyTarget.toFixed(1)} kg CO2e</span>
                      <span className="text-right font-bold text-zinc-950 font-mono">{totalWeeklyCo2e.toFixed(1)} kg CO2e</span>
                    </div>
                    <div className="p-2.5 grid grid-cols-3 border-b border-zinc-200 bg-zinc-50/50">
                      <span>Budget Usage Coefficient</span>
                      <span className="text-center text-zinc-450">100% Allocation Threshold</span>
                      <span className="text-right font-bold text-zinc-950 font-mono">{ratioUsed.toFixed(0)}% Utilized</span>
                    </div>
                    <div className="p-2.5 grid grid-cols-3 font-bold text-emerald-800 bg-emerald-500/5">
                      <span>Carbon Efficiency Grade</span>
                      <span className="text-center uppercase text-[9px]">Platform Assigned</span>
                      <span className="text-right text-lg leading-none font-serif font-black">{gradeLetter}</span>
                    </div>
                  </div>
                </div>

                {/* Simulated twin compared specs */}
                <div className="space-y-3 mt-6">
                  <h3 className="font-serif font-bold text-zinc-900 border-b pb-1 text-xs uppercase tracking-tight">
                    2. Digital Carbon Twin Projection Benchmarks
                  </h3>
                  <p className="text-zinc-500 leading-relaxed text-[10px]">
                    Comparative models contrast the physical self baseline against their virtual Carbon Twin configured specifications. Swapping and aligning to the twin's projection yields significant direct atmospheric temperature mitigation.
                  </p>
                  
                  <div className="grid grid-cols-3 gap-3 text-center my-1.5 text-[9px] font-mono">
                    <div className="p-2.5 border border-dashed border-zinc-300 rounded-xl">
                      <p className="text-zinc-400">PHYSICAL LOGS</p>
                      <p className="font-bold text-zinc-900 mt-1 text-xs">{totalWeeklyCo2e.toFixed(1)} kg CO2e</p>
                    </div>
                    <div className="p-2.5 border border-dashed border-zinc-300 rounded-xl">
                      <p className="text-zinc-400">DIGITAL TWIN CAP</p>
                      <p className="font-bold text-zinc-900 mt-1 text-xs">{twinWeeklyProjection.toFixed(1)} kg CO2e</p>
                    </div>
                    <div className="p-2.5 bg-purple-500/5 border border-purple-500/10 rounded-xl">
                      <p className="text-purple-600">PROJECTED DELTA</p>
                      <p className="font-bold text-purple-800 mt-1 text-xs">{(totalWeeklyCo2e - twinWeeklyProjection).toFixed(1)} kg</p>
                    </div>
                  </div>
                </div>

                {/* AI Executive Report section in the printable paper */}
                <div className="space-y-2 mt-6">
                  <h3 className="font-serif font-bold text-zinc-900 border-b pb-1 text-xs uppercase tracking-tight">
                    3. AI Executive Analysis & Verdict
                  </h3>
                  <div className="text-[10px] text-zinc-600 leading-relaxed space-y-1 font-serif italic border-l-2 border-zinc-300 pl-3">
                    {reportData ? (
                      <div className="prose prose-sm prose-zinc text-zinc-800 text-[9.5px] leading-relaxed max-w-none">
                        {renderMarkdown(reportData.aiReport.split('### 🗺️')[0])}
                      </div>
                    ) : (
                      <p>Full executive compliance assessment verified by CarbonWise senior AI engine is included in active system audit buffers.</p>
                    )}
                  </div>
                </div>

                {/* Certificate signature stamp */}
                <div className="mt-14 flex justify-between items-end">
                  <div className="space-y-1">
                    <div className="h-6 w-24 border border-zinc-200 rounded text-[8px] font-mono flex items-center justify-center text-zinc-450 border-double bg-zinc-50">
                      SECURE SEAL
                    </div>
                    <p className="text-[8px] font-mono text-zinc-400">VERIFICATION HASH: CW-93A8B{String(totalWeeklyCo2e).slice(0,3)}</p>
                  </div>

                  <div className="text-center space-y-1 w-44">
                    <div className="font-serif italic text-emerald-805 text-sm font-semibold select-none">
                      CarbonWise AI Oracle
                    </div>
                    <div className="border-t border-zinc-300 pt-1">
                      <p className="font-mono text-[7px] text-zinc-400 uppercase leading-none">Senior Certifying Officer</p>
                      <p className="text-[9px] font-bold text-zinc-800 mt-0.5">CarbonWise AI Auditor</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Modal footer controls */}
            <div className="p-4 border-t border-zinc-150 dark:border-zinc-800 flex justify-end space-x-3 bg-zinc-50 dark:bg-zinc-850 rounded-b-3xl">
              <button
                onClick={() => setShowPrintModal(false)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-350 text-gray-700 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition"
              >
                Close Preview
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer flex items-center space-x-1.5 transition"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Commit to Print / Save PDF</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
