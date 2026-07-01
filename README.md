# SocialFlow — Your Personal Content OS

Zero cloud. Zero background servers. Zero databases to manage.
Just `npm run dev` on your Mac.

---

## What it does

- **Trending** — Live topics from Google Trends, Reddit, Hacker News (no API keys)
- **YouTube AI** — Paste any YouTube URL → get posts for all 3 platforms instantly
- **Queue** — All your generated posts in one place
- **Generate** — Type any topic, get YouTube/Instagram/Facebook posts in seconds

---

## Setup (5 minutes)

### 1. Install dependencies
```bash
cd socialflow
npm install
```

### 2. Set up AI (choose one)

**Option A: Free local AI with Ollama (recommended)**
```bash
brew install ollama
ollama pull llama3.2
ollama serve
```
Ollama runs locally — no API keys, no costs, no cloud.

**Option B: OpenAI (paid, better quality)**
Create `.env.local` in the project root:
```
OPENAI_API_KEY=sk-...
```

**Option C: Anthropic Claude**
```
ANTHROPIC_API_KEY=sk-ant-...
```

### 3. Run
```bash
npm run dev
```

Open http://localhost:3000

That's it. The SQLite database (`socialflow.db`) is created automatically on first run.
No Docker. No PostgreSQL. No Redis. Nothing running in the background.

---

## Your data

Everything lives in `socialflow.db` — a single file on your Mac.
Delete it to reset everything. Back it up to keep your data.

---

## Stack

- Next.js 14 (frontend + API in one)
- LibSQL/SQLite (single file, zero server)
- Tailwind CSS (dark theme)
- Ollama / OpenAI / Anthropic (your choice)
- Google Trends RSS + Reddit JSON + HackerNews API (no keys needed)
- youtube-transcript (no YouTube API key needed)
