# SoulBook AI Journal

SoulBook AI is a modern, privacy-focused, and intelligent personal journaling application. It integrates local Artificial Intelligence using Ollama, semantic database search using ChromaDB, and backend services to analyze daily journal entries, detect psychological and emotional patterns, and display interactive visual insights.

---

## Features

- **Rich Text Journaling**: Clean, distraction-free markdown-supported journaling experience.
- **AI-Powered Insights**: Local LLM integration analyzing journal entries for emotional tones, summaries, and key psychological insights.
- **Dynamic Pattern Recognition**: Identifies and correlates recurring emotional patterns over time, visualized with interactive charts.
- **Semantic Search**: Search previous journal entries using natural language meanings rather than simple keyword matching.
- **Robust User Authentication**: Fully integrated authentication and user session management powered by Supabase.

---

## Technology Stack

### Frontend
- **Framework**: Next.js (App Router, TypeScript)
- **Styling**: Tailwind CSS & Framer Motion (micro-animations)
- **State Management**: Zustand
- **Data Fetching**: React Query (TanStack)
- **Rich Text Editor**: Tiptap Editor
- **Data Visualization**: Recharts

### Backend
- **Framework**: FastAPI (Python)
- **Vector Database**: ChromaDB (semantic search embeddings)
- **Local AI**: Ollama (LLM: `llama3.2`, Embeddings: `nomic-embed-text`)
- **Backend SDK**: Supabase Python Client

### Database & Auth
- **Auth, Storage & Core Database**: Supabase (PostgreSQL)

---

## Directory Structure

```
AI journal/
├── backend/                  # FastAPI Backend Service
│   ├── app/                  # Application Logic (Endpoints, Services, Schemas)
│   ├── chroma_data/          # SQLite / ChromaDB Vector Store Files (git-ignored)
│   ├── main.py               # Backend Server Entrypoint
│   ├── requirements.txt      # Python Dependencies
│   ├── retro_analyze.py      # Script for retroactive AI insights generation
│   ├── sync_chroma.py        # Utility script to sync local ChromaDB
│   └── .env                  # Backend Configurations (git-ignored)
│
├── database/                 # Supabase Schema Migrations
│   └── migrations/           # SQL Migration Files
│
└── frontend/                 # Next.js Web App
    ├── public/               # Static assets
    ├── src/                  # Next.js Source Code
    ├── package.json          # Node Dependencies
    └── .env.local            # Frontend Configurations (git-ignored)
```

---

## Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org) (v18+ recommended)
- [Python](https://www.python.org) (v3.10+ recommended)
- [Ollama](https://ollama.com) installed and running locally
- A [Supabase](https://supabase.com) account and project

---

### 1. AI Setup (Ollama)
Ensure Ollama is running on your machine, then pull the required models:
```bash
# Pull LLM for insights generation
ollama pull llama3.2

# Pull Embedding model for semantic vector searches
ollama pull nomic-embed-text
```

---

### 2. Database Setup (Supabase)
Run the SQL migration scripts located in `database/migrations/` sequentially inside your Supabase project's SQL Editor:
1. `001_users_settings.sql` (Creates profiles and configurations)
2. `002_journal_entries.sql` (Creates journal entry storage structures)
3. `003_insights_patterns_manifestations.sql` (Tables for AI-generated patterns, insights, and goal tracking)

---

### 3. Backend Configuration & Run
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   # Windows (PowerShell)
   python -m venv venv
   .\venv\Scripts\Activate.ps1

   # macOS / Linux
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy the environment template and fill in your Supabase credentials in `.env`:
   ```bash
   cp .env.example .env
   ```
   Modify `.env` to include your Supabase URL and private Service Role Key:
   ```env
   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   OLLAMA_BASE_URL=http://localhost:11434
   LLM_MODEL=llama3.2
   EMBEDDING_MODEL=nomic-embed-text
   ```
5. Start the FastAPI development server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   The backend API will be available at `http://localhost:8000`. You can inspect the interactive docs at `http://localhost:8000/docs`.

---

### 4. Frontend Configuration & Run
1. Navigate to the `frontend` directory:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Create the `.env.local` file from the example configuration:
   ```bash
   cp .env.local.example .env.local
   ```
   Open `.env.local` and add your Supabase details (make sure to use the anonymous key on the frontend):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
   ```
4. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser.

---

## Database Sync and Retroactive Analysis

If you have existing journal entries in Supabase and want to generate AI insights and ingest them into local ChromaDB vectors retrospectively:

1. Ensure the backend virtual environment is active.
2. In the `backend/` directory, configure your Supabase variables in `.env` (it needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as well for the script).
3. Run the analysis script:
   ```bash
   python retro_analyze.py
   ```
This will loop through all journal entries, query the local Ollama LLM to populate the `insights` and `emotional_patterns` tables on Supabase, and load document vectors into local ChromaDB storage.
