# SPARKIE-AI: THE 24/7 DIGITAL FOREPERSON

### *Autonomous High-Performance Infrastructure for Trade Operations.*

---

## ⚡ THE MISSION

In the high-stakes world of Western Australian trade operations, the difference between a thriving business and a stagnating one is **Admin Friction**. Manual booking, missed inquiries, and delayed invoicing are the silent killers of growth.

**SPARKIE-AI** is a premium, industrial-grade administrative force multiplier. It doesn't just "manage" your business; it evolves it. Built with a focus on Mandurah, Rockingham, and Greater Perth electrical contractors, it brings the precision of **Industrial Futurism** to the frontline of your workflow.

---

## 🏛️ CORE CAPABILITIES

### 1. LEAD RECOVERY: THE "ZERO SILENCE" POLICY

Every missed call is a missed mortgage payment. SPARKIE-AI handles multi-channel entry simultaneously, ensuring no lead falls through the cracks.

- **Instant Response**: SMS, Email, and Social Media inquiries are triaged in milliseconds.
- **Lead Warm-up**: The AI engages potential clients immediately, capturing essential job details before they call your competitor.

### 2. AUTOMATED TRIAGE: EMERGENCY VS. ROUTINE

Not all calls are created equal. The AI logic distinguishes between a "No Power/Burning Smell" emergency and a "Kitchen Reno Lighting" quote.

- **Priority Routing**: Emergency faults are escalated to your mobile instantly.
- **Standard Installs**: Standard jobs are automatically funneled into the scheduling queue for your review.

### 3. MANDURAH-ROCKINGHAM ROUTE OPTIMIZATION

Built for the local geography. SPARKIE-AI syncs with your Google Calendar to cluster jobs by location, minimizing wasted travel time on the Kwinana Freeway.

- **Cluster Booking**: Suggests site visits based on existing jobs in the area (e.g., booking a Meadow Springs quote while you're already in San Remo).

### 4. REVENUE RECOVERY: THE FINANCIAL BRIDGE

The job isn't finished until the money hits the bank. SPARKIE-AI bridges the gap between completing a task and receiving payment.

- **Instant Invoicing**: Generates draft invoices the moment a job is marked 'Complete'.
- **Autonomous Follow-up**: Gently nudges outstanding payments via professional, local-toned SMS.

---

## 💹 THE "MILLION DOLLAR" ROI

*Comparison based on a 3-Van Electrical Operation in Perth.*

| Feature | Traditional Admin | SPARKIE-AI (Digital Foreperson) |
| :--- | :--- | :--- |
| **Availability** | 9 AM - 5 PM (Mon-Fri) | **24/7/365 (Never Sleeps)** |
| **Response Speed** | 2 - 4 Hours | **< 30 Seconds** |
| **Operational Cost** | $65k+ / Year + Super | **Fraction of a Single Call-out** |
| **Lead Capture** | 60 - 70% | **99.9% (Zero Missed Airtime)** |
| **Scalability** | Hire every 2nd Van | **Infinite Capacity** |

---

## 🧠 TECHNICAL SOPHISTICATION

### THE BRAIN (GEMINI-POWERED LOGIC)

At the heart of Sparkie-AI resides the 'Brain'—a neural architecture powered by Google Gemini. This allows the system to understand *context*, not just keywords. It knows the difference between a "blown fuse" and a "solar install" and adjusts its tone and urgency accordingly.

### PRIVACY-FIRST ARCHITECTURE

We understand that your client list is your business's most valuable asset. SPARKIE-AI is built with a secure, privacy-first vault. Your data is never used to train public models; it remains entirely within your private instance, protected by industrial-grade encryption standards.

---

## 🛠️ DEPLOYMENT: THE 3-PHASE SETUP

*Follow this guide to commission your Digital Foreperson.*

### PHASE 1: THE FOUNDATION (Environment)

1. **Clone & Initialize**: Secure the source code and prepare the local environment.

    ```powershell
    git clone https://github.com/RYthaGOD/sparkie-
    cd sparkie-
    Copy-Item .env.example .env
    ```

2. **Secret Management**: Open the `.env` file and input your credentials for Gemini, Twilio (SMS), and Google (Calendar/Gmail). This connects the "Brain" to the "Voice."

### PHASE 2: THE NERVOUS SYSTEM (n8n Workflows)

Sparkie-AI uses **n8n** as its nervous system—bridging your emails to your calendar.

1. **Launch n8n**: Run `n8n start` and navigate to `http://localhost:5678`.
2. **Import Logic**: Go to **Workflows → Import** and upload the files found in `/automation/`.
    - `email-triage.json`: Handles incoming inquiries.
    - `invoice-recovery.json`: Automates your cash flow.
3. **Authentication**: Link your Google and Twilio accounts within the n8n credentials tab.

### PHASE 3: THE COMMAND CENTER (Dashboard & API)

1. **Initialize API**: In the `api` folder, run `node index.js`. This starts the logic engine.
2. **Launch Dashboard**: In the `dashboard` folder, run `npm run dev`.
3. **Mission Mission Control**: Open the provided local URL to view your live operations, recovered leads, and financial status.

---

## 🚀 THE FUTURE OF TRADES

This is not just code. This is **Industrial Autonomy**.
For inquiries regarding custom integration or scaling for larger fleets, please reach out via GitHub issues.

*Built for the bold. Built for the West.*
