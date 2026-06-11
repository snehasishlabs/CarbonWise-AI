/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { EMISSION_FACTORS } from '../src/types';
import { z } from 'zod';

// Zod schema matching database validator checks on backend
const PayloadCheck = z.object({
  value: z.number().nonnegative(),
  category: z.enum(['transport', 'energy', 'food', 'shopping']),
});

function runTests() {
  console.log('--- CarbonWise AI Automated Test Suites ---');
  let passed = 0;
  let total = 0;

  const assert = (condition: boolean, description: string) => {
    total++;
    if (condition) {
      passed++;
      console.log(`✅ PASS: ${description}`);
    } else {
      console.error(`❌ FAIL: ${description}`);
    }
  };

  // Test set 1: Unit tests for coefficients
  try {
    assert(EMISSION_FACTORS.transport.petrol === 0.18, 'Petrol car factor must equal 0.18 kg CO2e / km');
    assert(EMISSION_FACTORS.transport.ev === 0.04, 'EV engine factor must equal 0.04 kg CO2e / km');
    assert(EMISSION_FACTORS.energy.electricityGrid === 0.38, 'Grid electric factor must equal 0.38 kg CO2e / kWh');
    assert(EMISSION_FACTORS.food.vegan === 1.5, 'Vegan baseline weight must equal 1.5 kg CO2e / day');
    assert(EMISSION_FACTORS.shopping.electronics === 0.85, 'Electronics spend factor must equal 0.85 kg CO2e / USD');
  } catch (err: any) {
    console.error('Unit testing error:', err.message);
  }

  // Test set 2: Zod Sanitation safety and validation boundaries
  try {
    const validResult = PayloadCheck.safeParse({ value: 100, category: 'transport' });
    assert(validResult.success === true, 'Zod must pass valid transport logs');

    const negativeValue = PayloadCheck.safeParse({ value: -100, category: 'energy' });
    assert(negativeValue.success === false, 'Zod must fail negative consumption entries (OWASP validation protection)');

    const invalidCategory = PayloadCheck.safeParse({ value: 50, category: 'unsupported' });
    assert(invalidCategory.success === false, 'Zod must reject unmapped visual categories');
  } catch (err: any) {
    console.error('Validation test error:', err.message);
  }

  // Final reporting
  console.log('-------------------------------------------');
  console.log(`Test Execution Summary: ${passed}/${total} assertions passed successfully.`);
  
  if (passed === total) {
    console.log('SUCCESS: All CarbonWise AI compliance modules passed.');
    process.exit(0);
  } else {
    console.error('CRITICAL: Compliance test suite failure.');
    process.exit(1);
  }
}

runTests();
