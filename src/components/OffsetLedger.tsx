import React, { useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, Cell, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { CarbonLog } from '../types';
import { DollarSign, ShieldCheck, Heart, Trash, Globe, ArrowRight, CornerDownRight, TreePine, Sparkles, Check } from 'lucide-react';

interface OffsetEntry {
  id: string;
  project: string;
  amountKg: number;
  costUSD: number;
  date: string;
}

interface OffsetLedgerProps {
  logs: CarbonLog[];
  offsets: OffsetEntry[];
  onAddOffset: (offset: OffsetEntry) => void;
  onClearOffsets: () => void;
  onDeleteOffset: (id: string) => void;
}

const PROJECTS = [
  {
    id: "p1",
    name: "Climeworks Direct Air Capture (DAC)",
    type: "Geological Extraction",
    location: "Skarðsmýrarfljót, Iceland",
    costPerTon: 600, // USD
    desc: "Extracts CO2 straight from ambient currents, mineralizing it deep underground inside basalt rock formations via Carbfix technology. Permanent & verifiable storage.",
    rating: "Gold",
    color: "#0284c7"
  },
  {
    id: "p2",
    name: "Pacific Kelp Reforestation",
    type: "Marine Blue Carbon",
    location: "Oregon Coast, United States",
    costPerTon: 45, // USD
    desc: "Funds offshore giant kelp cultivation canopies that sequester organic carbon at standard depths and safely drop biomass deposits into deep bathypelagic layers upon senescence.",
    rating: "Platinum",
    color: "#0d9488"
  },
  {
    id: "p3",
    name: "Biochar Soil Regeneration",
    type: "Organic Pyrolysis",
    location: "Helsinki, Finland",
    costPerTon: 180, // USD
    desc: "Transforms agricultural leftovers into pure carbon charcoal (biochar), mixing it with farm horizons. Locks carbon inside soil profiles for millennia.",
    rating: "Gold",
    color: "#854d0e"
  },
  {
    id: "p4",
    name: "Andean Agroforestry Stewardship",
    type: "Forest Restoration",
    location: "Andes Cordillera, Peru",
    costPerTon: 15, // USD
    desc: "Direct community tree planting and polyculture farming along native river pathways, raising localized canopy shade indexes while cooling ground surfaces.",
    rating: "Silver",
    color: "#16a34a"
  }
];

export default function OffsetLedger({ logs, offsets, onAddOffset, onClearOffsets, onDeleteOffset }: OffsetLedgerProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>("p1");
  const [offsetValue, setOffsetValue] = useState<number>(0);

  const selectedProject = PROJECTS.find(p => p.id === selectedProjectId) || PROJECTS[0];

  const totalEmissions = logs.reduce((sum, log) => sum + log.co2e, 0);
  const totalOffsetAmount = offsets.reduce((sum, off) => sum + off.amountKg, 0);
  const totalSpent = offsets.reduce((sum, off) => sum + off.costUSD, 0);
  
  const netEmissions = Math.max(totalEmissions - totalOffsetAmount, 0);

  const handlePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (offsetValue <= 0) return;

    // cost = tons * pricePerTon => (kg/1000) * price
    const tons = offsetValue / 1000;
    const cost = Math.round(tons * selectedProject.costPerTon * 100) / 100;

    onAddOffset({
      id: Math.random().toString(36).substring(7),
      project: selectedProject.name,
      amountKg: offsetValue,
      costUSD: cost,
      date: new Date().toISOString(),
    });

    setOffsetValue(0);
  };

  const handleOffsetFraction = (pct: number) => {
    // Determine the user's remaining offset burden to hit zero net emissions
    const remainder = Math.max(totalEmissions - totalOffsetAmount, 0);
    const calculated = Math.round(remainder * pct);
    setOffsetValue(calculated);
  };

  // Recharts payload comparison
  const statsData = [
    { name: 'Gross Unmitigated', emissions: Math.round(totalEmissions), color: '#ef4444' },
    { name: 'Offset Sequestered', emissions: Math.round(totalOffsetAmount), color: '#10b981' },
    { name: 'Active Net Balance', emissions: Math.round(netEmissions), color: '#3b82f6' }
  ];

  return (
    <div className="space-y-6" id="carbon-offset-panel">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Purchasing block */}
        <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm lg:col-span-2 space-y-4">
          <div>
            <span className="bg-blue-100 text-blue-800 text-[10px] font-mono font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full">
              Purity Ledger
            </span>
            <h3 className="font-sans font-semibold text-gray-900 text-base mt-2">Fund Verified Carbon Offsets</h3>
            <p className="text-xs text-gray-400">Balance your residual footprint measurements by purchasing validated emission allowances</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Choose Project */}
            <div>
              <label htmlFor="project-choice" className="block text-xs font-mono font-bold text-gray-500 uppercase tracking-widest mb-1.5">Selected Initiative</label>
              <select
                id="project-choice"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full text-xs font-semibold border border-gray-200 bg-white rounded-lg p-2.5 focus:outline-none"
              >
                {PROJECTS.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} (${p.costPerTon}/Ton)
                  </option>
                ))}
              </select>

              <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-100 text-xs text-gray-600 space-y-2">
                <div className="flex justify-between font-mono text-[10px] font-bold text-gray-400">
                  <span>CLASS: {selectedProject.type.toUpperCase()}</span>
                  <span className="text-emerald-600 font-bold">RATING: {selectedProject.rating}</span>
                </div>
                <p className="leading-relaxed">{selectedProject.desc}</p>
                <p className="text-[10px] text-gray-400 italic">Origin Coordinate: {selectedProject.location}</p>
              </div>
            </div>

            {/* Calculate and purchase */}
            <form onSubmit={handlePurchase} className="flex flex-col justify-between p-4 border border-gray-100 bg-gray-50/25 rounded-lg space-y-3">
              <div>
                <label htmlFor="offset-kg-val" className="block text-xs font-mono font-bold text-gray-500 uppercase tracking-widest mb-1.5">Offset Weight Target (kg)</label>
                <input
                  id="offset-kg-val"
                  type="number"
                  min="1"
                  max="50000"
                  placeholder="Enter custom weight in kg"
                  value={offsetValue || ''}
                  onChange={(e) => setOffsetValue(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs border border-gray-200 bg-white rounded-lg p-2.5 focus:outline-none text-gray-800 font-bold"
                  required
                />

                <div className="mt-2.5 flex flex-wrap gap-1.5 justify-between">
                  <button type="button" onClick={() => handleOffsetFraction(0.25)} className="px-2 py-1 text-[10px] bg-white border border-gray-100 hover:border-gray-200 rounded text-gray-500 font-mono cursor-pointer font-bold">25% Net</button>
                  <button type="button" onClick={() => handleOffsetFraction(0.50)} className="px-2 py-1 text-[10px] bg-white border border-gray-100 hover:border-gray-200 rounded text-gray-500 font-mono cursor-pointer font-bold">50% Net</button>
                  <button type="button" onClick={() => handleOffsetFraction(1.00)} className="px-2 py-1 text-[10px] bg-white border border-gray-100 hover:border-gray-200 rounded text-gray-500 font-mono cursor-pointer font-bold">100% Net-Zero</button>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-3 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Calculated Project Cost:</span>
                  <span className="font-extrabold text-blue-600 font-mono">
                    ${Math.round((offsetValue / 1000) * selectedProject.costPerTon * 100) / 100} USD
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-extrabold transition tracking-tight flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <Globe className="w-4 h-4" />
                  <span>Execute Offset Pledge</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Balancing chart / Right Side */}
        <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-sans font-semibold text-gray-900 text-base">Net-Zero Progress</h3>
            <p className="text-xs text-gray-400">Balancing unmitigated emissions against purchased credits</p>
          </div>

          <div className="h-44 w-full my-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statsData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" style={{ fontSize: '9px', fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                <YAxis style={{ fontSize: '9px', fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value: any) => `${value} kg`} />
                <Bar dataKey="emissions" radius={[4, 4, 0, 0]}>
                  {statsData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="border-t border-gray-50 pt-3 text-xs space-y-1.5 text-gray-600">
            <div className="flex justify-between">
              <span>Gross Total:</span>
              <span className="font-bold text-gray-900">{totalEmissions.toFixed(0)} kg CO₂e</span>
            </div>
            <div className="flex justify-between">
              <span>Total Offset:</span>
              <span className="font-bold text-emerald-600">-{totalOffsetAmount.toFixed(0)} kg CO₂e</span>
            </div>
            <div className="flex justify-between border-t border-dashed border-gray-100 pt-1.5 font-bold">
              <span className="text-gray-900">Final Net Balance:</span>
              <span className={`font-extrabold font-mono ${netEmissions === 0 && totalEmissions > 0 ? 'text-emerald-700' : 'text-blue-600'}`}>
                {netEmissions.toFixed(0)} kg CO₂e {netEmissions === 0 && totalEmissions > 0 && '✿ Net Zero!'}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* History of purchased offset records */}
      <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h3 className="font-sans font-semibold text-gray-900 text-base">Carbon Credit Ledger</h3>
            <p className="text-xs text-gray-400">Auditable blockchain simulation of retirement certificates</p>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-gray-400">Total Funds Injected:</span>
            <span className="font-bold text-blue-600 font-mono">${totalSpent.toFixed(2)}</span>
          </div>
        </div>

        <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200">
          {offsets.length > 0 ? (
            [...offsets].reverse().map((offset) => (
              <div 
                key={offset.id}
                className="flex items-center justify-between p-3 border border-blue-50/50 bg-blue-50/5 rounded-lg text-xs"
              >
                <div className="flex items-center space-x-3">
                  <span className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <TreePine className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="flex items-center space-x-1">
                      <p className="font-bold text-gray-800">{offset.project}</p>
                      <span className="bg-emerald-100 text-emerald-800 font-mono py-0.2 px-1 text-[8px] rounded-full inline font-bold">RETIRED</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5">{new Date(offset.date).toLocaleDateString('en-US', { hour: '2-digit', minute: '2-digit', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-[10px] font-medium text-emerald-600">-{offset.amountKg} kg CO₂e</p>
                    <p className="text-[9px] text-gray-400 font-mono">${offset.costUSD} USD spent</p>
                  </div>
                  <button
                    onClick={() => onDeleteOffset(offset.id)}
                    className="p-1 px-2 border border-gray-100 hover:border-red-100 hover:bg-red-50 text-gray-300 hover:text-red-500 rounded cursor-pointer transition text-[10px] font-bold"
                    aria-label="Delete layout offset log"
                  >
                    Recall Allowance
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-6 text-center text-gray-400">
              <TreePine className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-500 font-sans">Allowance registry empty</p>
              <p className="text-xs text-gray-400 mt-0.5">Sponsor an atmospheric cleanup project above to receive offset allowances</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
