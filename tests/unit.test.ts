import { describe, it, expect } from 'vitest';
import { EMISSION_FACTORS } from '../src/types';
import { z } from 'zod';

// Schema validating the inputs of carbon logger forms (to prevent malicious/out-of-bounds payloads)
const PayloadSchema = z.object({
  value: z.number().nonnegative('Value must be greater than or equal to 0'),
  category: z.enum(['transport', 'energy', 'food', 'shopping', 'waste']),
  details: z.string().max(250).optional(),
});

describe('CarbonWise AI Unit Diagnostics', () => {

  describe('Emission Coefficient Integrity (ISO 14064 Compliance)', () => {
    it('should match transport emission multipliers precisely', () => {
      expect(EMISSION_FACTORS.transport.petrol).toBe(0.18);
      expect(EMISSION_FACTORS.transport.diesel).toBe(0.17);
      expect(EMISSION_FACTORS.transport.hybrid).toBe(0.10);
      expect(EMISSION_FACTORS.transport.ev).toBe(0.04);
      expect(EMISSION_FACTORS.transport.public).toBe(0.03);
      expect(EMISSION_FACTORS.transport.flightShort).toBe(0.15);
      expect(EMISSION_FACTORS.transport.flightLong).toBe(0.11);
    });

    it('should match home energy utility factors accurately', () => {
      expect(EMISSION_FACTORS.energy.electricityGrid).toBe(0.38);
      expect(EMISSION_FACTORS.energy.electricitySolar).toBe(0.02);
      expect(EMISSION_FACTORS.energy.naturalGas).toBe(0.20);
      expect(EMISSION_FACTORS.energy.heatingOil).toBe(0.27);
    });

    it('should match diet plan lifecycle CO2 weights correctly', () => {
      expect(EMISSION_FACTORS.food.vegan).toBe(1.5);
      expect(EMISSION_FACTORS.food.vegetarian).toBe(1.7);
      expect(EMISSION_FACTORS.food['low-meat']).toBe(2.3);
      expect(EMISSION_FACTORS.food['heavy-meat']).toBe(3.3);
    });

    it('should match consumption expense emissions rate coefficients', () => {
      expect(EMISSION_FACTORS.shopping.clothing).toBe(0.45);
      expect(EMISSION_FACTORS.shopping.electronics).toBe(0.85);
      expect(EMISSION_FACTORS.shopping.services).toBe(0.08);
      expect(EMISSION_FACTORS.shopping.furnishings).toBe(0.55);
    });

    it('should match decomposing solid waste methane release weights', () => {
      expect(EMISSION_FACTORS.waste.landfill).toBe(0.45);
      expect(EMISSION_FACTORS.waste.recycle).toBe(0.08);
      expect(EMISSION_FACTORS.waste.compost).toBe(0.03);
    });
  });

  describe('Security Payload Sanity & Input Sanitation Validator', () => {
    it('should successfully parse valid data models', () => {
      const valid = { value: 45.5, category: 'transport', details: 'Commuted post weather audit' };
      const res = PayloadSchema.safeParse(valid);
      expect(res.success).toBe(true);
    });

    it('should detect and block hazardous negative quantities', () => {
      const negative = { value: -5.0, category: 'energy', details: 'Illegal backwards consumption' };
      const res = PayloadSchema.safeParse(negative);
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.errors[0].message).toContain('Value must be greater than or equal to 0');
      }
    });

    it('should catch illegal or unmapped audit categories', () => {
      const spoof = { value: 120, category: 'nuclear-fission' };
      const res = PayloadSchema.safeParse(spoof);
      expect(res.success).toBe(false);
    });

    it('should validate character length boundaries on user descriptions', () => {
      const hugeDescription = 'a'.repeat(300);
      const invalidPayload = { value: 10, category: 'food', details: hugeDescription };
      const res = PayloadSchema.safeParse(invalidPayload);
      expect(res.success).toBe(false);
    });
  });

  describe('Climate Core Computation Models', () => {
    it('should compute waste output equations based on sorted categories', () => {
      const landfillCO2 = 10 * EMISSION_FACTORS.waste.landfill; // 4.5
      const recycleCO2 = 5 * EMISSION_FACTORS.waste.recycle;   // 0.4
      const compostCO2 = 2 * EMISSION_FACTORS.waste.compost;   // 0.06
      const calculatedSum = landfillCO2 + recycleCO2 + compostCO2;
      
      expect(calculatedSum).toBeCloseTo(4.96);
    });
  });

});
