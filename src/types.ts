/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CategoryType = 'transport' | 'energy' | 'food' | 'shopping' | 'waste';

export interface CarbonLog {
  id: string;
  date: string;
  category: CategoryType;
  value: number; // raw value (km, kWh, days, dollars, kg of waste)
  co2e: number;  // calculated output in kg CO2e
  details: string; // e.g., "Commute by petrol car", "Electricity bill"
}

export interface UserPreferences {
  name: string;
  country: string;
  monthlyTarget: number; // Targeted monthly carbon budget in kg CO2e (default e.g. 500)
  dietType: 'vegan' | 'vegetarian' | 'low-meat' | 'heavy-meat';
  vehicleType: 'petrol' | 'diesel' | 'hybrid' | 'ev' | 'none';
  hasSolar: boolean;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: CategoryType;
  co2Saving: number; // Monthly saving in kg CO2
  difficulty: 'Easy' | 'Medium' | 'Hard';
  durationWeeks: number;
  status: 'available' | 'active' | 'completed';
  streakDays: number;
  lastCheckedDate?: string;
}

export interface SustainabilityReport {
  timestamp: string;
  generalVerdict: string;
  breakdownAnalysis: {
    transport: string;
    energy: string;
    food: string;
    shopping: string;
  };
  personalizedPath: string[]; // List of custom AI-generated steps
  calculatedProjections: {
    businessAsUsual: number; // Projected annual tons CO2 if unchanged
    optimizedPath: number;   // Projected annual tons CO2 if actions taken
  };
}

// Emission factors in kg CO2e per unit
export const EMISSION_FACTORS = {
  // Transport factor per km
  transport: {
    petrol: 0.18,
    diesel: 0.17,
    hybrid: 0.10,
    ev: 0.04,
    public: 0.03, // average bus/train
    flightShort: 0.15,
    flightLong: 0.11,
  },
  // Home energy factor per kWh
  energy: {
    electricityGrid: 0.38,
    electricitySolar: 0.02,
    naturalGas: 0.20,
    heatingOil: 0.27,
  },
  // Food factor per day
  food: {
    vegan: 1.5,
    vegetarian: 1.7,
    'low-meat': 2.3,
    'heavy-meat': 3.3,
  },
  // Consumption factor per USD spent
  shopping: {
    clothing: 0.45,
    electronics: 0.85,
    services: 0.08,
    furnishings: 0.55,
  },
  // Solid waste factor per kg of waste
  waste: {
    landfill: 0.45, // Municipal organic/mixed landfilled waste (decay methane output)
    recycle: 0.08,  // Minimal footprint for sorted plastics/metals/glass processing
    compost: 0.03,  // Aerobic organic composting footprint
  }
};

export interface EarnedBadge {
  id: string;
  unlockedAt: string;
}

export interface GamificationState {
  xp: number;
  level: number;
  sustainabilityScore: number;
  streak: number;
  badges: EarnedBadge[];
  completedChallengeIds: string[];
  lastUpdated: string;
}

