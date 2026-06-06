# SerenePrep AI — Student Mental Wellness Tracker & Copilot

SerenePrep AI is a production-ready, client-side, privacy-focused mental wellness tracking web application designed specifically for students preparing for high-stakes competitive examinations (such as JEE, NEET, UPSC, GATE, CAT, and Board Exams). 

The application utilizes an offline-first local NLP and heuristics engine to perform emotional analysis, detect high-risk study burnouts, track preparation-related stressors (e.g., syllabus backlogs, mock test anxieties), and offer interactive stress-relief exercises—all while guaranteeing 100% data privacy by keeping all logs inside the user's browser.

---

## 📌 Problem Statement

Competitive exam preparation in India is marked by extreme academic pressure, long study hours (often 10–14 hours daily), peer comparisons, parental expectations, and frequent mock test evaluations. This environment frequently leads to:
* **Academic Burnout**: Students study past cognitive thresholds, leading to diminished retention, chronic fatigue, and high stress.
* **Exam Anxiety**: Mock test scoring drops trigger intense panic and self-doubt.
* **Sleep Deprivation**: Sleep cycles are compromised, undermining memory consolidation and focus readiness.
* **Privacy Concerns**: Students are hesitant to share emotional vulnerability on cloud-connected platforms that might expose or monetize their data.

---

## 💡 Solution Overview

SerenePrep AI serves as a localized wellness copilot. It allows students to check in daily, track their study/sleep balances, log journal reflections, and receive immediate actionable recommendations without any cloud sync.

### Key Pillars:
1. **Privacy-Preserving Design**: 100% client-side. Zero API keys, zero network tracking, zero external databases. All data remains in browser `localStorage`.
2. **Student-Centric Local NLP**: The heuristics engine is specifically calibrated to parse terminology and stressors typical of competitive exam students (e.g., "NEET mock test score", "physics backlog", "family expectations").
3. **Interactive Support System**: Empowers students with guided breathing exercises, random positive affirmations, and easy access to academic mentors and national student support helplines.

---

## 🧱 Project Architecture

The application is structured into four clearly separated layers, which ensures low coupling and high testability:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                               UI LAYER                                  │
│             React Components (App, Dashboard, MockRecharts)             │
└────────────────────┬───────────────────────────────┬────────────────────┘
                     │                               │
                     ▼                               ▼
