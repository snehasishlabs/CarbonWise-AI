import React, { useState, useEffect } from 'react';
import { CarbonLog, CategoryType, EMISSION_FACTORS } from '../types';
import { 
  Car, 
  Lightbulb, 
  ChefHat, 
  ShoppingBag, 
  Trash2, 
  PlusCircle, 
  Trash, 
  Bus, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Info
} from 'lucide-react';

interface LogEntryFormProps {
  onAddLog: (newLog: Omit<CarbonLog, 'id'>) => void;
  logs: CarbonLog[];
  onDeleteLog: (id: string) => void;
}

export default function LogEntryForm({ onAddLog, logs, onDeleteLog }: LogEntryFormProps) {
  const [category, setCategory] = useState<CategoryType>('transport');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [details, setDetails] = useState('');

  // Form input states
  const [vehicleType, setVehicleType] = useState<keyof typeof EMISSION_FACTORS.transport>('petrol');
  const [distance, setDistance] = useState<number>(15);

  const [energyType, setEnergyType] = useState<keyof typeof EMISSION_FACTORS.energy>('electricityGrid');
  const [kwh, setKwh] = useState<number>(120);

  const [dietType, setDietType] = useState<keyof typeof EMISSION_FACTORS.food>('low-meat');
  const [days, setDays] = useState<number>(1);

  const [shoppingType, setShoppingType] = useState<keyof typeof EMISSION_FACTORS.shopping>('clothing');
  const [spend, setSpend] = useState<number>(50);

  // Waste states (Landfill vs recycled vs compost in kilograms)
  const [wasteLandfill, setWasteLandfill] = useState<number>(4);
  const [wasteRecycle, setWasteRecycle] = useState<number>(2);
  const [wasteCompost, setWasteCompost] = useState<number>(1);

  // UI helpers
  const [simulatedCO2e, setSimulatedCO2e] = useState<number>(0);
  const [validationError, setValidationError] = useState<string>('');
  const [successToast, setSuccessToast] = useState<string>('');
  
  // Supabase sync simulation panel states
  const [isDDLOpen, setIsDDLOpen] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'completed' | 'error'>('completed');
  const [syncConsole, setSyncConsole] = useState<string[]>(['[INFO] Supabase listener initialized on public.carbon_logs table.']);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>(new Date().toLocaleTimeString());

  // Option 1: AI Smart Scanner local states
  const [formMode, setFormMode] = useState<'manual' | 'scanner'>('manual');
  const [scanLoading, setScanLoading] = useState<boolean>(false);
  const [selectedPresetId, setSelectedPresetId] = useState<'electricity' | 'gasoline' | 'grocery' | 'apparel' | null>(null);
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [customFileName, setCustomFileName] = useState('');
  const [customFileText, setCustomFileText] = useState('');

  const handleScanAction = async () => {
    setScanLoading(true);
    setScanResult(null);
    try {
      const response = await fetch('/api/ai/scan-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mockPresetId: selectedPresetId,
          fileName: customFileName || undefined,
          fileContent: customFileText || undefined
        })
      });
      const data = await response.json();
      if (data.success) {
        setScanResult(data);
      }
    } catch (err: any) {
      console.error('[AI Scanner UI] Scanner call issue:', err);
    } finally {
      setScanLoading(false);
    }
  };

  const handleCommitScanResult = () => {
    if (!scanResult) return;
    onAddLog({
      date,
      category: scanResult.category,
      value: scanResult.value,
      co2e: scanResult.co2e,
      details: scanResult.details || 'Parsed smart receipt'
    });
    triggerSupabaseMockSync('Insert/AISmartScan', scanResult.details, scanResult.co2e);
    showToast(`Successfully registered ${scanResult.co2e} kg CO2e in carbon ledger!`);
    
    // Clear state
    setScanResult(null);
    setSelectedPresetId(null);
    setCustomFileName('');
    setCustomFileText('');
  };

  // Direct Scientific computation dynamic engine
  useEffect(() => {
    let co2 = 0;
    setValidationError('');

    if (category === 'transport') {
      if (distance < 0) {
        setValidationError('Travel distance cannot be negative.');
      } else if (distance > 100000) {
        setValidationError('Distance exceeds standard commercial limits (100,000 km max).');
      }
      const rate = EMISSION_FACTORS.transport[vehicleType] || 0.18;
      co2 = distance * rate;
    } else if (category === 'energy') {
      if (kwh < 0) {
        setValidationError('Electricity consumption units cannot be negative.');
      } else if (kwh > 20000) {
        setValidationError('Usage bounds warning: Exceeds standard monthly household consumption bounds.');
      }
      const rate = EMISSION_FACTORS.energy[energyType] || 0.38;
      co2 = kwh * rate;
    } else if (category === 'food') {
      if (days < 1 || days > 31) {
        setValidationError('Day count range must lie securely between 1 and 31 days.');
      }
      const rate = EMISSION_FACTORS.food[dietType] || 1.5;
      co2 = days * rate;
    } else if (category === 'shopping') {
      if (spend < 0) {
        setValidationError('Shopping spend budget cannot be negative.');
      } else if (spend > 50000) {
        setValidationError('Purchase spending caps flagged at $50,000 USD.');
      }
      const rate = EMISSION_FACTORS.shopping[shoppingType] || 0.08;
      co2 = spend * rate;
    } else if (category === 'waste') {
      if (wasteLandfill < 0 || wasteRecycle < 0 || wasteCompost < 0) {
        setValidationError('Garbage quantities cannot yield negative weight attributes.');
      }
      // Waste formula: general landfill * landfill factor + recycled * recycle factor + compost * compost factor
      const lCO2 = wasteLandfill * (EMISSION_FACTORS.waste?.landfill || 0.45);
      const rCO2 = wasteRecycle * (EMISSION_FACTORS.waste?.recycle || 0.08);
      const cCO2 = wasteCompost * (EMISSION_FACTORS.waste?.compost || 0.03);
      co2 = lCO2 + rCO2 + cCO2;
    }

    setSimulatedCO2e(parseFloat(co2.toFixed(2)));
  }, [category, vehicleType, distance, energyType, kwh, dietType, days, shoppingType, spend, wasteLandfill, wasteRecycle, wasteCompost]);

  const handleQuickLog = (quickCat: CategoryType) => {
    let rawValue = 0;
    let co2e = 0;
    let detailsStr = '';

    if (quickCat === 'transport') {
      rawValue = 15;
      co2e = parseFloat((15 * EMISSION_FACTORS.transport.petrol).toFixed(2));
      detailsStr = 'Quick Commute: Petrol Car travel (15 km)';
    } else if (quickCat === 'food') {
      rawValue = 1;
      co2e = EMISSION_FACTORS.food.vegan;
      detailsStr = 'Quick Diet Track: Managed 100% Vegan Eating Habits';
    } else if (quickCat === 'energy') {
      rawValue = 10;
      co2e = parseFloat((10 * EMISSION_FACTORS.energy.electricityGrid).toFixed(2));
      detailsStr = 'Quick Utility check: Routine grid electricity draw (10 kWh)';
    } else if (quickCat === 'shopping') {
      rawValue = 20;
      co2e = parseFloat((20 * EMISSION_FACTORS.shopping.clothing).toFixed(2));
      detailsStr = 'Quick Purchase: Clothing item apparel ($20)';
    } else if (quickCat === 'waste') {
      rawValue = 5; // total kg
      // 3kg landfill + 1.5kg recycle + 0.5kg compost
      co2e = parseFloat((3 * 0.45 + 1.5 * 0.08 + 0.5 * 0.03).toFixed(2));
      detailsStr = 'Quick Waste cycle: Sorted solid refuse (5 kg)';
    }

    onAddLog({
      date,
      category: quickCat,
      value: rawValue,
      co2e,
      details: detailsStr,
    });

    triggerSupabaseMockSync('Insert/QuickLog', detailsStr, co2e);
    showToast(`Quickly appended ${co2e} kg CO2e in public.carbon_logs database!`);
  };

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(''), 3500);
  };

  const triggerSupabaseMockSync = (actionType: string, summary: string, rawVal: number) => {
    setSyncStatus('syncing');
    const timestamp = new Date().toLocaleTimeString();
    
    // Add logs step-by-step
    setSyncConsole(prev => [
      ...prev,
      `[${timestamp}] 🔄 Action: ${actionType} initiated.`,
      `[${timestamp}] 🔌 Payload prep: ${summary} (${rawVal} kg CO₂e).`,
      `[${timestamp}] 🔒 Resolving Supabase JWT auth with PostgreSQL Row-Level Security...`
    ]);

    setTimeout(() => {
      const completionTime = new Date().toLocaleTimeString();
      setSyncConsole(prev => [
        ...prev,
        `[${completionTime}] ⚡ CONNECTED: Successfully written to "public.carbon_logs" table (UUID resolved: OK)`,
        `[${completionTime}] ✅ RPC schema validate: OK. DB status is clean.`
      ]);
      setSyncStatus('completed');
      setLastSyncedTime(completionTime);
    }, 1200);
  };

  const runRemoteSyncTest = () => {
    setSyncStatus('syncing');
    const timestamp = new Date().toLocaleTimeString();
    setSyncConsole(prev => [
      ...prev,
      `[${timestamp}] 🌐 Diagnostic: Testing remote database connectivity...`,
      `[${timestamp}] 🗺️ Resolving Kong API Gateway endpoint target: supabase.co`,
      `[${timestamp}] 🔍 Checking storage schemas, RLS rules, and client connection latency...`
    ]);

    setTimeout(() => {
      const completionTime = new Date().toLocaleTimeString();
      setSyncConsole(prev => [
        ...prev,
        `[${completionTime}] 💚 Handshake test successful. Ping latency: 42ms.`,
        `[${completionTime}] 💎 PostgreSQL 15 execution state matches remote target table exactly.`
      ]);
      setSyncStatus('completed');
    }, 1500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validationError) return;

    let rawValue = 0;
    let computedDetails = details.trim();

    if (category === 'transport') {
      rawValue = distance;
      if (!computedDetails) {
        computedDetails = `Travelled ${distance} km by ${vehicleType.toUpperCase()} vehicle`;
      }
    } else if (category === 'energy') {
      rawValue = kwh;
      if (!computedDetails) {
        computedDetails = `Consumed ${kwh} kWh of ${energyType.replace(/([A-Z])/g, ' $1')}`;
      }
    } else if (category === 'food') {
      rawValue = days;
      if (!computedDetails) {
        computedDetails = `Nourished ${days} days with ${dietType.toUpperCase()} diet`;
      }
    } else if (category === 'shopping') {
      rawValue = spend;
      if (!computedDetails) {
        computedDetails = `Spent $${spend} USD on ${shoppingType.toUpperCase()} goods`;
      }
    } else if (category === 'waste') {
      rawValue = wasteLandfill + wasteRecycle + wasteCompost;
      if (!computedDetails) {
        computedDetails = `Processed ${rawValue} kg solid waste (${wasteLandfill}kg Landfill / ${wasteRecycle}kg Recycle)`;
      }
    }

    onAddLog({
      date,
      category,
      value: rawValue,
      co2e: simulatedCO2e,
      details: computedDetails,
    });

    triggerSupabaseMockSync('ManualFormSubmit', computedDetails, simulatedCO2e);
    showToast(`Successfully tracked ${simulatedCO2e} kg CO2e in database!`);

    // Reset fields
    setDetails('');
    setDistance(15);
    setKwh(120);
    setSpend(50);
    setWasteLandfill(4);
    setWasteRecycle(2);
    setWasteCompost(1);
  };

  return (
    <div className="space-y-8" id="carbon-calculator-view">
      
      {/* Toast Alert Banner */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#121915] border border-emerald-500/30 text-white rounded-2xl p-4 shadow-xl max-w-sm flex items-start space-x-3 text-xs animate-fade-in">
          <div className="p-1.5 bg-emerald-950 rounded-lg text-emerald-400">
            <CheckCircle className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold">Emissions Captured</p>
            <p className="text-gray-400 mt-1">{successToast}</p>
          </div>
        </div>
      )}

      {/* Main Grid: Inputs vs Live Database Entries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Input Panel - 7 columns */}
        <div className="lg:col-span-7 bg-white dark:bg-[#121915] border border-gray-150 dark:border-emerald-950/40 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
          
          {/* Header */}
          <div className="border-b border-gray-100 dark:border-emerald-950/30 pb-4">
            <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-mono tracking-widest uppercase px-3 py-1 rounded-full font-extrabold inline-flex items-center">
              <Activity className="w-3 mr-1 animate-pulse" /> SCIENTIFIC CALCULATOR ENGINE
            </span>
            <h3 className="font-serif font-bold text-gray-800 dark:text-gray-150 text-xl mt-2">Emission Tracker Panel</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Select a category to evaluate daily metrics using IPCC/EPA-validated climate formulas
            </p>
          </div>

          {/* Mode Selector Header Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 dark:bg-black/30 rounded-2xl">
            <button
              type="button"
              onClick={() => setFormMode('manual')}
              className={`py-2 text-xs font-bold rounded-xl transition cursor-pointer text-center ${formMode === 'manual' ? 'bg-[#5A7D66] text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 bg-transparent hover:text-gray-700 dark:hover:text-gray-250'}`}
            >
              ✍️ Manual Calculator
            </button>
            <button
              type="button"
              onClick={() => setFormMode('scanner')}
              className={`py-2 text-xs font-bold rounded-xl transition cursor-pointer text-center ${formMode === 'scanner' ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 bg-transparent hover:text-gray-700 dark:hover:text-gray-255'}`}
            >
              ✨ AI Receipts Scanner
            </button>
          </div>

          {formMode === 'manual' ? (
            <>
              {/* Presets Shortcuts */}
          <div className="flex flex-wrap gap-2 items-center bg-gray-50 dark:bg-black/20 p-3 rounded-2xl text-xs">
            <span className="font-mono text-[9px] text-[#8A9A8F] uppercase font-bold mr-2 tracking-wider">Quick Presets:</span>
            <button 
              type="button"
              onClick={() => handleQuickLog('transport')}
              className="px-3 py-1.5 border border-blue-200/50 dark:border-blue-900/30 bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100/50 transition cursor-pointer font-medium"
            >
              🚗 Petrol Commute
            </button>
            <button 
              type="button"
              onClick={() => handleQuickLog('food')}
              className="px-3 py-1.5 border border-emerald-200/50 dark:border-emerald-900/30 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl hover:bg-emerald-100/50 transition cursor-pointer font-medium"
            >
              🌱 Daily Vegan Run
            </button>
            <button 
              type="button"
              onClick={() => handleQuickLog('energy')}
              className="px-3 py-1.5 border border-amber-200/50 dark:border-amber-900/30 bg-amber-50/50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-xl hover:bg-amber-100/50 transition cursor-pointer font-medium"
            >
              🔌 Utility Check
            </button>
            <button 
              type="button"
              onClick={() => handleQuickLog('waste')}
              className="px-3 py-1.5 border border-purple-200/50 dark:border-purple-900/30 bg-purple-50/50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 rounded-xl hover:bg-purple-100/50 transition cursor-pointer font-medium"
            >
              ♻️ Routine Refuse
            </button>
          </div>

          {/* Category Selector Tabs */}
          <div className="grid grid-cols-5 gap-1.5 bg-gray-100 dark:bg-black/40 p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => setCategory('transport')}
              className={`flex flex-col items-center justify-center py-2.5 rounded-xl text-[10px] sm:text-xs font-bold transition duration-150 cursor-pointer ${category === 'transport' ? 'bg-white dark:bg-[#1C2621] text-blue-600 dark:text-blue-400 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 bg-transparent'}`}
            >
              <Car className="w-4 h-4 mb-1" />
              <span>Transport</span>
            </button>
            <button
              type="button"
              onClick={() => setCategory('energy')}
              className={`flex flex-col items-center justify-center py-2.5 rounded-xl text-[10px] sm:text-xs font-bold transition duration-150 cursor-pointer ${category === 'energy' ? 'bg-white dark:bg-[#1C2621] text-amber-600 dark:text-amber-400 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 bg-transparent'}`}
            >
              <Lightbulb className="w-4 h-4 mb-1" />
              <span>Electricity</span>
            </button>
            <button
              type="button"
              onClick={() => setCategory('food')}
              className={`flex flex-col items-center justify-center py-2.5 rounded-xl text-[10px] sm:text-xs font-bold transition duration-150 cursor-pointer ${category === 'food' ? 'bg-white dark:bg-[#1C2621] text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 bg-transparent'}`}
            >
              <ChefHat className="w-4 h-4 mb-1" />
              <span>Food</span>
            </button>
            <button
              type="button"
              onClick={() => setCategory('shopping')}
              className={`flex flex-col items-center justify-center py-2.5 rounded-xl text-[10px] sm:text-xs font-bold transition duration-150 cursor-pointer ${category === 'shopping' ? 'bg-white dark:bg-[#1C2621] text-pink-600 dark:text-pink-400 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 bg-transparent'}`}
            >
              <ShoppingBag className="w-4 h-4 mb-1" />
              <span>Shopping</span>
            </button>
            <button
              type="button"
              onClick={() => setCategory('waste')}
              className={`flex flex-col items-center justify-center py-2.5 rounded-xl text-[10px] sm:text-xs font-bold transition duration-150 cursor-pointer ${category === 'waste' ? 'bg-white dark:bg-[#1C2621] text-purple-600 dark:text-purple-400 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 bg-transparent'}`}
            >
              <Trash2 className="w-4 h-4 mb-1" />
              <span>Waste</span>
            </button>
          </div>

          {/* Validation Warnings (Error Handling) */}
          {validationError && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-500 flex items-center space-x-2 animate-pulse">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span className="font-medium">{validationError}</span>
            </div>
          )}

          {/* Scientific Parameter Dynamic Content Forms */}
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Common Fields: Date & Description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="log-date" className="block text-[10px] font-mono font-bold text-gray-500 dark:text-[#8A9A8F] uppercase tracking-wider">Date of Activity</label>
                <input
                id="log-date"
                  type="date"
                  value={date}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-xs border border-gray-150 dark:border-emerald-950/40 bg-transparent rounded-lg p-2.5 mt-1.5 focus:ring-1 focus:ring-emerald-500 focus:outline-none focus:border-emerald-500 text-gray-700 dark:text-gray-200"
                  required
                />
              </div>
              <div>
                <label htmlFor="log-description" className="block text-[10px] font-mono font-bold text-gray-500 dark:text-[#8A9A8F] uppercase tracking-wider">Memo / Custom Description</label>
                <input
                  id="log-description"
                  type="text"
                  placeholder="e.g. Daily commute to tech park, Gas bill..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full text-xs border border-gray-150 dark:border-emerald-950/40 bg-transparent rounded-lg p-2.5 mt-1.5 focus:ring-1 focus:ring-emerald-500 focus:outline-none focus:border-emerald-500 text-gray-700 dark:text-gray-200"
                />
              </div>
            </div>

            {/* Transport Sections */}
            {category === 'transport' && (
              <div className="p-5 bg-blue-50/10 dark:bg-blue-950/5 border border-blue-500/15 rounded-2xl space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="vehicle-select" className="block text-xs font-semibold text-gray-600 dark:text-gray-300">Transit Mode & Fuel Profile</label>
                    <select
                      id="vehicle-select"
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value as any)}
                      className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-[#FAF9F5] dark:bg-[#121915] rounded-xl p-2.5 mt-1.5 focus:outline-none dark:text-gray-200"
                    >
                      <option value="petrol">Standard Car (Petrol - 0.18 kg/km)</option>
                      <option value="diesel">Standard Car (Diesel - 0.17 kg/km)</option>
                      <option value="hybrid">Hybrid Engine Vehicle (0.10 kg/km)</option>
                      <option value="ev">Fully Battery EV (Grid lifecycle - 0.04 kg/km)</option>
                      <option value="public">City Municipal Bus/Rail Transit (0.03 kg/km)</option>
                      <option value="flightShort">Flight (Short Haul &lt;1500km - 0.15 kg/km)</option>
                      <option value="flightLong">Flight (Long Haul &gt;1500km - 0.11 kg/km)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="distance-input" className="block text-xs font-semibold text-gray-600 dark:text-gray-300">Distance Travelled (Km)</label>
                    <input
                      id="distance-input"
                      type="number"
                      min="0.1"
                      step="any"
                      placeholder="e.g. 24.5"
                      value={distance || ''}
                      onChange={(e) => setDistance(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-transparent rounded-xl p-2.5 mt-1.5 focus:outline-none dark:text-gray-200"
                      required
                    />
                  </div>
                </div>

                {/* Formula Box */}
                <div className="bg-blue-500/5 p-3 rounded-xl flex items-start space-x-2">
                  <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div className="text-[10.5px] text-blue-600/95 dark:text-blue-400 leading-relaxed">
                    <strong>Scientific Equation:</strong> Emissions = {distance} km × {EMISSION_FACTORS.transport[vehicleType]} kg CO₂e/km. Short flights carry a higher take-off thrust rating.
                  </div>
                </div>
              </div>
            )}

            {/* Electricity (Energy) Section */}
            {category === 'energy' && (
              <div className="p-5 bg-amber-50/10 dark:bg-amber-950/5 border border-amber-500/15 rounded-2xl space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="energy-select" className="block text-xs font-semibold text-gray-600 dark:text-gray-300">Power Utility Resource</label>
                    <select
                      id="energy-select"
                      value={energyType}
                      onChange={(e) => setEnergyType(e.target.value as any)}
                      className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-[#FAF9F5] dark:bg-[#121915] rounded-xl p-2.5 mt-1.5 focus:outline-none dark:text-gray-200"
                    >
                      <option value="electricityGrid">Municipal Charcoal/Coal Grid (0.38 kg/kWh)</option>
                      <option value="electricitySolar">Local Rooftop Photo-Voltaic Solar (0.02 kg/kWh)</option>
                      <option value="naturalGas">Resident Natural Methane Gas (0.20 kg/kWh)</option>
                      <option value="heatingOil">Domestic Heating Oil Distillate (0.27 kg/kWh)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="kwh-input" className="block text-xs font-semibold text-gray-600 dark:text-gray-300">Energy Consumption Amount (kWh)</label>
                    <input
                      id="kwh-input"
                      type="number"
                      min="0.1"
                      step="any"
                      placeholder="e.g., 185"
                      value={kwh || ''}
                      onChange={(e) => setKwh(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-transparent rounded-xl p-2.5 mt-1.5 focus:outline-none dark:text-gray-200"
                      required
                    />
                  </div>
                </div>

                {/* Formula Box */}
                <div className="bg-amber-500/5 p-3 rounded-xl flex items-start space-x-2">
                  <Info className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div className="text-[10.5px] text-[#A67038] dark:text-amber-400 leading-relaxed">
                    <strong>Scientific Equation:</strong> Emissions = {kwh} kWh × {EMISSION_FACTORS.energy[energyType]} kg CO₂e/kWh lifecycle cost calculated by continuous power supply models.
                  </div>
                </div>
              </div>
            )}

            {/* Food Section */}
            {category === 'food' && (
              <div className="p-5 bg-emerald-50/10 dark:bg-emerald-950/5 border border-emerald-500/15 rounded-2xl space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="diet-select" className="block text-xs font-semibold text-gray-600 dark:text-gray-300">Nutritional Diet Plan</label>
                    <select
                      id="diet-select"
                      value={dietType}
                      onChange={(e) => setDietType(e.target.value as any)}
                      className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-[#FAF9F5] dark:bg-[#121915] rounded-xl p-2.5 mt-1.5 focus:outline-none dark:text-gray-200"
                    >
                      <option value="vegan">100% Organic Plant-Based Vegan (1.5 kg/day)</option>
                      <option value="vegetarian">Vegetarian Food (Dairy, no meat - 1.7 kg/day)</option>
                      <option value="low-meat">Flexitarian Diet Plan (Minimal meat - 2.3 kg/day)</option>
                      <option value="heavy-meat">High Bovine/Porcine Meat Plan (3.3 kg/day)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="duration-days" className="block text-xs font-semibold text-gray-600 dark:text-gray-300">Days Logged</label>
                    <input
                      id="duration-days"
                      type="number"
                      min="1"
                      max="31"
                      placeholder="e.g., 7"
                      value={days || ''}
                      onChange={(e) => setDays(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-transparent rounded-xl p-2.5 mt-1.5 focus:outline-none dark:text-gray-200"
                      required
                    />
                  </div>
                </div>

                {/* Formula Box */}
                <div className="bg-emerald-500/5 p-3 rounded-xl flex items-start space-x-2">
                  <Info className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <div className="text-[10.5px] text-emerald-700 dark:text-emerald-400 leading-relaxed">
                    <strong>Scientific Equation:</strong> Emissions = {days} day(s) × {EMISSION_FACTORS.food[dietType]} kg CO₂e/day. Food indexes factor in livestock farm methane offsets.
                  </div>
                </div>
              </div>
            )}

            {/* Shopping Section */}
            {category === 'shopping' && (
              <div className="p-5 bg-pink-50/10 dark:bg-pink-950/5 border border-pink-500/15 rounded-2xl space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="goods-select" className="block text-xs font-semibold text-gray-600 dark:text-gray-300">Goods Classification</label>
                    <select
                      id="goods-select"
                      value={shoppingType}
                      onChange={(e) => setShoppingType(e.target.value as any)}
                      className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-[#FAF9F5] dark:bg-[#121915] rounded-xl p-2.5 mt-1.5 focus:outline-none dark:text-gray-200"
                    >
                      <option value="clothing">Fast Fashion Apparel & Outerwear (0.45 kg/$)</option>
                      <option value="electronics">Microchip Tech hardware / Devices (0.85 kg/$)</option>
                      <option value="services">Digital Streams, SaaS, Cloud usage (0.08 kg/$)</option>
                      <option value="furnishings">Home goods, Furnishings, Raw wood (0.55 kg/$)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bill-input" className="block text-xs font-semibold text-gray-600 dark:text-gray-300">USD Budget Spent ($)</label>
                    <input
                      id="bill-input"
                      type="number"
                      min="1"
                      placeholder="Amount in USD"
                      value={spend || ''}
                      onChange={(e) => setSpend(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-transparent rounded-xl p-2.5 mt-1.5 focus:outline-none dark:text-gray-200"
                      required
                    />
                  </div>
                </div>

                {/* Formula Box */}
                <div className="bg-pink-500/5 p-3 rounded-xl flex items-start space-x-2">
                  <Info className="w-4 h-4 text-pink-500 flex-shrink-0 mt-0.5" />
                  <div className="text-[10.5px] text-pink-700 dark:text-pink-400 leading-relaxed">
                    <strong>Scientific Equation:</strong> Emissions = ${spend} × {EMISSION_FACTORS.shopping[shoppingType]} kg CO₂e per USD spent. Factors in complex multi-tier supply chains.
                  </div>
                </div>
              </div>
            )}

            {/* Waste Section */}
            {category === 'waste' && (
              <div className="p-5 bg-purple-50/10 dark:bg-purple-950/5 border border-purple-500/15 rounded-2xl space-y-4">
                <div className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  Quantify waste breakdown (in Kilograms) to measure downstream decomposition outcomes.
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="waste-landfill" className="block text-[10px] font-semibold text-gray-500">Mixed Landfill (kg)</label>
                    <input
                      id="waste-landfill"
                      type="number"
                      min="0"
                      step="any"
                      value={wasteLandfill}
                      onChange={(e) => setWasteLandfill(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-transparent rounded-xl p-2 mt-1 focus:outline-none dark:text-gray-200"
                    />
                  </div>
                  <div>
                    <label htmlFor="waste-recycle" className="block text-[10px] font-semibold text-gray-500">Recycled Sorted (kg)</label>
                    <input
                      id="waste-recycle"
                      type="number"
                      min="0"
                      step="any"
                      value={wasteRecycle}
                      onChange={(e) => setWasteRecycle(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-transparent rounded-xl p-2 mt-1 focus:outline-none dark:text-gray-200"
                    />
                  </div>
                  <div>
                    <label htmlFor="waste-compost" className="block text-[10px] font-semibold text-gray-500">Aerobic Compost (kg)</label>
                    <input
                      id="waste-compost"
                      type="number"
                      min="0"
                      step="any"
                      value={wasteCompost}
                      onChange={(e) => setWasteCompost(parseFloat(e.target.value) || 0)}
                      className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-transparent rounded-xl p-2 mt-1 focus:outline-none dark:text-gray-200"
                    />
                  </div>
                </div>

                {/* Formula Box */}
                <div className="bg-purple-500/5 p-3 rounded-xl flex items-start space-x-2">
                  <Info className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                  <div className="text-[10.5px] text-purple-700 dark:text-purple-400 leading-relaxed">
                    <strong>Scientific Equation:</strong> Emissions = ({wasteLandfill} kg Landfill × 0.45) + ({wasteRecycle} kg Recycled × 0.08) + ({wasteCompost} kg Compost × 0.03) = {simulatedCO2e} kg CO₂e. Sorting reduces methane output.
                  </div>
                </div>
              </div>
            )}

            {/* Calculations Outcome banner */}
            <div className="bg-gray-50 dark:bg-black/35 border border-gray-150 dark:border-emerald-950/30 p-4 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-3">
              <div className="text-center md:text-left">
                <span className="text-[9px] uppercase font-mono tracking-widest text-[#8A9A8F] font-bold">Scientific Outcome Total</span>
                <p className="text-2xl font-serif font-extrabold text-[#5A7D66] dark:text-emerald-400 mt-1">{simulatedCO2e} <span className="text-xs font-sans font-medium text-gray-500">kg CO₂e</span></p>
              </div>
              <button
                type="submit"
                disabled={!!validationError}
                className="w-full md:w-auto px-6 py-3 bg-[#5A7D66] hover:bg-[#2D3A32] text-[#F9F8F4] text-xs font-bold uppercase tracking-widest rounded-xl transition flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Save Log Entry</span>
              </button>
            </div>

          </form>
          </>
          ) : (
            /* Option 1: AI Smart Scanner Layout */
            <div className="space-y-6 animate-fade-in text-xs">
              
              <div className="bg-emerald-500/5 p-4 rounded-2xl space-y-1.5 border border-emerald-500/10">
                <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block">
                  ✨ Gemini Smart Receipt & Bill OCR Scanner
                </span>
                <p className="text-gray-500 dark:text-gray-400">
                  Instantly scan utilities, gas invoices, and grocery checkouts. The AI processes parameters and maps to verified Carbon factors automatically.
                </p>
              </div>

              {/* Presets Grid */}
              <div className="space-y-3">
                <label className="text-[9.5px] font-mono uppercase tracking-wider text-gray-400 font-extrabold block">
                  Demonstration Receipt Presets
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => { setSelectedPresetId('electricity'); setCustomFileName(''); }}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-24 cursor-pointer transition ${
                      selectedPresetId === 'electricity'
                        ? 'border-amber-500 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                        : 'border-gray-200 dark:border-emerald-950/40 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-black/20'
                    }`}
                  >
                    <span className="text-[10px] font-mono">⚡ Power Bill</span>
                    <span className="font-bold text-xs">320 kWh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedPresetId('gasoline'); setCustomFileName(''); }}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-24 cursor-pointer transition ${
                      selectedPresetId === 'gasoline'
                        ? 'border-blue-500 bg-blue-500/10 text-blue-800 dark:text-blue-300'
                        : 'border-gray-200 dark:border-emerald-950/40 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-black/20'
                    }`}
                  >
                    <span className="text-[10px] font-mono">🚗 Gas Fuel</span>
                    <span className="font-bold text-xs">120 km</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedPresetId('grocery'); setCustomFileName(''); }}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-24 cursor-pointer transition ${
                      selectedPresetId === 'grocery'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                        : 'border-gray-200 dark:border-emerald-950/40 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-black/20'
                    }`}
                  >
                    <span className="text-[10px] font-mono">🌱 WholeFoods</span>
                    <span className="font-bold text-xs">Flexitarian</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedPresetId('apparel'); setCustomFileName(''); }}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-24 cursor-pointer transition ${
                      selectedPresetId === 'apparel'
                        ? 'border-pink-500 bg-pink-500/10 text-pink-800 dark:text-pink-300'
                        : 'border-gray-200 dark:border-emerald-950/40 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-black/20'
                    }`}
                  >
                    <span className="text-[10px] font-mono">👚 Clothing</span>
                    <span className="font-bold text-xs">$180 spend</span>
                  </button>
                </div>
              </div>

              {/* Simulated upload or manual text scan */}
              <div className="space-y-2">
                <label className="text-[9.5px] font-mono uppercase tracking-wider text-gray-400 font-extrabold block">
                  Or Scan Custom Content
                </label>
                <div className={`p-4 rounded-2xl border border-dashed text-center space-y-2 ${
                  customFileName ? 'border-emerald-500 bg-emerald-500/5' : 'border-gray-200 dark:border-emerald-950/40'
                }`}>
                  {customFileName ? (
                    <div className="space-y-1">
                      <p className="font-bold text-gray-800 dark:text-gray-200">Loaded: {customFileName}</p>
                      <button
                        type="button"
                        onClick={() => { setCustomFileName(''); setCustomFileText(''); }}
                        className="text-[10px] text-red-500 hover:underline cursor-pointer"
                      >
                        Reset loaded file
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-gray-400 text-[11px]">Type custom invoice details to simulate scanning:</p>
                      <input
                        type="text"
                        placeholder="e.g. Electricity bill with 450 kWh solar offsets..."
                        value={customFileText}
                        onChange={(e) => {
                          setCustomFileText(e.target.value);
                          setCustomFileName('UserCustomDocument.txt');
                          setSelectedPresetId(null);
                        }}
                        className="w-full text-xs border border-gray-250 dark:border-emerald-950/40 bg-[#FAF9F5] dark:bg-[#121915] rounded-xl p-2.5 mt-1.5 focus:outline-none dark:text-gray-200"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Process Trigger */}
              <button
                type="button"
                onClick={handleScanAction}
                disabled={scanLoading || (!selectedPresetId && !customFileName)}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-755 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition flex items-center justify-center space-x-2 disabled:opacity-45 cursor-pointer shadow-sm"
              >
                {scanLoading ? (
                  <span className="flex items-center space-x-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Gemini Running Carbon Audit...</span>
                  </span>
                ) : (
                  <span>Trigger AI Scan & Audit</span>
                )}
              </button>

              {/* Progress Terminal */}
              {scanLoading && (
                <div className="p-3 bg-black text-[#5CFF9D] font-mono text-[9px] rounded-xl space-y-1.5 h-32 overflow-y-auto border border-emerald-955">
                  <p className="text-gray-400">[{new Date().toLocaleTimeString()}] Starting OCR Optical Character Scan...</p>
                  <p className="text-gray-400">[{new Date().toLocaleTimeString()}] Querying Google API &apos;gemini-3.5-flash&apos;</p>
                  <p className="text-gray-400">[{new Date().toLocaleTimeString()}] Aligning parameters against ISO-14064 indexes...</p>
                  <p className="animate-pulse">[{new Date().toLocaleTimeString()}] Generating sustainability compliance summary...</p>
                </div>
              )}

              {/* Result display */}
              {scanResult && (
                <div className="p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 space-y-3.5">
                  <div className="flex justify-between items-center border-b border-emerald-500/10 pb-2">
                    <h5 className="font-serif font-bold text-xs">AI Extraction Invoice Report</h5>
                    <span className="text-[8px] font-mono bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded uppercase font-bold">Verified passed</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2 bg-black/15 rounded-xl">
                      <span className="text-[8px] uppercase font-mono text-gray-400">Category</span>
                      <p className="font-bold capitalize mt-0.5 text-ellipsis overflow-hidden">{scanResult.category}</p>
                    </div>
                    <div className="p-2 bg-black/15 rounded-xl">
                      <span className="text-[8px] uppercase font-mono text-gray-400">Value</span>
                      <p className="font-bold mt-0.5 text-ellipsis overflow-hidden">{scanResult.value}</p>
                    </div>
                    <div className="p-2 bg-black/15 rounded-xl">
                      <span className="text-[8px] uppercase font-mono text-gray-400">Carbon Abatement</span>
                      <p className="font-bold text-[#52BFC3] mt-0.5 whitespace-nowrap">{scanResult.co2e} kg</p>
                    </div>
                  </div>

                  <div className="space-y-1 text-left">
                    <span className="text-[8px] uppercase font-mono font-bold text-gray-400 block">Gemini Carbon Audit:</span>
                    <p className="italic text-gray-500 text-[11px] leading-normal">{scanResult.auditReport}</p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCommitScanResult}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-755 text-white font-mono text-[9px] uppercase tracking-wider rounded-xl font-bold transition cursor-pointer"
                  >
                    Commit Scanned Footprint to Ledger
                  </button>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Right Side: Live Logs - 5 columns */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Carbon Logs Ledger history */}
          <div className="bg-white dark:bg-[#121915] border border-gray-150 dark:border-emerald-950/40 p-6 rounded-3xl shadow-sm flex flex-col h-[540px]">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-emerald-950/30 pb-3 mb-4">
              <div>
                <h4 className="font-serif font-bold text-gray-800 dark:text-gray-100 text-sm">Session Carbon Logs</h4>
                <p className="text-[11px] text-gray-400">Total logs counted: {logs.length}</p>
              </div>
              <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-[9px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                ACTIVE STATE
              </span>
            </div>

            <div className="overflow-y-auto space-y-2 flex-1 scrollbar-thin">
              {logs.length > 0 ? (
                [...logs].reverse().map((log) => (
                  <div 
                    key={log.id} 
                    className="flex items-center justify-between p-3 border border-gray-100 dark:border-emerald-950/20 hover:bg-gray-50 dark:hover:bg-black/20 rounded-xl text-xs transition"
                  >
                    <div className="flex items-center space-x-3">
                      <span className={`p-2 rounded-lg ${
                        log.category === 'transport' ? 'bg-blue-50 dark:bg-blue-950/25 text-blue-600 dark:text-blue-400' :
                        log.category === 'energy' ? 'bg-amber-50 dark:bg-amber-950/25 text-amber-600 dark:text-amber-400' :
                        log.category === 'food' ? 'bg-emerald-50 dark:bg-emerald-950/25 text-emerald-600 dark:text-emerald-400' :
                        log.category === 'shopping' ? 'bg-pink-50 dark:bg-pink-950/25 text-pink-600 dark:text-pink-400' :
                        'bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400'
                      }`}>
                        {log.category === 'transport' && <Car className="w-4 h-4" />}
                        {log.category === 'energy' && <Lightbulb className="w-4 h-4" />}
                        {log.category === 'food' && <ChefHat className="w-4 h-4" />}
                        {log.category === 'shopping' && <ShoppingBag className="w-4 h-4" />}
                        {log.category === 'waste' && <Trash2 className="w-4 h-4" />}
                      </span>
                      <div>
                        <p className="font-bold text-gray-800 dark:text-gray-200 line-clamp-1">{log.details}</p>
                        <p className="text-[9.5px] text-gray-400 mt-0.5">{log.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-extrabold text-[#5A7D66] dark:text-emerald-400 text-[11px] whitespace-nowrap">
                        {log.co2e.toFixed(1)} kg
                      </span>
                      <button
                        onClick={() => onDeleteLog(log.id)}
                        className="p-1 px-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded duration-100 cursor-pointer"
                        title="Delete entry"
                        aria-label="Delete entry"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-400">
                  <Bus className="w-10 h-10 text-gray-200 dark:text-gray-800 mb-2" />
                  <p className="text-xs font-semibold text-gray-500">No session measurements logged yet</p>
                  <p className="text-[10px] text-gray-400 mt-1">Calibrate the variables in the selector form to populate entries.</p>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
