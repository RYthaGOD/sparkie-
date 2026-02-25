# ⚡ Trade-Ops — Autonomous AI Admin Agent

Fully autonomous AI assistant for a Perth trades/electrical business. Designed to handle real-world admin, scheduling, marketing, and revenue tasks.

## Quick Start

### 1. Configure Environment

```powershell
Copy-Item .env.example .env
# Edit .env with your API keys
notepad .env
```

### 2. Start n8n (Automation Engine)

```powershell
n8n start
# Open http://localhost:5678
# Import workflows from /automation/*.json
```

### 3. Start API

```powershell
cd api
node index.js
# Runs on http://localhost:3001
```

### 4. Start Dashboard

```powershell
cd dashboard
npm run dev
# Opens http://localhost:5173
```

## What the Agent Does

| Module | Trigger | Action |
|--------|---------|--------|
| 📧 Smart Dispatcher | New email in inbox | Classify, check calendar, draft + send reply |
| 📸 Marketing Engine | Photo dropped in folder | AI caption → scheduled Instagram/Facebook post |
| 💰 Revenue Recovery | Every Monday 9AM | SMS nudge to overdue invoice clients |
| ⭐ Customer Success | 30min before job / job complete | "On my way" text → Google review request |

## Importing n8n Workflows

1. Open <http://localhost:5678>
2. Go to **Workflows → Import**
3. Import each file from `/automation/`:
   - `email-triage.json` — Email handling
   - `invoice-recovery.json` — Revenue follow-up
   - `review-request.json` — Customer success
4. Add your API credentials in **Settings → Credentials**

## API Keys Needed

| Service | Purpose | Free? |
|---------|---------|-------|
| Google Gemini | AI brain | Yes (free tier) |
| Google OAuth | Gmail + Calendar | Yes |
| Twilio | SMS | $15 credit |
| Meta Graph API | Instagram + Facebook | Yes |
| Xero (optional) | Invoicing | Trial |

## Architecture

```
[WhatsApp/Email] → [OpenClaw Agent] → [Gemini 1.5 Pro]
                                   → [n8n Workflows]
                                       → [Gmail API]
                                       → [Google Calendar]
                                       → [Twilio SMS]
                                       → [Meta/Instagram]
                                   → [SQLite Database]
                                   → [React Dashboard]
```
