# BUDIQ — AI-Powered Developer Intelligence & Learning Platform

**Tagline:** *Think Smarter. Code Better.*

BUDIQ is a modern, full-featured SaaS frontend combining six specialized AI Code Intelligence diagnostics, an 8-language Programming Academy with a 7-stage topic-locked mastery loop, a dual-mode AI Personal Assistant, XP/streak/badge progression, and a 3D interactive landing experience.

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 + semantic Light/Dark/System design tokens (`#DDE3E8` Ice Silver, `#3A0F34` Deep Aubergine, `#EAAA00` Marigold)
- **Routing:** React Router v7 with route-based code splitting and protected routes
- **3D & Motion:** Three.js, React Three Fiber (`@react-three/fiber`), GSAP + ScrollTrigger, Framer Motion
- **Icons:** Lucide React
- **Auth Integration:** Firebase Authentication (Google OAuth provider) + clearly labelled Demo Mode fallback

---

## Installation & Running Locally

```bash
cd "D:\Mini projects\BUDIQ"
npm install
npm run dev
```

For production verification:

```bash
npm run build
npm run preview
```

---

## Folder Structure

```text
src/
  components/
    common/       # Logo SVG variants, Buttons, CodeBlock, Dialogs, ErrorBoundary, LogoIntro
    tools/        # Shared workbench shell for the 6 AI Code Intelligence tools
  context/        # ThemeContext, AuthContext, ProgressContext, ToastContext
  data/           # Academy 8-language syllabus & tool presets
  layouts/        # AppLayout (collapsible sidebar, mobile drawer, top bar, breadcrumbs)
  pages/
    Landing/      # 10-section storytelling landing page + 3D hero
    Auth/         # /login, /signup, /forgot-password
    Dashboard/    # Personalized KPI, shortcuts, charts, reviews, recommendations
    Tools/        # 6 dedicated AI Code Intelligence tool pages
    Academy/      # Overview, Language directory, Syllabus, 7-stage Topic viewer, Hubs
    Assistant/    # Programming Mentor & General Doubt Assistant
    Rewards/      # XP, levels, streaks, badges, weekly/monthly reports
    Settings/     # 9 interactive preference, accessibility, privacy, and support sections
    NotFound/     # Branded 404 fallback
  routes/         # Protected & public React Router definitions
  services/       # firebaseConfig.ts & modular aiService.ts
  styles/         # Tailwind v4 + CSS custom properties & accessibility utilities
  three/          # Lazy-loaded HeroNeuralScene (Three.js + R3F)
  types/          # Strict TypeScript domain interfaces
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your values when connecting real backend services:

- `VITE_API_BASE_URL` — Node.js + Express backend base URL
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`
- `VITE_AI_SERVICE_ENDPOINT` — Backend proxy endpoint for Gemini / LLM calls (never place private LLM keys in frontend `VITE_*` vars)
- `VITE_SANDBOX_ENDPOINT` — Isolated sandbox container service for future code execution

---

## Firebase Google Sign-In Setup

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Navigate to **Authentication → Sign-in method → Google** and enable it.
3. Under **Project Settings → Your apps**, register a Web app and copy the config values into `.env` using the `VITE_FIREBASE_*` keys from `.env.example`.
4. Add `localhost` (and your production domain) under **Authentication → Settings → Authorized domains**.
5. Restart `npm run dev`. If credentials are absent, BUDIQ automatically displays a clear configuration notice and offers an Instant Demo Workspace option.

---

## AI & Backend Integration Plan

- **Demo Mode Limitations:** All 6 Code Intelligence tools and the AI Assistant currently use deterministic in-browser static/pattern demo analyzers (`src/services/aiService.ts`) and persist learning progress in `localStorage`. User-submitted code is **never executed** on the host server.
- **Future Backend Plan:** Connect `src/services/aiService.ts` and `src/context/ProgressContext.tsx` to a Node.js + Express + MongoDB API, proxy LLM requests securely to the Gemini API on the server, and route any live code execution strictly to an isolated container sandbox (`VITE_SANDBOX_ENDPOINT`).