┌─────────────────────────────────────────┐ ┌─────────────────────────────┐
│             AI ANALYSIS ENGINE          │ │        STORAGE LAYER        │
│          Local NLP (aiEngine.js)        │ │  Browser Local Storage API  │
└────────────────────┬────────────────────┘ └─────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                             TESTING LAYER                               │
│      Modular Test Suites (aiEngine, burnout, wellness) + runAll.js      │
└─────────────────────────────────────────────────────────────────────────┘
```

1. **UI Layer (`src/components/`, `src/App.jsx`)**: Built with React, styling is managed using custom CSS and Tailwind CSS v4. Standardizes visual widgets, navigation tabs, inputs, and SVG charting modules without drawing dependencies on external rendering packages.
2. **AI Analysis Engine (`src/utils/aiEngine.js`)**: Executes synchronous, local regex heuristics and keyword density assessments. Parses natural text into emotional indicators, stress categorizations, and customizable insights without remote server queries.
3. **Storage Layer (`localStorage`)**: Persists check-in records, user target exam settings, and customizable emergency contacts in standard JSON records directly in the student's browser.
4. **Testing Layer (`src/tests/`, `src/utils/runTests.js`)**: Isolated verification suite containing modular rule validations. It executes separately from the client application compile path to prevent runtime size inflation.

---

## 🏗️ Folder Structure

An accurate view of the project repository tree is listed below:

```
/Mental Wellness Tracker
├── dist/                         # Production distribution assets
│   └── index.html                # Compiled, self-contained single-file application
├── src/
│   ├── components/               # React UI Components
│   │   ├── ui/
│   │   │   └── MockRecharts.jsx  # Responsive custom SVG charts mimicking Recharts
│   │   └── Dashboard.jsx         # Wellness logging forms, tabs, timers, and support lists
│   ├── tests/                    # Consolidated Unit Test Suite
│   │   ├── aiEngine.test.js      # NLP parser tests (sentiment, emotions, triggers)
│   │   ├── burnout.test.js       # Burnout risk heuristic criteria assertions
│   │   ├── wellness.test.js      # Wellness Index calculation formula tests
│   │   └── runAll.js             # Consolidated test runner
│   ├── utils/                    # Shared core utilities
│   │   ├── aiEngine.js           # Regular expression NLP compiler and insights map
│   │   ├── inline.js             # HTML asset compiler and inliner script
│   │   ├── runTests.js           # Unit test runner (legacy single-file utility)
│   │   └── sampleData.js         # Pre-seeded 7-day logs demonstrating student history
│   ├── App.jsx                   # Component layout entry routing point
│   ├── index.css                 # Tailwind v4 directives, theme variables, and global classes
│   └── main.jsx                  # React DOM client mount point
├── .editorconfig                 # IDE formatting guidelines
├── .eslintrc.json                # ESLint code syntax configuration
├── .prettierrc                   # Prettier standard formatting rules
├── index.html                    # Root index HTML template
├── postcss.config.js             # PostCSS plugin router configuration
├── tailwind.config.js            # Empty configuration export (standard for Tailwind v4)
├── vite.config.js                # Vite build and path configuration
└── package.json                  # Project scripts and dependencies metadata
```

---

## 🚀 Core Features

### 1. Daily Mood Check-In & Stats
* Emoji-based mood selectors mapping out 5 emotional states.
* Stress level slider (1 to 10 scale) with descriptive markers.
* Energy levels (1 to 5), sleep hours, and study hours trackers.

### 2. AI Journal Analysis (Local Heuristics Engine)
* Text-reflection area where students write about their day.
* **Sentiment Analysis**: Classifies inputs as Positive, Neutral, or Negative.
* **Emotion Detection**: Extracts intensities of Anxiety, Fatigue, Overwhelmed, Motivation, Confidence, and Sadness.
* **Stress Trigger Identification**: pinpoints specific categories: *Mock Test Scores, Syllabus Backlogs, Parental Expectations, Sleep Deprivation, and Time Management*.
* **Custom Wellness Insights**: Returns diagnostic tips based on matches.

### 3. Smart Wellness Assistant
* **Interactive Breathing Circle**: Guides students through 3 patterns (4-7-8 Sleep/Anxiety Breath, Box Focus Breath, and 5-5 Equal Calm Breath) with interactive visual expansions and countdown timers.
* **Positive Affirmations**: Hand-selected, study-focused phrases to rebuild self-esteem.
* **Study Breaks & Focus Tips**: Scientifically backed micro-breaks (e.g., 20-20-20 rule, palming) and Pomodoro guidelines.

### 4. Mood & Wellness Analytics
* Circular **Wellness Index Score** gauge calculated dynamically from mood state, sleep hours, stress history, and study balance.
* **Top Stressors Breakdown**: Rank-ordered list of active triggers.
* **Custom SVG Charts**: Highly responsive area charts (Mood vs. Stress levels) and bar charts (Study vs. Sleep ratios) depicting 7-day histories.

### 5. Burnout Detection & Alerts
* Automatically warns students on the dashboard if stress is consistently $\ge 8$ or if sleep hours are critically low, urging them to utilize counselors or reduce schedules.

### 6. Emergency Support & Contacts
* Direct access to verified national student support and crisis helplines (Tele-MANAS, Vandrevala Foundation, AASRA, Kiran).
* **Trusted Contacts Manager**: Allows students to add personal mentors, parents, or teachers saved locally for instant access during distress.

---

## 🧪 Testing Strategy

The application enforces strict verification on all core math operations and heuristic rules:

1. **Wellness Score Verification (`src/tests/wellness.test.js`)**:
   * Asserts the wellness score outputs under varying inputs (empty lists, optimal days, overstudy days, sleep-deprived days).
   * Validates correct weighting (35% mood, 35% stress, 15% sleep, 15% study) and roundings.
2. **Burnout Detection Verification (`src/tests/burnout.test.js`)**:
   * Evaluates the burnout risk rules (stable profiles, moderate risk states, and high-risk trigger thresholds).
   * Asserts boundaries: e.g. `>= 4` high stress days or `>= 2` high stress with `>= 3` poor sleep days maps to 'High' burnout.
3. **Sentiment & Emotion Parsing Verification (`src/tests/aiEngine.test.js`)**:
   * Asserts exact matches of keyword patterns (case insensitivity, overlapping categories).
   * Validates empty-string fallbacks.
4. **Unified Runner (`src/tests/runAll.js`)**:
   * Imports all modular test suites, executes them in-order, asserts status codes, and outputs full test metrics.

To execute the test suite, run:
```bash
npm run test
```

---

## 🔒 Security Considerations

* **Local-First Architecture**: Zero external network connections are established for data processing. All mood indices, journal texts, and contacts are saved strictly client-side inside the user's browser `localStorage`.
* **Zero External Data Sharing**: The journal text is parsed entirely in-memory by local regular expressions. No data is sent to OpenAI, Anthropic, or any third-party APIs.
* **No Hardcoded Secrets**: Since all analytics are performed locally without remote server access, the codebase does not hold or require API keys, credentials, or sensitive environmental variables.
* **Safe User Input Handlers**: Custom input forms sanitize characters to prevent Cross-Site Scripting (XSS) risks inside textareas.

---

## ♿ Accessibility Features

* **Contrast & Color Semantics**: Replaces generic color states with highly visible, curated, high-contrast dark modes (`#07070a` backgrounds) that are easy on fatigued eyes during long study nights.
* **Semantic HTML Structure**: Leverages semantic tags (`<header>`, `<main>`, `<section>`, `<article>`) to make reading clear and accessible for screen readers.
* **Keyboard Navigation**: Active tabs, buttons, forms, and inputs utilize clear outline states and fully support standard keyboard controls (`Tab` and `Enter`).
* **ARIA Attributes**: Key interactive components like tabs, toast messages, and visual breathing elements are documented using ARIA labels (`aria-hidden="true"`, `role="alert"`) where applicable.

