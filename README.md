# CarbonWise AI 🌿
An executive, top-tier carbon footprint tracker, smart analyzer, and reduction advisor powered by Gemini AI and interactive visual charts.

---

## 🌟 Executive Product Vision
**CarbonWise AI** democratizes carbon accounting for individuals and households. By combining precise computational ledgers with the cutting-edge reasoning of **Gemini AI**, it translates passive consumption metrics into personalized, actionable, high-impact emission reduction blueprints. CarbonWise AI aims to turn anxiety about climate change into direct household agency.

---

## 📊 Strategic Product Discovery

### 1. Problem Analysis
Individual choices dictate over **72% of global greenhouse emissions** (food distribution, energy utilities, private transport, consumerism). However, consumers suffer from:
- **Calculation fatigue**: Converting raw activities (kWh, miles, steak servings) into CO2 equivalents involves complicated coefficient formulas.
- **Action paralysis**: Generic recommendations (e.g., "drive less") lack personal relevance or consideration of localized constraints.
- **Visual disconnection**: Inability to see immediate personal progress toward Net-Zero.

### 2. SDG Mapping (Sustainable Development Goals)
CarbonWise AI is formulated to map directly to key **United Nations SDGs**:
- 🌱 **Goal 13: Climate Action**: Direct individual mobilization and awareness to reduce household footprints.
- ⚡ **Goal 7: Affordable and Clean Energy**: Highlighting solar-assisted utility baselines and appliance efficiency.
- 🔄 **Goal 12: Responsible Consumption and Production**: Real-time spending multiplier analysis for apparel and electronics.

### 3. User Personas & Journey
- **The Metro Commuter (Alex, 28, US)**: Wants to cut transportation emissions but struggles to identify optimal transit days.
- **The Household Stewardship Advocate (Sarah, 45, EU)**: Wants to monitor multi-member utility bills and optimize meal-prep carbon footprints.

**User Journey**:
1. **Configure Baselines**: Inputs dietary, transport, and solar configurations in settings.
2. **Telemetry Log**: Records routine daily commutes or energy spikes.
3. **Smart Coaching**: Triggers secure Gemini summaries identifying localized bottlenecks.
4. **Pledge Habits**: Accepts dynamically calibrated challenges to level up habit milestones.
5. **Mitigate Sinks**: Sponsors verified offset initiatives to drive the carbon balance down to Net-Zero.

---

## 🏆 Feature Roadmap

| Feature Tier | Functionality | Human Impact |
| :--- | :--- | :--- |
| **Core Tracker Ledger** | Mathematical calculators mapping transport (distance), home energy (kWh), food (diet days), and spends ($) against certified emissions factors (EPA/DEFRA). | Absolute accuracy on telemetry logs. |
| **AI Personal Coach** | Lazy-loaded Gemini AI console compiling consumption totals to provide custom action tips. | Decimates generic action paralysis. |
| **Reduce Habits & Streak** | Micro-habit acceptances, positive behavioral gamification loops, and dynamically unlocked milestone badges. | Encourages daily tracking. |
| **Offset Sinks Simulator**| Balance neutralizations by allocating trial credits to Climeworks DAC, ocean Kelp canopies, or agroforestry. | Inspires real atmospheric investments. |
| **DevOps Admin Configs**| Unified settings for solar energy toggles, regional averages, and full security policy instructions. | Demonstrates corporate-grade compliance. |

---

## 🛡️ Architectural Integrity & Cybersecurity

To comply with the **OWASP Top 10** and the strict requirements of top-tier cloud architecture:
- **Zero Client Keys**: The Gemini API key (`GEMINI_API_KEY`) and database keys are strictly isolated server-side inside our Node/Express environment and accessed via proxy routes (e.g. `/api/ai/coach`), protecting secret keys from exposure.
- **Zod Schema Sanitizers**: All incoming parameters are validated using strict **Zod payload checks** to block script injections, overflow weights, or template manipulation strategies.
- **Aesthetic Pairings & Accessibility**: Clean **Inter** and **Space Grotesk** typography paired with fluid grid structures, matching WCAG 2.1 compliance (contrast standards, full ARIA semantic accessibility labels, keyboard navigability).

---

## ⚙️ Technical Architecture & Environment Configuration

### Unified Tech Stack
- **Frontend SPA**: React 19, Tailwind CSS (V4 engine), Lucide-React Icons, Recharts (for fluid trends and projections).
- **Backend API Router**: Node.js, Express, `dotenv` server, Google GenAI modern SDK.
- **Database Bridge**: LocalStorage caching in browser (local-offline-first capability) with full precompiled SQL tables ready to deploy with **Supabase Row-Level Security (RLS)**.

### Local Installation & Boostrap
1. Extract or clone this workspace.
2. Formulate your private `.env` file from `.env.example`:
```env
GEMINI_API_KEY="your-gemini-private-key"
APP_URL="http://localhost:3000"
```
3. Boot the full-stack development instance:
```bash
npm install
npm run dev
```

### Running Automated Test Suites
Our tests verify mathematical precision, dataset calculations, and Zod sanitation parameters under rigorous conditions:
```bash
# Execute unit validation checks
npm run test:unit
```

---

## 🚀 Deployed Vercel Considerations
For full deployment on **Vercel** with **Supabase**:
1. Mount your environment variables in Vercel.
2. Run database setup table creations on your Supabase SQL console.
3. Activate Row-Level Security with the pre-compiled SQL configurations supplied under **DevOps & Configs** in CarbonWise AI Settings panel.
