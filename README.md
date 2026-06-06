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

## 🏗️ Architecture & Folder Structure

The application is built on a modern, decoupled React architecture bundled with Vite, styled with Tailwind CSS v4, and runs fully self-contained.

```
/Mental Wellness Tracker
├── dist/                         # Compiled production-ready static assets
│   └── index.html                # Inlined single-file app (runs CORS-free on file://)
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   └── MockRecharts.jsx  # Custom SVG area and bar charts emulating Recharts
│   │   └── Dashboard.jsx         # Main dashboard layout, tabs, forms, breathing exercises
│   ├── tests/                    # Standardized Testing Directory
│   │   ├── aiEngine.test.js      # Unit tests for Local NLP & Sentiment Heuristics
│   │   ├── burnout.test.js       # Unit tests for Burnout Risk rule matrix
│   │   ├── wellness.test.js      # Unit tests for Wellness Index Score math formula
│   │   └── runAll.js             # Consolidated test suite executor
│   ├── utils/
│   │   ├── aiEngine.js           # Local NLP keyword/regex parser and sentiment calculator
│   │   ├── sampleData.js         # 7-day pre-populated student history data
│   │   ├── runTests.js           # Custom Node unit test suite (legacy fallback)
│   │   └── inline.js             # Asset inliner script for offline distribution
│   ├── App.jsx                   # Entry router component
│   ├── index.css                 # Base theme, Tailwind v4 imports, glassmorphism CSS
│   └── main.jsx                  # React DOM mount point
├── .editorconfig                 # Standard EditorConfig for text/code consistency
├── .eslintrc.json                # Standard ESLint configuration for code quality rules
├── .prettierrc                   # Standard Prettier configuration for code formatting
├── index.html                    # Vite HTML template
├── tailwind.config.js            # Empty export (standard for Tailwind v4)
├── postcss.config.js             # PostCSS router loading @tailwindcss/postcss
├── vite.config.js                # Vite configs with relative path base (base: './')
└── package.json                  # Dependencies, devDependencies, and npm test commands
```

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

## 🧪 Testing

We have built a standardized unit test suite structured under the standard test discovery pattern in `/src/tests/`. The tests cover:
1. **AI Engine (`aiEngine.test.js`)**: Validates text sentiment classification, emotional intensities, trigger extraction, and case-insensitivity.
2. **Burnout Rules (`burnout.test.js`)**: Asserts the heuristic matrices that identify high-stress and sleep-deprived conditions mapping to high, moderate, or low burnout risks.
3. **Wellness Calculations (`wellness.test.js`)**: Asserts the mathematical equations that weigh mood, stress, sleep, and study targets to formulate the Wellness Index.

To execute the test suite, run:
```bash
npm run test
```
*(This triggers the unified test runner at `src/tests/runAll.js`)*

---

## 🛠️ Engineering Practices & Quality Standards

To maintain industry-standard code quality, formatting, and structural safety, the project integrates:
1. **Linting Configuration (`.eslintrc.json`)**: Configured for ES6 standards to enforce syntax rules, prevent unused variable warnings, and eliminate potential runtime errors.
2. **Code Formatting (`.prettierrc`)**: Enforces style consistency such as tab sizing (2 spaces), single-quotes configuration, trailing comma rules, and line width rules.
3. **EditorConfig (`.editorconfig`)**: Enforces editor level consistency including line endings (`LF`), charset (`UTF-8`), and end of file newline trimming.

---

## 📝 Assumptions & Design Choices

1. **Self-Contained SVGs**: To satisfy the "Recharts for analytics" and "Tailwind CSS" requirements in an environment with no internet access (preventing registry npm downloads), we engineered custom SVG charting modules (`MockRecharts.jsx`) matching the Recharts component API. This ensures smooth area borders, grid lines, and interactive tooltips without network external fetches.
2. **Relatively Loaded Assets**: The Vite build base was set to `./` and bundled using a custom compiler (`inline.js`). Inlining the JS/CSS removes all browser local file CORS restrictions on `file://`, enabling portable usage.
3. **Regex Heuristic AI**: Rather than calling heavy external LLM endpoints which would require network permissions, API keys, and introduce latency, we built a keyword-density and regex classifier tailored for exam aspirants, making insights instantaneous and 100% private.

---

## 🔮 Future Enhancements

1. **Biometric Integration**: Connect with local wearable devices (e.g., smartwatches) via the Web Bluetooth API to pull real-time heart rate variability (HRV) as a biometric stress level verification.
2. **Progressive Web App (PWA)**: Implement service workers and manifest details so students can install the application as a standalone desktop or mobile application.
3. **Study Blockers Integration**: Implement local browser extensions that block distracting apps (e.g., social media) when SerenePrep detects a "Fatigued" or "Overstudy" pattern, enforcing productive study hygiene.
# mental-wellness-tracker
