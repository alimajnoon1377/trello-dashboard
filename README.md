# Trello Pipeline Dashboard

Real-time dashboard for your Trello board — built with **FastAPI** (Python) + **React** + **Vite**, deployable on **Vercel**.

---

## Features

- Live card counts per list
- KPI indicators: Conversion Rate, Lost Rate, Active Pipeline, Pipeline Health Score
- Bar chart of cards per list
- Expandable card details with labels, due dates, attachments
- Auto-refresh every 60 seconds

---

## Quick Start (Local)

### 1. Get Trello credentials

| What | Where |
|------|-------|
| `TRELLO_API_KEY` | https://trello.com/app-key |
| `TRELLO_TOKEN` | https://trello.com/1/authorize?expiration=never&scope=read&response_type=token&name=Dashboard&key=**YOUR_KEY** |
| `TRELLO_BOARD_ID` | Board URL: `https://trello.com/b/**BOARD_ID**/name` |

### 2. Set environment variables

```bash
cp .env.example .env
# fill in your values in .env
```

### 3. Run the Python backend

```bash
pip install -r requirements.txt
uvicorn api.index:app --reload --port 8000
```

### 4. Run the React frontend

```bash
npm install
npm run dev
```

Open **http://localhost:5173**

---

## Deploy to Vercel (with GitHub)

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/trello-dashboard.git
git push -u origin main
```

### Step 2 — Connect to Vercel

1. Go to **https://vercel.com** → New Project
2. Import your GitHub repo
3. Vercel auto-detects Vite — no build config needed

### Step 3 — Add Environment Variables

In Vercel project settings → **Environment Variables**, add:

```
TRELLO_API_KEY   = your_api_key
TRELLO_TOKEN     = your_token
TRELLO_BOARD_ID  = your_board_id
```

### Step 4 — Deploy

Click **Deploy**. Vercel builds the frontend and deploys the Python API as a serverless function.

Your dashboard is now live at `https://your-project.vercel.app` — shareable with anyone.

---

## Project Structure

```
trello-dashboard/
├── api/
│   └── index.py          # FastAPI backend (Vercel serverless)
├── src/
│   ├── App.jsx            # Main dashboard page
│   ├── main.jsx
│   ├── index.css
│   └── components/
│       ├── KPICard.jsx    # KPI metric cards
│       ├── BoardChart.jsx # Bar chart
│       └── ListColumn.jsx # Card list columns
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── vercel.json            # Vercel routing config
├── requirements.txt       # Python deps
└── .env.example
```

---

## Environment Variables Reference

| Variable | Description |
|----------|-------------|
| `TRELLO_API_KEY` | Your Trello Power-Up API key |
| `TRELLO_TOKEN` | OAuth token with read scope |
| `TRELLO_BOARD_ID` | The ID of the board to display |
