<!-- Built with anti gravity By Vishnu Prasad -->
# AeroShield AI — Everyday Urban Air Quality & Winter Smog Assistant

> Practical, evidence-backed clean-air guidance for Indian households. Built with Anti Gravity by **Vishnu Prasad** ([Portfolio](http://vishnuprasadkj.vercel.app/)).

---

## 🌟 Overview

**AeroShield AI** translates complex urban air-pollution telemetry into intuitive, everyday household actions. Grounded in **CPCB NAQI** (National Air Quality Index) and **WHO 2021 Air Quality Guidelines**, it bridges the gap between raw outdoor numbers and real domestic protection—without confusing dashboards or unscientific "jugaad" gimmicks.

---

## ✨ Key Features

1. **Live Local AQI & 24-Hour Smog Timeline**
   - Automatically detects user location (via GeoIP & reverse geocoding) or manual search across any Indian town/city.
   - Live hourly PM2.5 forecasts from Open-Meteo showing the safest fresh-air ventilation window and peak smog hours.

2. **Everyday Clean-Air Helper (Google Gemini + Offline Hybrid)**
   - Powered by Google Gemini (`gemini-flash-lite-latest`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`) with automatic sub-second per-model failover.
   - Seamless offline rule-based fallback when offline or without an API key.
   - Built-in elegant female voice readout using the Web Speech Synthesis API.

3. **Low-Emission Daily Routine**
   - Hour-by-hour schedules tailored to household vulnerability (Kids & Elderly, Asthma/Respiratory care, Healthy adults) and current ambient AQI.

4. **Clean Choices & Direct Impact Breakdown**
   - Verified indoor protections (True HEPA H13 purifiers, damp mopping, kitchen exhaust venting, crack sealing).
   - Commute and lifestyle alternatives tailored to city transit options with live calculations of inhaled PM2.5 reduction (%) and avoided CO₂e (kg/week).

5. **Learn PM2.5 & Smog Science**
   - Plain-English breakdown of PM2.5 particulate sizes, winter thermal inversions, myth-busting interactive reality cards, and family knowledge checks.

6. **Community & Citizen Action**
   - Real-time clean-air NGO feeds across **X (Twitter)**, **Reddit**, and **YouTube**.
   - Neighborhood collective impact multiplier modeling apartment/community collaboration.

7. **High-Resolution Pledge Certificate Studio (1080×1080 Canvas)**
   - Generates personalized square certificates for birthdays, newborn baby days, and clean-air milestones.
   - Supports dragging and dropping personal photos into reserved certificate photo frames entirely on client-side canvas (zero server uploads).
   - One-click direct PNG download and native mobile/desktop Web Share.

8. **7 Indian Languages**
   - Complete localized UI and voice support in **English (EN)**, **Hindi (HI)**, **Kannada (KN)**, **Tamil (TA)**, **Telugu (TE)**, **Bengali (BN)**, and **Marathi (MR)**.

---

## 🛠️ Architecture & Tech Stack

- **Runtime & Bundler:** [Vite](https://vitejs.dev/) + [TypeScript](https://www.typescriptlang.org/) (Strict Mode)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Charts:** [Chart.js](https://www.chartjs.org/)
- **Icons:** [Lucide Icons](https://lucide.dev/)
- **AI Engine:** Google Gemini Flash (`generativelanguage.googleapis.com/v1beta`)
- **Telemetry:** Open-Meteo Air Quality API & CPCB NAQI formula engine
- **Audio:** Web Speech Synthesis API (filtered for natural female voices)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or pnpm

### Installation
```bash
# git clone https://github.com/vishnuprasad06/AeroShield.git
# Clone or navigate to the workspace
cd "Challenge 6"

# Install dependencies
npm install
```

### Environment Configuration
Copy the template environment file:
```bash
cp .env.example .env
```
Add your optional Google Gemini API key to `.env`:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```
*(Note: If no API key is provided, AeroShield AI continues to work completely offline using its deterministic rule engine).*

### Development Server
```bash
npm run dev
```
Visit `http://localhost:5173` in your browser.

### Production Build
```bash
npm run build
```
Builds optimized production assets to `dist/`.

---

## 👤 Author & Credits

- **Creator:** **Vishnu Prasad**
- **Portfolio:** [vishnuprasadkj.vercel.app](http://vishnuprasadkj.vercel.app/)
- **Built with:** Anti Gravity
