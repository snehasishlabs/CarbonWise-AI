import React, { useState, useEffect } from 'react';
import { UserPreferences } from '../types';
import { User, Settings } from 'lucide-react';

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
      </div>
    </div>
  );
}
