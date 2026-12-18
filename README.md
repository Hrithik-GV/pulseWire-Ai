# PulseWire AI

### Autonomous Multi-Agent AI Newsroom

PulseWire AI is an autonomous multi-agent AI newsroom that collects news from RSS feeds, runs a sequential 5-agent CrewAI pipeline powered by Google Gemini, enforces human-in-the-loop editorial review, and publishes approved stories to Telegram and Discord from a Neo-Brutalism React dashboard.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Workflow](#workflow)
- [AI Agents](#ai-agents)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Reliability and Editorial Controls](#reliability-and-editorial-controls)
- [Future Scope](#future-scope)
- [Contributing](#contributing)
- [License](#license)

## Overview

News production involves several manual steps: collecting source updates, cross-checking claims, writing articles, and formatting platform-specific posts. PulseWire AI coordinates these stages in an observable FastAPI + MongoDB + CrewAI pipeline paired with a live dashboard for triggering collection, monitoring agent runs, reviewing fact-check notes, approving articles, and auditing publish history.

## Features

- **RSS News Collection:** Pulls articles from configured RSS feeds (BBC World and TechCrunch by default) via `feedparser` and stores deduplicated items in MongoDB using a unique `link` index.
- **Standalone Research Endpoint:** Supports running the Research Agent on demand (`POST /api/news/research`) and persisting reports to MongoDB.
- **5-Agent Sequential Newsroom Pipeline:** Orchestrates Planner, Research, Fact-Checking, Writer, and Social Media agents asynchronously via FastAPI `BackgroundTasks` and CrewAI, producing structured `NewsroomOutput` documents.
- **Human-in-the-Loop Approval:** Newly generated articles are saved with `approval_status: "pending_review"` and `published: false` until reviewed and approved from the dashboard.
- **Multi-Channel Publishing:** Dispatches approved posts to Telegram (Bot API) and Discord (Webhooks), recording per-channel delivery results (`published`, `skipped`, or `failed`) in `publish_logs`.
- **Neo-Brutalism Dashboard:** Modular React + Vite UI featuring live 8-second polling, independent action loading states, error boundary protection, and five views (`Dashboard`, `News & Sources`, `Agent Workflow`, `Articles & Publish`, and `Publish History`).

## Workflow

```text
RSS Feeds (BBC World, TechCrunch)
          |
          v
  POST /api/news/fetch  ---> MongoDB (raw_news)
          |
          v
  POST /api/workflows/run (FastAPI BackgroundTasks)
          |
          v
     1. Planner Agent          (Newsroom Managing Editor)
          |
          v
     2. Research Agent         (Senior News Research Analyst)
          |
          v
     3. Fact-Checking Agent    (Editorial Fact-Checker)
          |
          v
     4. Writer Agent           (Senior News Journalist)
          |
          v
     5. Social Media Agent     (Social Media Distribution Editor -> NewsroomOutput)
          |
          v
  MongoDB (articles: pending_review)
          |
          v
  Human Approval (POST /api/publish/{workflow_id})
       /         \
  Telegram      Discord
       \         /
          v
  MongoDB (publish_logs) + Dashboard History
```

## AI Agents

| Agent | Role in `news_workflow.py` | Responsibility |
| --- | --- | --- |
| **Planner Agent** | Newsroom Managing Editor | Defines the editorial angle and 3 key questions from the incoming news trigger. |
| **Research Agent** | Senior News Research Analyst | Extracts core facts, entities, timeline details, and exact source attribution while preserving the source URL. |
| **Fact-Checking Agent** | Editorial Fact-Checker | Audits claims, separates single-source claims from established facts, and flags missing evidence or uncertainties. |
| **Writer Agent** | Senior News Journalist | Drafts the headline, summary, and full Markdown article grounded strictly in verified research and fact-check notes. |
| **Social Media Agent** | Social Media Distribution Editor | Packages platform-specific Telegram and Discord drafts into the structured `NewsroomOutput` Pydantic model. |

## Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Frontend** | React 19, Vite, React Router | Web application and newsroom dashboard |
| **Styling & UI** | Tailwind CSS v4, `@base-ui/react`, Lucide React | Neo-Brutalism design system, cards, badges, and toasts |
| **HTTP Client** | Axios | API service layer and resilient `Promise.allSettled` polling |
| **Backend** | Python, FastAPI, Uvicorn | REST APIs and background workflow execution |
| **Agent Framework** | CrewAI, Pydantic | Sequential multi-agent orchestration and structured output |
| **LLM** | Google Gemini API (via CrewAI `LLM`) | Research synthesis, fact-checking, writing, and social packaging |
| **Database** | MongoDB Atlas (`pymongo`, `certifi`) | Storage for `raw_news`, `research_reports`, `workflows`, `articles`, and `publish_logs` |
| **News Collection** | `feedparser` | RSS feed ingestion |
| **Publishing** | `httpx`, Telegram Bot API, Discord Webhooks | Outbound content distribution |

## Project Structure

```text
pulseWire-AI/
├── backend/
│   ├── agents/
│   │   └── research.py              # Standalone research agent runner
│   ├── app/
│   │   └── __init__.py              # Uvicorn compatibility export (app, main)
│   ├── database/
│   │   └── connection.py            # MongoDB Atlas client, collections, and unique link index
│   ├── models/
│   │   └── workflow_models.py       # NewsroomOutput Pydantic schema
│   ├── routes/
│   │   ├── news.py                  # /api/news endpoints (fetch, list, research)
│   │   ├── workflows.py             # /api/workflows endpoints (run, list, articles)
│   │   └── publishing.py            # /api/publish endpoints (publish, logs)
│   ├── services/
│   │   ├── llm_service.py           # Gemini LLM configuration
│   │   ├── news_collector.py        # RSS feedparser ingestion service
│   │   └── publishing.py            # Telegram & Discord dispatchers
│   ├── workflows/
│   │   └── news_workflow.py         # 5-agent sequential CrewAI pipeline
│   ├── main.py                      # FastAPI app, CORS, router registration, /health
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── newsroom/
│   │   │   │   ├── ArticlesTab.jsx
│   │   │   │   ├── DashboardOverview.jsx
│   │   │   │   ├── NewsFeedTab.jsx
│   │   │   │   ├── PublishLogsTab.jsx
│   │   │   │   ├── SidebarNav.jsx
│   │   │   │   ├── TopActionBar.jsx
│   │   │   │   └── WorkflowsTab.jsx
│   │   │   ├── ui/                  # Neo-Brutalism UI primitives
│   │   │   └── ErrorBoundary.jsx
│   │   ├── hooks/
│   │   │   ├── use-mobile.js
│   │   │   └── useNewsroomData.js   # Dashboard polling, error handling, action states
│   │   ├── lib/
│   │   │   ├── newsroom.js          # Navigation, error parsing, URL/HTML/publish helpers
│   │   │   └── utils.js
│   │   ├── services/
│   │   │   └── api.js               # Axios client and dashboard snapshot fetcher
│   │   ├── App.jsx
│   │   ├── index.css                # Neo-Brutalism theme variables & Quantico font
│   │   └── main.jsx
│   ├── .env
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Node.js (v18+ recommended) and npm
- Python 3.11+ (matching `backend/requirements.txt`)
- MongoDB Atlas connection string
- Google Gemini API key
- Optional: Telegram Bot Token & Chat ID, and/or Discord Webhook URL

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd pulseWire-AI
```

### 2. Set up and run the backend

```bash
cd backend
python -m venv venv

# Windows (PowerShell)
.\venv\Scripts\Activate.ps1

# Windows (CMD)
venv\Scripts\activate.bat

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create a `backend/.env` file using the [Environment Variables](#environment-variables) section below, then start the API server from inside `backend/`:

```bash
uvicorn main:app --reload
```

You can also run `python main.py` from `backend/`.

- API Base URL: `http://127.0.0.1:8000`
- Health Check: `http://127.0.0.1:8000/health`
- Interactive API Docs (Swagger): `http://127.0.0.1:8000/docs`

### 3. Set up and run the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite starts the dashboard at `http://localhost:5173`.

Available frontend scripts:

- `npm run dev` — start Vite development server
- `npm run lint` — run `oxlint`
- `npm run build` — build production bundle into `frontend/dist`
- `npm run preview` — preview the production build

## Environment Variables

### Backend (`backend/.env`)

```env
# Required
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/
GEMINI_API_KEY=your_gemini_api_key

# Optional (defaults shown)
DB_NAME=pulsewire_db
GEMINI_MODEL=gemini/gemini-3.5-flash-lite

# Optional publishing channels (skipped gracefully if unset)
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
DISCORD_WEBHOOK_URL=
```

### Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

> Never commit real credentials or `.env` secrets to Git.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Pings MongoDB Atlas and returns backend health status. |
| `POST` | `/api/news/fetch` | Fetches up to 10 latest items per configured RSS feed and inserts unique articles into `raw_news`. |
| `GET` | `/api/news/` | Lists the latest collected news items (`limit` defaults to `20`). |
| `POST` | `/api/news/research` | Picks one `collected` article, runs `run_research_agent`, and saves to `research_reports`. |
| `POST` | `/api/workflows/run` | Queues the 5-agent CrewAI pipeline in the background for the next `collected` article. |
| `GET` | `/api/workflows/` | Lists recent workflow runs (`queued`, `running`, `completed`, `failed`). |
| `GET` | `/api/workflows/articles` | Lists generated articles and Telegram/Discord drafts awaiting review or already published. |
| `POST` | `/api/publish/{workflow_id}` | Approves an unpublished article, dispatches to Telegram and Discord, and records a publish log. |
| `GET` | `/api/publish/logs` | Returns recent publishing history and per-channel delivery status. |

## Reliability and Editorial Controls

- **Human approval gate:** Workflows generate drafts in `pending_review` state; external distribution requires explicit approval via the dashboard (`Approve & Publish`).
- **Source & verification transparency:** Generated articles preserve exact `source_urls`, display `verification_status`, and list `verification_notes` separating confirmed facts from uncertainties.
- **Deduplication:** `raw_news` enforces a unique MongoDB index on `link`, and `POST /api/publish/{workflow_id}` blocks duplicate publishing once `published` is `True`.
- **Resilient frontend sync:** Dashboard polling uses `Promise.allSettled`, `AbortController`, request sequence guards, safe URL/HTML sanitization, and per-workflow publish locking.

> AI-generated fact-check notes assist editorial review and do not guarantee that every claim is true.

## Future Scope

- Configurable RSS feeds and additional news/search sources via UI or database
- X (Twitter) publishing integration
- Multilingual news generation and scheduled/automated triggers
- End-to-end automated test suite and production deployment configuration

## Contributing

1. Create a branch for your changes.
2. Make focused updates and verify with `npm run lint` / `npm run build` (frontend) and API health/endpoint checks (backend).
3. Submit a pull request with a clear description.

## License

A license has not yet been selected. Add a `LICENSE` file before distributing or reusing the project publicly.
