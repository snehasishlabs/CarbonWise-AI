import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { CarbonLog, UserPreferences, CategoryType } from '../types';
import { Flame, Compass, Goal, Calendar, ShieldCheck, Leaf, TrendingDown, ArrowUpRight, ArrowDownRight, Globe } from 'lucide-react';

interface DashboardProps {
  logs: CarbonLog[];
  preferences: UserPreferences;
  streak: number;
}

export default function Dashboard({ logs, preferences, streak }: DashboardProps) {
  // Compute metrics
  const totalEmissions = logs.reduce((sum, log) => sum + log.co2e, 0);
  const monthlyBudget = preferences.monthlyTarget;
  const percentageOfBudget = Math.min((totalEmissions / Math.max(monthlyBudget, 1)) * 100, 999);
  
  // Breakdown calculations
  const breakdown: Record<CategoryType, number> = {
    transport: 0,
    energy: 0,
    food: 0,
    shopping: 0,
    waste: 0,
  };
  
  logs.forEach(log => {
    breakdown[log.category] = (breakdown[log.category] || 0) + log.co2e;
  });

  const categoryLabels: Record<CategoryType, string> = {
    transport: 'Transport Commuting',
    energy: 'Home Energy & Utilities',
    food: 'Food Carbon Nutrition',
    shopping: 'Goods & Consumption',
    waste: 'Solid Waste & Recycling',
  };

  const categoryColors: Record<CategoryType, string> = {
    transport: '#8A9A8F', // light olive slate
    energy: '#2D3A32',    // dark slate forest-green
    food: '#5A7D66',      // primary organic green
    shopping: '#C2845E',  // warm natural copper
    waste: '#8F5A7D',     // elegant vintage grape
  };

  const pieData = Object.entries(breakdown).map(([cat, val]) => ({
    name: categoryLabels[cat as CategoryType],
    value: parseFloat(val.toFixed(1)),
    color: categoryColors[cat as CategoryType],
  })).filter(item => item.value > 0);

  // Fallback pie data if no logs found
  const emptyPieData = [
    { name: 'No data logged', value: 1, color: '#e5e7eb' }
  ];

  // Daily chronology dataset for Area Chart
  const logsSorted = [...logs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const dailyTimeline: Record<string, number> = {};
  logsSorted.forEach(log => {
    const formattedDate = new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    dailyTimeline[formattedDate] = (dailyTimeline[formattedDate] || 0) + log.co2e;
  });

  let runningSum = 0;
  const timelineData = Object.entries(dailyTimeline).map(([date, val]) => {
    runningSum += val;
    return {
      date,
      emissions: parseFloat(runningSum.toFixed(1)),
      target: monthlyBudget,
    };
  });

  // Calculate annual projections
  const daysOfLogs = timelineData.length > 0 ? timelineData.length : 1; 
  const averageDailyEmissions = runningSum / Math.max(daysOfLogs, 1);
  const projectedAnnualTons = ((averageDailyEmissions * 365) / 1000).toFixed(2);
  const countryAverage = preferences.country === 'US' ? '14.5' : preferences.country === 'IN' ? '1.9' : preferences.country === 'EU' ? '6.4' : '4.5';
  const comparisonPercent = (parseFloat(projectedAnnualTons) / parseFloat(countryAverage)) * 100;

  return (
    <div className="space-y-6" id="carbon-dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {/* KPI 1 */}
        <div 
          className="bg-white border border-gray-150 p-6 rounded-3xl shadow-sm relative overflow-hidden transition-all hover:shadow-md"
          id="kpi-total-logged"
          aria-label={`Total tracked emissions: ${totalEmissions.toFixed(1)} kilograms of CO2 equivalent`}
        >
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[#8A9A8F] text-[10px] font-mono tracking-widest uppercase font-bold">Tracked Emissions</span>
              <p className="text-3xl font-bold text-gray-800 mt-1 font-serif">{totalEmissions.toFixed(1)} <span className="text-xs font-sans font-medium text-gray-400">kg CO₂e</span></p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full">
              <Leaf className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-[#5C6B61]">
            {rankingFeedback(totalEmissions, monthlyBudget)}
          </div>
        </div>

        {/* KPI 2 */}
        <div 
          className="bg-white border border-gray-150 p-6 rounded-3xl shadow-sm relative overflow-hidden transition-all hover:shadow-md"
          id="kpi-carbon-budget"
          aria-label={`Monthly carbon budget is ${monthlyBudget} kilograms of CO2 equivalent. You are at ${percentageOfBudget.toFixed(0)} percent`}
        >
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[#8A9A8F] text-[10px] font-mono tracking-widest uppercase font-bold">Monthly Budget</span>
              <p className="text-3xl font-bold text-gray-800 mt-1 font-serif">{monthlyBudget} <span className="text-xs font-sans font-medium text-gray-400">kg CO₂e</span></p>
            </div>
            <div className="p-3 bg-emerald-100 text-emerald-700 rounded-full">
              <Goal className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-[#F0EEE9] h-2 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${percentageOfBudget > 100 ? 'bg-orange-500' : percentageOfBudget > 80 ? 'bg-orange-100' : 'bg-emerald-600'}`}
                style={{ width: `${Math.min(percentageOfBudget, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-[#5C6B61] mt-1.5">
              <span className="font-semibold">{percentageOfBudget.toFixed(0)}% Consumed</span>
              <span>Goal: &lt;100%</span>
            </div>
          </div>
        </div>

        {/* KPI 3 */}
        <div 
          className="bg-white border border-gray-150 p-6 rounded-3xl shadow-sm relative overflow-hidden transition-all hover:shadow-md"
          id="kpi-streak"
          aria-label={`Current tracking streak is ${streak} days`}
        >
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[#8A9A8F] text-[10px] font-mono tracking-widest uppercase font-bold">Habit Streak</span>
              <p className="text-3xl font-bold text-gray-800 mt-1 font-serif">{streak} <span className="text-xs font-sans font-medium text-gray-400">Days</span></p>
            </div>
            <div className="p-3 bg-orange-50 text-orange-500 rounded-full">
              <Flame className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-[#5C6B61]">
            <span className="flex items-center">
              <span className="font-semibold text-orange-500 mr-1">Active streak</span> 
              <span>• keep logging!</span>
            </span>
            <span className="bg-emerald-55 text-[10px] font-bold text-emerald-800 px-2.5 py-0.5 rounded font-mono">
              Level {Math.max(1, Math.floor(streak / 5) + 1)}
            </span>
          </div>
        </div>

        {/* KPI 4 */}
        <div 
          className="bg-white border border-gray-150 p-6 rounded-3xl shadow-sm relative overflow-hidden transition-all hover:shadow-md"
          id="kpi-projection"
          aria-label={`Projected annual footprint is ${projectedAnnualTons} metric tons of CO2 equivalent`}
        >
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[#8A9A8F] text-[10px] font-mono tracking-widest uppercase font-bold">Annualized Rate</span>
              <p className="text-3xl font-bold text-gray-800 mt-1 font-serif">{projectedAnnualTons} <span className="text-xs font-sans font-medium text-gray-400">Tons</span></p>
            </div>
            <div className="p-3 bg-orange-100 text-orange-600 rounded-full">
              <Globe className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-xs text-[#5C6B61]">
            <span className="font-semibold text-gray-700 mr-1">{comparisonPercent.toFixed(0)}%</span> of regionalavg ({countryAverage} Tons)
          </div>
        </div>
      </div>

      {/* Main Charts Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Area Chart Trends */}
        <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif font-semibold text-gray-800 text-lg">Carbon Trajectory</h3>
              <p className="text-xs text-[#5C6B61]">Cumulative logged emissions versus target ceiling limit</p>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center"><span className="w-2.5 h-2.5 bg-emerald-600 rounded-full mr-1"></span> Emissions</span>
              <span className="flex items-center"><span className="w-2.5 h-0 border-t-2 border-dashed border-[#C2845E] mr-1"></span> Budget Target</span>
            </div>
          </div>

          <div className="h-72 w-full">
            {timelineData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorEmit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5A7D66" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#5A7D66" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0EEE9" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} style={{ fontSize: '10px', fill: '#8A9A8F' }} />
                  <YAxis tickLine={false} axisLine={false} style={{ fontSize: '10px', fill: '#8A9A8F' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E0DED7', backgroundColor: '#F9F8F4', fontFamily: 'var(--font-sans)', fontSize: '11px' }} 
                    formatter={(value: any) => [`${value} kg CO₂e`, 'Emissions']}
                  />
                  <Area type="monotone" dataKey="emissions" stroke="#5A7D66" strokeWidth={2.5} fillOpacity={1} fill="url(#colorEmit)" />
                  <Area type="monotone" dataKey="target" stroke="#C2845E" strokeWidth={1.5} strokeDasharray="5 5" fill="none" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center bg-gray-50 rounded-2xl p-6 border border-dashed border-gray-200">
                <TrendingDown className="w-8 h-8 text-[#8A9A8F] mb-2" />
                <p className="text-sm font-semibold text-gray-700">No telemetry log entries found</p>
                <p className="text-xs text-gray-400 mt-1">Start detailing transport or energy usage below to see your trajectory</p>
              </div>
            )}
          </div>
        </div>

        {/* Pie Chart Share breakdown */}
        <div className="bg-white border border-gray-150 rounded-3xl p-6 shadow-sm">
          <div>
            <h3 className="font-serif font-semibold text-gray-800 text-lg">Impact Breakdown</h3>
            <p className="text-xs text-[#5C6B61]">Carbon distribution by category sectors</p>
          </div>

          <div className="h-56 mt-4 relative flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => `${value} kg`} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-36 h-36 border-4 border-[#F0EEE9] rounded-full flex items-center justify-center text-center">
                <span className="text-[10px] text-gray-400 px-3 font-mono">Unallocated Grid</span>
              </div>
            )}
            {pieData.length > 0 && (
              <div className="absolute text-center">
                <span className="text-[10px] uppercase tracking-wider text-[#8A9A8F] font-mono font-bold">Sectors</span>
                <p className="text-xl font-bold text-gray-850 font-serif">{pieData.length}</p>
              </div>
            )}
          </div>

          {/* Detailed legends */}
          <div className="mt-4 space-y-2">
            {Object.entries(categoryLabels).map(([cat, label]) => {
              const val = breakdown[cat as CategoryType];
              const color = categoryColors[cat as CategoryType];
              const pct = totalEmissions > 0 ? ((val / totalEmissions) * 100).toFixed(0) : '0';
              return (
                <div key={cat} className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                    <span className="text-gray-600 font-medium">{label}</span>
                  </div>
                  <span className="text-gray-800 font-bold">{val.toFixed(1)} kg ({pct}%)</span>
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* Static comparison panel */}
      <div className="bg-[#2D3A32] text-white rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 opacity-10">
          <Leaf className="w-48 h-48 text-emerald-100" />
        </div>
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <span className="bg-emerald-500/20 text-[#D6E0D9] font-mono text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full">Climate Milestone</span>
            <h4 className="text-2xl font-serif font-medium mt-3 tracking-tight">The 1.5°C Global Allocation Target</h4>
            <p className="text-xs text-[#D6E0D9] mt-2 leading-relaxed">
              To mitigate extreme events, individual budgets need to descend under 2,000 kg annually. Your current tracking configuration aligns you at <span className="font-extrabold text-[#C2845E]">{((parseFloat(projectedAnnualTons) * 1000) / 2000).toFixed(0)}%</span> of the Paris Accord target ceiling.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#5A7D66]/20 border border-emerald-700/30 rounded-2xl p-4 text-center">
              <span className="text-[9px] font-bold font-mono uppercase text-[#D6E0D9] tracking-widest">Avg Global Citizen</span>
              <p className="text-xl font-bold mt-1 font-serif">4.5 Tons</p>
            </div>
            <div className="bg-[#5A7D66]/20 border border-[#5A7D66]/30 rounded-2xl p-4 text-center">
              <span className="text-[9px] font-bold font-mono uppercase text-[#D6E0D9] tracking-widest">Your Projection</span>
              <p className="text-xl font-bold mt-1 text-[#C2845E] font-serif">{projectedAnnualTons} Tons</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function rankingFeedback(logged: number, budget: number) {
  if (logged === 0) return 'Add your first footprint log component to qualify.';
  if (logged <= budget * 0.4) {
    return (
      <>
        <ArrowDownRight className="w-4 h-4 text-emerald-500 mr-1" />
        <span className="text-emerald-600 font-semibold mr-1">Excellent performance.</span> 60%+ budget buffer remaining.
      </>
    );
  }
  if (logged <= budget * 0.8) {
    return (
      <>
        <ArrowDownRight className="w-4 h-4 text-emerald-600 mr-1" />
        <span className="text-emerald-600 font-semibold mr-1 font-mono">Within limits.</span> Decent carbon footprint reserve.
      </>
    );
  }
  if (logged <= budget) {
    return (
      <>
        <ArrowUpRight className="w-4 h-4 text-amber-500 mr-1" />
        <span className="text-amber-500 font-semibold mr-1">Ceiling approaching.</span> Under bounds. Drive carefully.
      </>
    );
  }
  return (
    <>
      <ArrowUpRight className="w-4 h-4 text-red-500 mr-1" />
      <span className="text-red-500 font-extrabold mr-1">Budget Breached!</span> Trim fuel emissions and seek AI coaching immediately.
    </>
  );
}
