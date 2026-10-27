# AirSense AI — Adaptive Airflow & Energy Optimization System

> **atomQUEST 2026 Fan Track — Round 2 Prototype Submission**  
> *A 100% software-driven virtual simulation and intelligent energy optimization platform.*

---

## ⚠️ Simulation Notice & Transparency Disclosure

**SIMULATION MODE — NO PHYSICAL HARDWARE REQUIRED OR CONNECTED**  
This prototype demonstrates the complete end-to-end concept of an intelligent, adaptive ceiling fan system purely through software simulation. No ESP32, physical microcontrollers, real sensors (PIR/DHT22), or physical fan hardware are required. All readings, RPM values, power consumptions (Watts), and cumulative energy savings (Wh) are calculated mathematical estimates based on validated fluid dynamics and thermal comfort standards.

---

## 🌟 Key Capabilities & Highlights

1. **Interactive Virtual Room & 2.5D Animated Fan**
   - 60 FPS HTML5 Canvas animation with fan blade rotation dynamically coupled to real-time speed level (0 to 5) and RPM.
   - Dynamic airflow streamline particle engine visualizing downdraft direct cooling vs reverse updraft destratification.
   - Visible occupant avatars with dynamic thermal auras and perceived comfort status.
   - Live room actuators: adjust temperature (16°C–40°C), humidity (20%–95%), occupant count, fan speed overrides, and airflow direction.

2. **Explainable AI Adaptive Controller (ASHRAE 55)**
   - Computes NOAA / Steadman Heat Index and ISO 7730 / ASHRAE 55 elevated air velocity cooling effect.
   - Generates transparent, human-readable explanations dynamically derived from conditions (e.g., *"Room occupied (1 person) + elevated Heat Index (31.2°C, 65% RH) → Speed set to Level 4 to achieve ~2.2°C perceived cooling"*).
   - ±0.6°C temperature hysteresis deadband to prevent rapid motor switching and hunting.
   - Automatic occupancy vacancy timeout (auto-standby downshift to 0.8W).

3. **Fluid Dynamics Energy Engine (Fan Affinity Laws)**
   - Electrical power modeled via cubic affinity relationship: $P \propto \text{RPM}^3$.
   - Rigorous energy integration: $\text{Energy (Wh)} = \text{Power (W)} \times \frac{\Delta t}{3600}$.
   - Side-by-side comparison against a configurable fixed-speed Induction motor baseline.
   - Honest accounting: displays negative savings if baseline consumed less under specific test conditions.

4. **Experiment Laboratory (Scenarios A through H)**
   - Preconfigured benchmark scenarios: Hot room, Moderate temp, Vacant room, Rapid heat surge, Occupancy transitions, High humidity, Manual override, and Energy-saving operation.
   - Side-by-side execution with decision timelines, performance scorecards, and export to CSV/JSON.

5. **Judge-Ready Performance Report & PDF Export**
   - Executive report summarizing simulation runs, baseline comparisons, energy delta, and comfort compliance.
   - Styled print layout (`window.print()`) for direct browser PDF export.
   - Full CSV and JSON export options.

6. **Interactive Guided Demo Walkthrough**
   - 4-step interactive guided tour walking judges through warm room start, heat surge, occupant vacancy, and cool room equilibrium.

---

## 📐 Mathematical & Engineering Models

### 1. Human Perceived Thermal Comfort
Ceiling fans do not extract heat from the room like refrigeration air conditioners. Instead, they elevate air speed across human skin to increase convective and evaporative heat loss:
$$\Delta T_{\text{perceived}} \approx 1.35 \times v^{0.55}$$
Where $v$ is air velocity in m/s (ranging from 0.05 m/s at Speed 0 to ~2.35 m/s at Speed 5).

### 2. Fan Affinity Law (Power Progression)
Electrical power follows the fluid dynamics cubic affinity relationship plus parasitic standby draw ($P_{\text{standby}} \approx 0.8\text{W}$ for BLDC, $1.2\text{W}$ for induction):
$$P(W) = P_{\text{standby}} + P_{\text{rated}} \times \left(\frac{\text{RPM}}{\text{RPM}_{\max}}\right)^{2.7}$$

### 3. Energy Integration
$$\text{Cumulative Energy (Wh)} = \sum_{t} P(t) \times \frac{\Delta t_{\text{sec}}}{3600}$$

---

## 🗂️ Application Structure

