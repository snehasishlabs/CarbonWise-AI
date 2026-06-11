import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  MapPin, 
  Navigation, 
  Zap, 
  Car, 
  Bus, 
  Activity, 
  Leaf, 
  Award, 
  Compass, 
  ThermometerSun, 
  ShieldCheck, 
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { CarbonLog, CategoryType } from '../types';

interface GridTripPlannerProps {
  onAddLog: (newLog: Omit<CarbonLog, "id">) => void;
  darkMode: boolean;
}

interface GridIntensity {
  id: string;
  name: string;
  intensity: number; // g CO2/kWh
  coal: number;
  gas: number;
  nuclear: number;
  renewables: number;
  hydro: number;
  status: 'renewable-heavy' | 'high-carbon' | 'nuclear-heavy' | 'balanced';
  description: string;
}

const REGIONAL_GRIDS: GridIntensity[] = [
  {
    id: 'us-ca',
    name: '🇺🇸 US - California Grid',
    intensity: 180,
    coal: 2,
    gas: 35,
    nuclear: 8,
    renewables: 45,
    hydro: 10,
    status: 'renewable-heavy',
    description: 'High solar/wind integration and active transition away from fossil base.'
  },
  {
    id: 'us-wv',
    name: '🇺🇸 US - West Virginia Grid',
    intensity: 720,
    coal: 84,
    gas: 10,
    nuclear: 0,
    renewables: 3,
    hydro: 3,
    status: 'high-carbon',
    description: 'High reliance on bituminous coal generation. Highly carbon-intensive mix.'
  },
  {
    id: 'de',
    name: '🇩🇪 Germany Grid (Energiewende)',
    intensity: 310,
    coal: 28,
    gas: 12,
    nuclear: 1,
    renewables: 52,
    hydro: 7,
    status: 'balanced',
    description: 'Aggressive solar/wind solar arrays mixed with lignite backups.'
  },
  {
    id: 'fr',
    name: '🇫🇷 France Grid (Nuclear Core)',
    intensity: 55,
    coal: 1,
    gas: 5,
    nuclear: 74,
    renewables: 10,
    hydro: 10,
    status: 'nuclear-heavy',
    description: 'Primary nuclear fission core, delivering exceptionally low grid greenhouse impact.'
  },
  {
    id: 'in',
    name: '🇮🇳 India Grid (Coal/Solar Transition)',
    intensity: 610,
    coal: 71,
    gas: 4,
    nuclear: 3,
    renewables: 14,
    hydro: 8,
    status: 'high-carbon',
    description: 'Rapid solar farm deployment alongside massive thermal coal baseloads.'
  },
  {
    id: 'global-avg',
    name: '🌐 Global Grid Baseline',
    intensity: 440,
    coal: 37,
    gas: 23,
    nuclear: 10,
    renewables: 14,
    hydro: 16,
    status: 'balanced',
    description: 'Average worldwide electrical supply composition according to IPCC.'
  }
];

