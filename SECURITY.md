# Security Policy

## Security Model

SerenePrep AI is a client-side, local-first wellness application. The fundamental security philosophy is that **your data is your own**. Because competitive exam students log highly personal, stress-related, and academic-performance metrics, the application is engineered to guarantee 100% data residency inside the student's local browser environment.

---

## 🔒 Security Posture & Safeguards

### 1. Zero-Cloud / Offline Execution
* The application makes **zero network calls** to remote servers for data sync, authentication, or diagnostic reporting.
* All emotional parsing, stress-trigger tracking, and wellness calculations are performed instantly using in-memory local rules (`src/utils/aiEngine.js`).
* The app runs fully local, meaning no data leaks or transmission exposures can occur during use.

### 2. Client-Side Encryption & Storage
* All journal reflections, user details, and trusted emergency contacts are persisted inside the user's browser `localStorage`.
* Data remains isolated inside the origin context of the browser, safeguarding it from other sites through the standard Browser Same-Origin Policy (SOP).

### 3. Input Validation & Sanitization
* User inputs—including trusted contact forms and journal reflection textareas—are validated and sanitized before being stored or processed.
* Stored fields are sanitized using regex-based tag filters (`src/utils/security.js`) to block Cross-Site Scripting (XSS) and code injection threats.

### 4. Zero Secret Credentials
* The application runs without remote API connections, databases, or third-party web endpoints. 
* There are no hardcoded API keys, bearer tokens, or user secrets present in the codebase.

---

## 🛡️ Reporting a Vulnerability

Since SerenePrep AI runs entirely on the client side with no backend infrastructure, the security boundary is restricted to the browser environment. 

If you detect any issues (e.g., rendering vulnerabilities or DOM sanitization concerns), please file a local issue in the repository. As this is a localized wellness tracker, no remote vulnerability patching or server redeployment is required.
