# 🧪 CarbonWise AI Quality Assurance & Testing Suite Guide

This guide details the comprehensive testing suite integrated into **CarbonWise AI** to guarantee Paris Agreement-compliant calculations, secure Zod payload validation, and smooth pixel-perfect multi-screen user flows.

---

## 🛠️ Testing Stack
1. **Unit Testing**: Powered by **Vitest** for fast, isolated, mathematical equations checks.
2. **Integration Testing**: Powered by **Vitest** + **React Testing Library** + **JSDOM** to verify layout changes, telemetry rendering, and interactive state cycles.
3. **End-to-End (E2E) Testing**: Powered by **Playwright** for full browser automation across all workspaces (Launch Gate, Dashboard, Calculator, AI Coach, Carbon Twin, Reports, and Habits Hub).

---

## 📂 File Architecture
```bash
├── package.json               # Configured npm task scripts
├── playwright.config.ts        # Browser targets, ports, and retry rules
├── vitest.config.ts           # JSDOM virtual browser integration and path mappings
└── tests/
    ├── setup.ts               # Global testing environment mocks (ResizeObserver, localStorage)
    ├── unit.test.ts           # Math calculations and validation schema checks
    ├── integration.test.tsx   # React component click triggers and state-bound renderers
    └── app.e2e.ts             # Playwright web flows scenario automation
```

---

## 🚀 Execution Instructions

### 1. Run Unit Tests (Mathematical Formulations)
Verifies IPCC & EPA emission factors, waste decay coefficients, and input characters constraints.
```bash
npm run test:unit
```

### 2. Run Integration Tests (Component Interactivity)
Fires viewport buttons, state logs mutations, and user preference sync callbacks.
```bash
npm run test:integration
```

### 3. Run All Vitest Tests
```bash
npm run test
```

### 4. Run Coverage Reports (Target: 95%+)
Generates an interactive HTML grid displaying exact code coverage percentages.
```bash
npm run test:coverage
```

### 5. Run End-to-End Tests (Browser Automation)
#### A. Install Browser Engines (First time only)
```bash
npx playwright install chromium
```
#### B. Execute E2E Tests
Make sure the server is booted at port 3000, then run:
```bash
npm run test:e2e
```

---

## 📊 Modules & Test Cases Matrix

| Category | Module / Target | Test Type | Coverage Check |
|---|---|---|---|
| **Authentication** | `LandingPage` | Integration, E2E | CTA buttons, home page sliders, layout theme overlays |
| **Carbon Calculator** | `LogEntryForm` | Unit, Integration, E2E | Multi-category maths, validation limits, quick presets, sync warnings |
| **Metrics Trajectory** | `Dashboard` | Integration, E2E| KPI cards, running sums timeline, Recharts responsive dimensions |
| **AI Assistant** | `AICoachPanel` | Integration, E2E| Rich chat bubbles, placeholder inputs support, prompt syncs |
| **Futuristic Simulation**| `CarbonTwin` | Integration, E2E| Slider thresholds, decadal models projections |
| **Compliance Auditing** | `WeeklyReports` | Integration, E2E| Relative carbon grade letters computations (A+, B, C) |
| **Gamification** | `ChallengesTrophy` | Integration, E2E| XP tiers counters, trophy lockers, and accepting quest metrics |
