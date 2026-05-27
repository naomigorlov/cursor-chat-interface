# Cursor Chat

A clean, ChatGPT-style web interface for Cursor AI — built for designers who want a simple, focused chat experience.

## Features

- **Chat UI** — left sidebar, rose-pink user bubbles, grey assistant bubbles, dark mode
- **Streaming responses** — real-time text from Cursor AI via `@cursor/sdk`
- **Conversation history** — switch between past chats in the sidebar
- **Settings drawer** — enter your Cursor API key in-app
- **Mobile-first** — sidebar becomes a slide-out drawer on small screens

## Getting Started

### 1. Get a Cursor API Key

Go to [cursor.com/settings](https://cursor.com/settings) → API Keys → Create Key.

### 2. Install dependencies

```bash
npm install
```

### 3. Add your API key

Copy `.env.local.example` to `.env.local` and paste your key:

```
CURSOR_API_KEY=cursor_...
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push this folder to a GitHub repo
2. Import the repo at [vercel.com](https://vercel.com)
3. In **Project Settings → Environment Variables**, add:
   - `CURSOR_API_KEY` = your key
4. Deploy

The app is then available at a permanent URL you can bookmark and use daily.

## Notes

- The API key you enter in the Settings drawer is passed to the backend for that session only — it is never stored on any server.
- If `CURSOR_API_KEY` is set as a Vercel environment variable, the app works without manually entering a key in the drawer.
- Each message currently creates a fresh Cursor agent session. For persistent multi-turn memory, `Agent.resume(id)` could be wired in as a future enhancement.
