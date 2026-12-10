# PulseWire AI

### Autonomous Multi-Agent AI Newsroom

PulseWire AI is an AI-powered newsroom concept that uses specialized
agents to collect news, compare information across sources, generate
articles, and prepare content for publishing on connected platforms.

> **Project status:** Under development. This README describes the
> proposed design. Update it as features are implemented and tested.

## Table of Contents

-   [Problem](#problem)
-   [Solution](#solution)
-   [Features](#planned-features)
-   [Workflow](#workflow)
-   [AI Agents](#ai-agents)
-   [Technology Stack](#technology-stack)
-   [Project Structure](#project-structure)
-   [Getting Started](#getting-started)
-   [Environment Variables](#environment-variables)
-   [Roadmap](#development-roadmap)
-   [Reliability](#reliability-and-editorial-controls)
-   [Future Scope](#future-scope)

## Problem

News production involves several manual steps: collecting information,
checking claims, writing articles, and publishing content on different
platforms. Information is spread across multiple sources, and preparing
updates for different platforms takes additional time and effort.

## Solution

PulseWire AI aims to bring these steps into one observable workflow. A
news trigger starts a sequence of specialized AI agents. The system
gathers source information, compares claims, generates an article, and
prepares platform-specific posts. A dashboard is planned to show agent
activity, sources, workflow progress, and publishing status.

## Planned Features

-   Automated news collection from RSS feeds and other configured
    sources.
-   Research using multiple online sources.
-   Cross-source fact-checking assistance and conflict identification.
-   AI-generated headlines, summaries, and articles.
-   Specialized agents coordinated in a single workflow.
-   Publishing integrations for Telegram and Discord, with X as an
    optional integration.
-   Dashboard for workflow monitoring, source visibility, and publishing
    history.
-   Asynchronous workflow execution.

## Workflow

``` text
News Trigger
(Manual / Scheduled / Detected Event)
          |
          v
     Planner Agent
          |
          v
     Research Agent
          |
          v
  Fact-Checking Agent
          |
          v
      Writer Agent
          |
          v
  Social Media Agent
          |
          v
  Publishing Service
   /       |       \\
Telegram Discord   X*
          |
          v
 Dashboard and Workflow Records

*X integration depends on API access, pricing, and platform rules.
```

## AI Agents

  -----------------------------------------------------------------------
  Agent                               Responsibility
  ----------------------------------- -----------------------------------
  Planner Agent                       Understands the trigger, plans the
                                      work, and coordinates the workflow.

  Research Agent                      Collects relevant information and
                                      source details from multiple
                                      sources.

  Fact-Checking Agent                 Compares claims and identifies
                                      conflicts, missing evidence, and
                                      uncertainty.

  Writer Agent                        Generates a structured article
                                      using research and verification
                                      results.

  Social Media Agent                  Converts the article into
                                      platform-specific posts and
                                      prepares them for publishing.
  -----------------------------------------------------------------------

## Technology Stack

The following is the proposed stack; final choices may change during
development.

  -----------------------------------------------------------------------
  Layer                   Technology              Purpose
  ----------------------- ----------------------- -----------------------
  Frontend                React, Vite             Web application and
                                                  dashboard

  Styling                 Tailwind CSS            UI styling

  Backend                 Python, FastAPI         APIs and workflow
                                                  coordination

  Agent framework         CrewAI                  Multi-agent
                                                  orchestration

  LLM                     Gemini API              Research synthesis and
                                                  content generation

  Database                MongoDB Atlas           Workflow, source,
                                                  article, and publishing
                                                  records

  News collection         RSS feeds, news APIs,   News discovery
                          web search              

  Publishing              Telegram Bot API,       Content distribution
                          Discord Webhooks, X API 
  -----------------------------------------------------------------------

Check current model availability, API pricing, quotas, and platform
policies before choosing services.

## Project Structure

``` text
PulseWire-AI/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── App.jsx
│   └── package.json
├── backend/
│   ├── agents/
│   │   ├── planner.py
│   │   ├── research.py
│   │   ├── fact_checker.py
│   │   ├── writer.py
│   │   └── social_media.py
│   ├── workflows/
│   │   └── news_workflow.py
│   ├── services/
│   │   ├── news_collector.py
│   │   ├── publishing.py
│   │   └── llm_service.py
│   ├── routes/
│   ├── database/
│   ├── models/
│   ├── config/
│   ├── main.py
│   └── requirements.txt
├── .gitignore
└── README.md
```

This is a suggested structure. Adjust it to match the actual repository
as implementation progresses.

## Getting Started

### Prerequisites

-   Git
-   Node.js and npm
-   Python version supported by the selected dependencies
-   MongoDB Atlas account
-   API key for the selected language model

### 1. Clone the repository

``` bash
git clone <YOUR_REPOSITORY_URL>
cd PulseWire-AI
```

Replace `<YOUR_REPOSITORY_URL>` with your repository URL.

### 2. Set up the backend

``` bash
cd backend
python -m venv venv

# Windows
venv\\Scripts\\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file in the backend folder using the variables below,
then start the API:

``` bash
uvicorn main:app --reload
```

Default local API address: `http://127.0.0.1:8000`

If the application exposes FastAPI's standard documentation route, it
will be available at `http://127.0.0.1:8000/docs`.

### 3. Set up the frontend

Open another terminal:

``` bash
cd frontend
npm install
npm run dev
```

Vite prints the local frontend URL in the terminal.

> These commands assume the folders and configuration files have been
> created. Actual scripts, ports, and dependencies may differ.

## Environment Variables

Example backend `.env` file:

``` env
GEMINI_API_KEY=

MONGODB_URI=
DATABASE_NAME=pulsewire_ai

TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=

DISCORD_WEBHOOK_URL=

# Optional X integration
X_API_KEY=
X_API_SECRET=
X_ACCESS_TOKEN=
X_ACCESS_TOKEN_SECRET=

FRONTEND_URL=http://localhost:5173
```

Only configure variables for integrations you implement. Keep secrets in
environment variables. Never hardcode credentials or commit `.env` files
to Git.

## Development Roadmap

  -----------------------------------------------------------------------
  Phase                   Work                    Milestone
  ----------------------- ----------------------- -----------------------
  1\. Setup               React, FastAPI, MongoDB Frontend communicates
                          connection, dashboard   with backend
                          shell                   

  2\. News collection     Fetch RSS items,        News appears in the
                          display and store them  dashboard and database

  3\. AI research         Integrate the LLM and   Trigger produces a
                          build source-backed     research report
                          research                

  4\. Multi-agent         Implement and connect   Agents pass structured
  workflow                the five agents         outputs between stages

  5\. Publishing          Telegram, Discord,      Approved content is
                          optionally X            published

  6\. Monitoring          Agent status, sources,  User can inspect the
                          articles, logs,         workflow
                          publishing results      

  7\. Testing and         Test end-to-end flow,   Repeatable working demo
  deployment              handle failures, deploy 
  -----------------------------------------------------------------------

### First milestone

Start with a working news collection application before implementing all
agents:

1.  Set up React and FastAPI.
2.  Connect the frontend to the backend.
3.  Fetch news from one RSS feed.
4.  Display headlines, descriptions, dates, and source links.
5.  Save collected news in MongoDB Atlas.

Then add AI research and the remaining agents incrementally.

## Reliability and Editorial Controls

AI output should not be treated as proof that a claim is true. The
system should:

-   Store source URLs and publication dates.
-   Prefer multiple independent and credible sources.
-   Show conflicting reports and uncertainty.
-   Separate supported facts from disputed or unverified claims.
-   Avoid invented citations or source links.
-   Keep human approval before public publishing in the first version.
-   Record workflow stages, agent outputs, errors, and publishing
    results.
-   Prevent duplicate posts and handle API rate limits.
-   Indicate when available evidence is insufficient.

PulseWire AI provides fact-checking assistance and cross-source
comparison; it cannot guarantee that every claim is true.

## Future Scope

-   Multilingual news generation.
-   Personalized news distribution.
-   Improved claim verification and misinformation detection.
-   Agent performance metrics, detailed logs, and failure alerts.
-   More news-source and publishing integrations.
-   Improved event detection and workflow analytics.

## Contributing

This is a college mini project under development. Suggestions and
contributions are welcome.

1.  Create a branch for your changes.
2.  Make focused updates.
3.  Test the affected functionality.
4.  Submit a pull request with a clear description.

## License

A license has not yet been selected. Add a `LICENSE` file before
distributing or reusing the project publicly.
