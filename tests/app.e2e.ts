import { test, expect } from '@playwright/test';

test.describe('CarbonWise AI E2E Comprehensive Browser Tests', () => {

  test.beforeEach(async ({ page }) => {
    // Navigate to the local server root before each test case
    await page.goto('/');
  });

  test('should verify landing screen metadata, stats dashboard, and toggle light/dark modes', async ({ page }) => {
    // 1. Verify correct document title
    await expect(page).toHaveTitle(/CarbonWise AI - Carbon Ecosystem Workspace/i);

    // 2. Locate compliance header
    const isoHeader = page.locator('text=PARIS AGREEMENT STEWARDSHIP');
    await expect(isoHeader).toBeVisible();

    // 3. Confirm presence of statistics banner
    const statItem = page.locator('text=Paris Accord Baseline');
    await expect(statItem).toBeVisible();

    // 4. Click dark/light mode toggle
    const themeToggle = page.locator('button[title*="Aesthetic"]');
    await expect(themeToggle).toBeVisible();
    await themeToggle.click();
  });

  test('should guide users securely from Landing Portal into active Executive Workspace', async ({ page }) => {
    // 1. Find and click the launch CTA
    const launchCTA = page.locator('id=landing-hero-cta');
    await expect(launchCTA).toBeVisible();
    await launchCTA.click();

    // 2. Verify we have successfully routed to the live Carbon Dashboard metrics
    const dashboardView = page.locator('id=carbon-dashboard');
    await expect(dashboardView).toBeInViewport();

    // 3. Inspect main KPI widgets
    await expect(page.locator('id=kpi-total-logged')).toBeVisible();
    await expect(page.locator('id=kpi-carbon-budget')).toBeVisible();
    await expect(page.locator('id=kpi-streak')).toBeVisible();
    await expect(page.locator('id=kpi-projection')).toBeVisible();
  });

  test('should navigate to Carbon Calculator workspace and perform IPCC equations checks', async ({ page }) => {
    // 1. Enter main application workspace
    await page.locator('id=landing-hero-cta').click();

    // 2. Tap calculator header tab
    const calcTabBtn = page.locator('nav >> text=Calculator');
    await expect(calcTabBtn).toBeVisible();
    await calcTabBtn.click();

    // 3. Check for specific viewport contents
    const calculatorPanel = page.locator('id=carbon-calculator-view');
    await expect(calculatorPanel).toBeVisible();

    // 4. Test interactive Quick Preset
    const quickVeganBtn = page.locator('text=Daily Vegan Run');
    await expect(quickVeganBtn).toBeVisible();
    await quickVeganBtn.click();

    // 5. Look for success feedback notification toast
    const successToast = page.locator('text=Emissions Captured');
    await expect(successToast).toBeVisible();

    // 6. Test manual entries mathematical changes
    const distanceInput = page.locator('id=distance-input');
    await expect(distanceInput).toBeVisible();
    await distanceInput.fill('100');

    // Confirm scientific equation formula adjusts values dynamically
    const equationText = page.locator('text=Scientific Equation:');
    await expect(equationText).toContainText('Emissions = 100 km × 0.18 kg CO₂e/km');
  });

  test('should allow navigating and interacting with AI coach, twin model, biweekly reports and challenges', async ({ page }) => {
    // 1. Enter workspace
    await page.locator('id=landing-hero-cta').click();

    // 2. Navigate to AI Coach and prompt inputs
    await page.locator('nav >> text=AI Coach').click();
    await expect(page.locator('text=Stewardship AI Coach')).toBeVisible();
    await expect(page.locator('placeholder=Ask Gemini to review your')).toBeVisible();

    // 3. Navigate to Digital Double Carbon Twin
    await page.locator('nav >> text=Carbon Twin').click();
    await expect(page.locator('text=Digital Shadow Engine')).toBeVisible();
    await expect(page.locator('text=Weekly Commute Frequency')).toBeVisible();

    // 4. Navigate to compliance Grading Reports
    await page.locator('nav >> text=Reports').click();
    await expect(page.locator('text=Carbon Grading Executive Report')).toBeVisible();
    await expect(page.locator('text=Score Summary Indicators')).toBeVisible();

    // 5. Navigate to active habits quests
    await page.locator('nav >> text=Habits').click();
    await expect(page.locator('text=Climate Level Alignment')).toBeVisible();
  });

});
