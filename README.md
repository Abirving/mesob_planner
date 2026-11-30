# Mesob Planner — Bilingual (Amharic & English) AI Social Media Campaign Workspace

A modern, Notion-style social media campaign planner built with **100% free-tier tools**:
- **Next.js 15 (App Router) + TypeScript + Tailwind CSS** (deploy free on Vercel Hobby)
- **Google Gemini API** (free tier via Google AI Studio) for bilingual EN / አማርኛ strategist Q&A, full campaign generation, and inline hook/script rewrites
- **Supabase Free Tier** (PostgreSQL + `jsonb` persistence + public read-only `/share/[slug]` links), with automatic **Local Workspace Mode** (`localStorage`) so it works immediately out of the box.

## Quick Setup Checklist (5 Minutes)

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Create `.env.local`** (copy from `.env.example`)
   ```bash
   cp .env.example .env.local
   ```
3. **Add your free Gemini API Key**
   - Get a free key at https://aistudio.google.com/apikey
   - Paste it into `GEMINI_API_KEY=...` in `.env.local`.
4. **Run locally**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 — it works right away in Local Workspace Mode with a bilingual starter campaign!
5. **(Optional) Enable Free Cloud Sync & Public Client Share Links with Supabase**
   - Create a free project at https://supabase.com
   - Open **SQL Editor** and run `supabase/schema.sql`
   - Paste `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` into `.env.local` and restart.
6. **Deploy Free to Vercel**
   - Push this folder to GitHub, import on Vercel, add the same `.env.local` variables in Project Settings -> Environment Variables, and click **Deploy**.