---

## ⚡ Performance Optimizations

* **Efficient React Rendering**: Key states (timers, input configurations) are localized to specific component sections to prevent unnecessary parent-child rendering passes.
* **Zero-Dependency Chart Rendering**: Utilizes standard, lightweight inline SVGs inside `MockRecharts.jsx` instead of importing heavy, complex charts, lowering bundle load size to under 300KB.
* **Optimized Inlining Compiler**: The build process uses `src/utils/inline.js` to bundle all JavaScript, stylesheets, and inline SVGs directly inside a single `dist/index.html` file.
* **CORS-Free execution**: The self-contained HTML design bypasses standard local file browser CORS constraints, enabling execution via `file://` protocols with zero latency.

---

## 🛠️ Setup & Running Instructions

### Prerequisites
* Node.js (version 18 or higher recommended)
* npm (Node Package Manager)

### Option 1: Double-Click & Run (No Node/npm Required!)
Since the application is fully compiled and inlined, you can open the built app directly in any web browser without running a local server:
1. Navigate to `/dist` inside the project folder.
2. Double-click `index.html` (or open it with Chrome, Safari, or Firefox).
3. The app is fully interactive, including charts, check-ins, local NLP, and breathing guides!

### Option 2: Running the Development Server
To modify the code and run the development environment:
1. Open your terminal and navigate to the project directory:
   ```bash
   cd "/Users/tanaysharma/Desktop/Mental Wellness Tracker"
   ```
2. Start the dev server:
   ```bash
   node node_modules/vite/bin/vite.js
   ```
3. Open the port indicated in the terminal (usually `http://localhost:5173`) in your browser.

### Option 3: Rebuilding and Inlining Assets
If you make changes to the source React components and want to rebuild the portable single-file version:
1. Build the production assets:
   ```bash
   node node_modules/vite/bin/vite.js build
   ```
2. Inline the built javascript and stylesheets directly inside the html file:
   ```bash
   node src/utils/inline.js
   ```
3. The newly updated, portable app is ready at `dist/index.html`.

---

## 🔮 Future Enhancements

1. **Biometric Integration**: Connect with local wearable devices (e.g., smartwatches) via the Web Bluetooth API to pull real-time heart rate variability (HRV) as a biometric stress level verification.
2. **Progressive Web App (PWA)**: Implement service workers and manifest details so students can install the application as a standalone desktop or mobile application.
3. **Study Blockers Integration**: Implement local browser extensions that block distracting apps (e.g., social media) when SerenePrep detects a "Fatigued" or "Overstudy" pattern, enforcing productive study hygiene.
4. **Mock Test API Integration**: Synchronize with mock test score API endpoints to automatically trigger stress evaluations upon score drops and suggest focused recovery breathing.