```text
atomQUEST2026/
├── index.html                     # Entry HTML with custom SVG fan favicon & typography
├── package.json                   # Dependencies, Vitest, and build scripts
├── vite.config.ts                 # Relative-safe base path & Vitest setup
├── tailwind.config.js             # Dark navy engineering theme & glassmorphic styling
├── src/
│   ├── main.tsx                   # React 18 DOM root
│   ├── App.tsx                    # Top-level state coordinator & page router
│   ├── index.css                  # Tailwind styles & print stylesheet
│   ├── types/
│   │   └── simulation.ts          # Complete domain interfaces & type definitions
│   ├── simulation/
│   │   ├── roomModel.ts           # Thermal dynamics, air velocity & comfort equations
│   │   ├── fanController.ts       # Adaptive rule engine & rationale generator
│   │   ├── baselineController.ts  # Fixed-speed induction baseline controller
│   │   ├── energyModel.ts         # Fan Affinity Laws & time-step energy integration
│   │   ├── experimentRunner.ts    # Deterministic scenario benchmark runner (A through H)
│   │   └── eventLogger.ts         # Event recording, formatting & timestamps
│   ├── hooks/
│   │   └── useSimulation.ts       # Main simulation tick loop & user action dispatchers
│   ├── services/
│   │   ├── storageService.ts      # LocalStorage persistence & configuration defaults
│   │   └── exportService.ts       # CSV, JSON, and PDF report export utilities
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.tsx         # Tab navigation, sim loop controls & timer
│   │   │   ├── SimulationBadge.tsx# Prominent simulation disclosure badge & tooltip
│   │   │   ├── AssumptionsModal.tsx# Technical assumptions & scope disclosures
│   │   │   └── DemoModal.tsx      # Step-by-step interactive guided tour modal
│   │   ├── room/
│   │   │   ├── VirtualRoomCanvas.tsx # 2.5D room layout, rotating blades & streamlines
│   │   │   └── RoomControls.tsx   # Sliders for temp, humidity, occupancy & fan speed
│   │   └── dashboard/
│   │       ├── DecisionCard.tsx   # Real-time explainable decision card
│   │       └── LiveEventLog.tsx   # Filterable scrolling event log
│   ├── pages/
│   │   ├── OverviewPage.tsx       # Page 1: Overview Dashboard (10 core requirements)
│   │   ├── VirtualRoomPage.tsx    # Page 2: Interactive Virtual Room
│   │   ├── AIControlCenterPage.tsx# Page 3: AI Control Center & Future ML roadmap
│   │   ├── EnergyAnalyticsPage.tsx# Page 4: Energy Analytics & Recharts visualizations
│   │   ├── ExperimentLabPage.tsx  # Page 5: Repeatable Experiment Laboratory
│   │   ├── PerformanceReportPage.tsx# Page 6: Performance Report & PDF export
│   │   └── SettingsPage.tsx       # Page 7: Configurable thresholds & local storage reset
│   └── tests/
│       └── simulation.test.ts     # 17 automated unit tests for physics & logic
```

---

## 🚀 Setup & Execution Instructions

### Prerequisites
- Node.js (v18.0.0 or higher recommended)
- npm (v9.0.0 or higher)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Local Development Server
```bash
npm run dev
```
Open `http://localhost:5173/` in your browser.

### 3. Run Automated Unit Tests
```bash
npm test
```
Executes Vitest suite verifying temperature responsiveness, comfort gating, occupancy timeouts, manual overrides, fan limits, energy integration, and scenario repeatability.

### 4. Build for Production
```bash
npm run build
```
Generates minified, production-optimized static assets in the `./dist` directory using relative-safe asset paths (`base: './'`).

### 5. Preview Production Build
```bash
npm run preview
```
Serves the compiled production bundle at `http://localhost:4173/`.

---

## 🌐 Static Deployment Instructions

Because the application requires **no backend server and no paid external APIs**, it can be deployed to any static web host for free:

### Option A: Vercel
1. Push the repository to GitHub.
2. Import project into [Vercel](https://vercel.com).
3. Framework Preset: **Vite**.
4. Build Command: `npm run build`, Output Directory: `dist`.
5. Deploy.

### Option B: Netlify
1. Connect repository to [Netlify](https://netlify.com).
2. Build Command: `npm run build`.
3. Publish Directory: `dist`.
4. Deploy site.

### Option C: GitHub Pages
1. In `vite.config.ts`, `base: './'` is already configured for relative path resolution.
2. Push `./dist` to `gh-pages` branch or configure GitHub Actions for Vite deployment.

---

## ⚖️ Technical Assumptions & Limitations

1. **Software-Only Prototype:** No physical ESP32 or environmental sensors are connected.
2. **Simplified Fluid Dynamics:** Airflow velocity is calculated along the centerline at occupant height (1.2m - 1.5m below ceiling); 3D Navier-Stokes turbulence vortices are simplified for real-time 60 FPS performance.
3. **Thermal Model:** Single-zone 30m³ room thermal model assuming uniform air mixing.
4. **Calculated Comparisons:** Savings represent engineering model estimations rather than physical utility meter billing data.

---

## 🏆 Submission Details
- **Project:** AirSense AI — Adaptive Airflow & Energy Optimization System
- **Track:** atomQUEST 2026 Fan Track
- **Submission:** Round 2 Interactive Software Prototype
- **License:** MIT Open Source