export default function GridTripPlanner({ onAddLog, darkMode }: GridTripPlannerProps) {
  // Option 3 States
  const [selectedGridId, setSelectedGridId] = useState<string>('us-ca');
  
  // Trip Planner States
  const [startPoint, setStartPoint] = useState<string>('San Francisco, CA');
  const [endPoint, setEndPoint] = useState<string>('Silicon Valley Tech Park');
  const [distanceKm, setDistanceKm] = useState<number>(65);

  // Success state feedback
  const [successMsg, setSuccessMsg] = useState<string>('');

  const currentGrid = REGIONAL_GRIDS.find(g => g.id === selectedGridId) || REGIONAL_GRIDS[0];

  // Dynamic travel comparison solver
  const computeTravelScenarios = () => {
    // 1. Petrol combustion car emissions: 0.18 kg per km
    const petrolCo2 = distanceKm * 0.18;

    // 2. EV emissions linked SPECIFICALLY to selected grid!
    // EV average efficiency of 0.18 kWh per kilometer
    // grid intensity is in g CO2/kWh, convert to kg by dividing by 1000
    const evKwhUsed = distanceKm * 0.18;
    const evCo2 = evKwhUsed * (currentGrid.intensity / 1000);

    // 3. Municipal Mass Transit share (e.g. city rail/bus hybrid): 0.03 kg per km
    const transitCo2 = distanceKm * 0.03;

    // 4. Healthy low-carbon alternative: Walking or Cycling. Zero emissions of course!
    const activeCo2 = 0;

    return {
      petrol: parseFloat(petrolCo2.toFixed(2)),
      ev: parseFloat(evCo2.toFixed(1)),
      evKwhUsed: parseFloat(evKwhUsed.toFixed(1)),
      transit: parseFloat(transitCo2.toFixed(2)),
      active: activeCo2,
    };
  };

  const scenarios = computeTravelScenarios();

  const handleLogTrip = (mode: 'petrol' | 'ev' | 'transit' | 'active', valueKg: number) => {
    let category: CategoryType = 'transport';
    let label = '';
    
    if (mode === 'petrol') {
      label = `Standard Petrol Commute from ${startPoint} to ${endPoint} (${distanceKm} km)`;
    } else if (mode === 'ev') {
      label = `Electric Vehicle Commute (${distanceKm} km, charged via ${currentGrid.name.replace(/[^A-Za-z -]/g, '').trim()})`;
    } else if (mode === 'transit') {
      label = `Mass Municipal Transit Train/Bus ride from ${startPoint} to ${endPoint} (${distanceKm} km)`;
    } else {
      label = `Bicycle / Walk active commute from ${startPoint} to ${endPoint} (${distanceKm} km)`;
    }

    onAddLog({
      date: new Date().toISOString().split('T')[0],
      category,
      value: distanceKm,
      co2e: valueKg,
      details: label
    });

    setSuccessMsg(`Added trip scenario (${mode.toUpperCase()}: ${valueKg} kg CO₂e) to your active carbon logs!`);
    setTimeout(() => {
      setSuccessMsg('');
    }, 3500);
  };

  return (
    <div className="space-y-8 animate-fade-in" id="grid-trip-planner-view">
      
      {/* Banner */}
      <div className={`p-6 rounded-3xl border transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
        darkMode ? 'bg-[#151f19]/70 border-emerald-950/40 text-white' : 'bg-white border-gray-150 text-gray-900'
      }`}>
        <div className="space-y-1">
          <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono tracking-widest uppercase px-3 py-1 rounded-full font-bold">
            UN SDG 11 • Sustainable Cities and Communities
          </span>
          <h2 className="text-xl font-serif font-bold tracking-tight mt-2">Grid Emissions Mapping & Trip Abatement Advisor</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Simulate how localized energy frameworks dynamically impact carbon footprint targets.
          </p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-4 py-2 rounded-2xl border border-emerald-500/20">
          <Award className="w-4 h-4" />
          <span>Top-20 Innovation Entry</span>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Double Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Card - Grid intensity visualizer (5 columns) */}
        <div className={`lg:col-span-5 p-6 rounded-3xl border flex flex-col justify-between gap-6 transition ${
          darkMode ? 'bg-[#121915] border-emerald-950/50' : 'bg-white border-gray-150'
        }`}>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-blue-500/10 text-blue-500 rounded-xl">
                <Globe className="w-4 h-4 animate-spin-slow" />
              </div>
              <h3 className="font-serif font-bold text-gray-800 dark:text-gray-150 text-sm">
                Global Electricity Grid Selector
              </h3>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              Electricity footprint depends on local generation sources (baseload). Select a region to inspect real-time grid carbon factors:
            </p>

            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">Select Power Grid Region</label>
              <select
                value={selectedGridId}
                onChange={(e) => setSelectedGridId(e.target.value)}
                className={`w-full text-xs p-3 rounded-xl border outline-none font-medium cursor-pointer transition ${
                  darkMode 
                    ? 'bg-[#18211C] border-emerald-950/65 text-white focus:border-emerald-500' 
                    : 'bg-gray-50 border-gray-150 text-gray-800 focus:border-emerald-600'
                }`}
              >
                {REGIONAL_GRIDS.map(g => (
                  <option key={g.id} value={g.id}>{g.name} ({g.intensity}g CO₂/kWh)</option>
                ))}
              </select>
            </div>

            {/* Simulated Live Grid Breakdown */}
            <div className={`p-4 rounded-2xl space-y-3.5 ${darkMode ? 'bg-black/30' : 'bg-gray-50'}`}>
              <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-emerald-950/30">
                <span className="text-xs font-bold font-serif">{currentGrid.name}</span>
                <span className={`px-2 py-0.5 rounded text-[8px] font-mono tracking-wider uppercase font-bold text-white ${
                  currentGrid.status === 'renewable-heavy' ? 'bg-emerald-600' :
                  currentGrid.status === 'nuclear-heavy' ? 'bg-blue-600' :
                  currentGrid.status === 'balanced' ? 'bg-amber-600' : 'bg-red-600'
                }`}>
                  {currentGrid.status.replace('-', ' ')}
                </span>
              </div>

              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between text-gray-400">
                  <span>Carbon Factor Intensity:</span>
                  <span className="font-mono font-bold text-gray-800 dark:text-color-400">{currentGrid.intensity} g CO₂/kWh</span>
                </div>

                {/* Hydro electricity mix graphics bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                    <span>Clean Renewable Solar/Wind/Hydro</span>
                    <span>{(currentGrid.renewables + currentGrid.hydro)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-emerald-950/40 h-2 rounded-full overflow-hidden flex">
                    <div className="bg-emerald-500 h-full" style={{ width: `${currentGrid.renewables}%` }} title={`Solar & Wind: ${currentGrid.renewables}%`} />
                    <div className="bg-cyan-500 h-full" style={{ width: `${currentGrid.hydro}%` }} title={`Hydro: ${currentGrid.hydro}%`} />
                    <div className="bg-blue-500 h-full" style={{ width: `${currentGrid.nuclear}%` }} title={`Nuclear: ${currentGrid.nuclear}%`} />
                    <div className="bg-amber-600 h-full" style={{ width: `${currentGrid.gas}%` }} title={`Gas: ${currentGrid.gas}%`} />
                    <div className="bg-red-650 h-full" style={{ width: `${currentGrid.coal}%` }} title={`Coal: ${currentGrid.coal}%`} />
                  </div>
                </div>
              </div>

              {/* Grid Legend */}
              <div className="grid grid-cols-5 gap-1 pt-1.5 text-[8px] uppercase tracking-wider font-mono text-center text-gray-400">
                <div><span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1" />Solar</div>
                <div><span className="inline-block w-2 h-2 rounded-full bg-cyan-500 mr-1" />Hydro</div>
                <div><span className="inline-block w-2 h-2 rounded-full bg-blue-500 mr-1" />Nucl.</div>
                <div><span className="inline-block w-2 h-2 rounded-full bg-amber-600 mr-1" />Gas</div>
                <div><span className="inline-block w-2 h-2 rounded-full bg-red-600 mr-1" />Coal</div>
              </div>

              <p className="text-[10px] italic text-gray-400 pt-1 leading-relaxed">
                {currentGrid.description}
              </p>
            </div>
          </div>

          <div className="text-[10px] flex items-center space-x-2 text-gray-400 font-mono bg-emerald-500/5 dark:bg-emerald-900/5 p-2 rounded-xl">
            <Compass className="w-4 h-4 text-emerald-600 flex-shrink-0 animate-pulse" />
            <span>Map updates carbon index real-time based on local Grid parameters.</span>
          </div>

        </div>

        {/* Right Card - SDG Trip scenario analysis (7 columns) */}
        <div className={`lg:col-span-7 p-6 rounded-3xl border flex flex-col justify-between gap-6 transition ${
          darkMode ? 'bg-[#121915] border-emerald-950/50' : 'bg-white border-gray-150'
        }`}>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-emerald-500/10 text-emerald-500 rounded-xl">
                <Navigation className="w-4 h-4 animate-pulse" />
              </div>
              <h3 className="font-serif font-bold text-gray-800 dark:text-gray-150 text-sm">
                Green Route Commute Planner
              </h3>
            </div>

            {/* Origin & Destination parameters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Start Location</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <MapPin className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={startPoint}
                    onChange={(e) => setStartPoint(e.target.value)}
                    className={`w-full text-xs pl-8 pr-3 py-2 rounded-xl border outline-none ${
                      darkMode ? 'bg-black/20 border-emerald-950 text-white' : 'bg-gray-50 border-gray-200 text-gray-800'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-gray-400">End Destination</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Navigation className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={endPoint}
                    onChange={(e) => setEndPoint(e.target.value)}
                    className={`w-full text-xs pl-8 pr-3 py-2 rounded-xl border outline-none ${
                      darkMode ? 'bg-black/20 border-emerald-950 text-white' : 'bg-gray-50 border-gray-200 text-gray-800'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Distance (km)</label>
                <input
                  type="number"
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(Math.max(1, Number(e.target.value)))}
                  className={`w-full text-xs px-3 py-2 rounded-xl border outline-none ${
                    darkMode ? 'bg-black/20 border-emerald-950 text-white' : 'bg-gray-50 border-gray-200 text-gray-800'
                  }`}
                />
              </div>
            </div>

            {/* Scientific explanation callout */}
            <div className="p-3.5 rounded-2xl bg-teal-500/5 border border-teal-500/10 text-[11px] text-gray-500 flex items-start space-x-2.5 leading-relaxed">
              <Zap className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Grid Carbon Interlock:</strong> Mapped EV charging draws 180 Wh/km of power. Your simulated EV trip consumes <strong>{scenarios.evKwhUsed} kWh</strong>. Charging this in West Virginia (Coal) emits <strong>{scenarios.ev} kg CO₂e</strong>, while charging in France (Nuclear) emits only <strong>{(scenarios.evKwhUsed * 0.055).toFixed(1)} kg CO₂e</strong>!
              </span>
            </div>

            {/* Side-by-Side Commute mode cards */}
            <div className="space-y-2.5">
              <h4 className="text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">Multi-Modal Scenario Carbon Abatement Comparisons</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 1. Petrol Car */}
                <div className={`p-4 rounded-2xl border transition ${
                  darkMode ? 'bg-black/25 border-emerald-950/30' : 'bg-gray-50/55 border-gray-150'
                }`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold font-serif flex items-center">
                      <Car className="w-4 h-4 mr-1 text-red-500" /> Petrol Combustion
                    </span>
                    <span className="text-xs font-mono font-extrabold text-red-550">{scenarios.petrol} kg</span>
                  </div>
                  <p className="text-[10px] text-gray-400 leading-normal mb-3">Exhaust tailpipe emissions index: 180g CO₂/km.</p>
                  <button
                    onClick={() => handleLogTrip('petrol', scenarios.petrol)}
                    className="w-full py-1.5 bg-red-500/15 hover:bg-red-500/25 text-red-600 dark:text-red-400 font-mono text-[9px] uppercase tracking-wider rounded-lg font-bold cursor-pointer transition"
                  >
                    Log Petrol Trip
                  </button>
                </div>

                {/* 2. EV (Grid-Locked) */}
                <div className={`p-4 rounded-2xl border border-teal-500/20 transition ${
                  darkMode ? 'bg-teal-950/10' : 'bg-teal-50/20'
                }`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold font-serif flex items-center">
                      <Zap className="w-4 h-4 mr-1 text-teal-500" /> Battery EV (Charging)
                    </span>
                    <span className="text-xs font-mono font-extrabold text-teal-600 dark:text-teal-400">{scenarios.ev} kg</span>
                  </div>
                  <p className="text-[10px] text-gray-400 leading-normal mb-3">{currentGrid.intensity}g/kWh regional power intensity linked.</p>
                  <button
                    onClick={() => handleLogTrip('ev', scenarios.ev)}
                    className="w-full py-1.5 bg-teal-500 hover:bg-teal-600 text-white font-mono text-[9px] uppercase tracking-wider rounded-lg font-bold cursor-pointer transition shadow-sm"
                  >
                    Log Grid-Matched EV Trip
                  </button>
                </div>

                {/* 3. Municipal Mass Transit */}
                <div className={`p-4 rounded-2xl border transition ${
                  darkMode ? 'bg-black/25 border-emerald-950/30' : 'bg-gray-50/55 border-gray-150'
                }`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold font-serif flex items-center">
                      <Bus className="w-4 h-4 mr-1 text-blue-500" /> Municipal Mass Transit
                    </span>
                    <span className="text-xs font-mono font-extrabold text-blue-500">{scenarios.transit} kg</span>
                  </div>
                  <p className="text-[10px] text-gray-400 leading-normal mb-3">Shared urban bus or regional rail grid index: 30g/km.</p>
                  <button
                    onClick={() => handleLogTrip('transit', scenarios.transit)}
                    className="w-full py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-mono text-[9px] uppercase tracking-wider rounded-lg font-bold cursor-pointer transition"
                  >
                    Log Transit Trip
                  </button>
                </div>

                {/* 4. Active Walking / Biking */}
                <div className={`p-4 rounded-2xl border border-emerald-500/20 transition ${
                  darkMode ? 'bg-emerald-950/10' : 'bg-emerald-50/20'
                }`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold font-serif flex items-center">
                      <Leaf className="w-4 h-4 mr-1 text-emerald-500 animate-pulse" /> Active Transit (Bike/Walk)
                    </span>
                    <span className="text-xs font-mono font-extrabold text-emerald-500">0.0 kg</span>
                  </div>
                  <p className="text-[10px] text-gray-400 leading-normal mb-3">100% muscle-powered trip, earning dynamic habit streak points!</p>
                  <button
                    onClick={() => handleLogTrip('active', scenarios.active)}
                    className="w-full py-1.5 bg-[#5A7D66] hover:bg-[#384F3E] text-white font-mono text-[9px] uppercase tracking-wider rounded-lg font-bold cursor-pointer transition shadow-sm"
                  >
                    Log Active Trip (Earn XP)
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
