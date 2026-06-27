# DecisionDNA AI - Enterprise Decision Intelligence Platform

DecisionDNA AI is an Enterprise Decision Intelligence Operating System designed to store persistent organizational memory, analyze and trace complex decision metrics, and coordinate specialized autonomous agents.

The platform integrates persistent memory (**Hindsight**) and real-time model routing (**cascadeflow**).

---

## Key Features

1. **AI Core & Orbiting Modules**: A central floating neural sphere surrounded by 9 orbiting agent cards (Document Agent, Hindsight Memory, Knowledge Graph, etc.) updating color-coded status states live.
2. **Hindsight Persistence & Decay**: Memory storage featuring exponential decay calculations: $S(t) = S_0 \times e^{-\lambda t}$, automatically reinforcing remembered documents upon queries.
3. **cascadeflow Router**: Dynamically matches prompts to OpenAI, Claude, Gemini, Groq, or local Ollama based on cost, speed, and privacy requirements.
4. **Devil's Advocate**: Challenges choices, highlights optimization failures, and scores risks.
5. **Interactive Memory Galaxy**: An HTML5 canvas interactive universe displaying memories as stars connected by neural links.
6. **Zoomable Timeline**: Historical decisions map in zoomable columns with department/project filters.
7. **What-If Simulator**: Interactive sliders modeling budget modifications and timeline compressions with ROI bar charts.

---

## Monorepo Architecture

```
decisiondna-ai/
├── frontend/                     # Next.js 15, React 19, Tailwind, Recharts, Framer Motion
│   ├── package.json
│   └── src/app/
│       ├── page.tsx              # SSO Login Screen
│       ├── dashboard/            # Executive Command Center, AI Core & Orbits
│       ├── chat/                 # Agent Orchestration Workspace & Explainability Panel
│       ├── memory/               # Hindsight Galaxy Canvas Viewer
│       ├── timeline/             # Zoomable Decision Timeline
│       └── simulator/            # What-If Parameters Sliders & Charts
├── backend/                      # FastAPI Python Application
│   ├── requirements.txt
│   └── app/
│       ├── main.py               # Routes definitions
│       ├── orchestrator.py       # Master Orchestrator coordinating all 10 agents
│       ├── models.py             # SQLAlchemy Database Schemas
│       ├── seed.py               # Seeding script with realistic corporate data
│       └── agents/               # 10 specialized Agent classes
└── docker-compose.yml            # Multi-container orchestration
```

---

## Local Quickstart Setup

### 1. Backend API (FastAPI)

Prerequisites: Python 3.10+ installed.

1. Navigate to backend:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set up environment variables. Copy `.env.example` as `.env` and fill in keys if executing live API routing. (If left blank, the platform launches in high-fidelity simulated mode):
   ```bash
   cp .env.example .env
   ```
5. Run the DB seed script to configure tables and populate default memory nodes:
   ```bash
   python -m app.seed
   ```
6. Run the Uvicorn dev server (FastAPI runs on port `8000`):
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

---

### 2. Frontend App (Next.js)

Prerequisites: Node 18+ and npm installed.

1. Navigate to frontend:
   ```bash
   cd ../frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the Next.js local development server (runs on port `3000`):
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Run with Docker Compose

To boot both services in containerized production mode with a single command:

1. In the root directory, create a `.env` file containing optional credentials.
2. Spin up containers:
   ```bash
   docker-compose up --build
   ```
3. Access Next.js on `http://localhost:3000` and FastAPI on `http://localhost:8000`.
