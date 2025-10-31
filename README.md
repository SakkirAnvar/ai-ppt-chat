# AI-PPT-Chat (Tailwind-styled) - Ready for Vercel

This repo is a Next.js (JavaScript) project that provides:
- Chat UI styled with Tailwind.
- Serverless API proxy to call a Gemini reasoning model (provider-agnostic).
- PPTX generation using `pptxgenjs`.
- Preview and download of PPTX files.
- Vercel deployment config (`vercel.json`) ready for environment variable configuration.

## Quick Start (local)

1. Copy `.env.example` to `.env.local` and fill keys.
2. Install:
   ```
   npm install
   ```
3. Run dev:
   ```
   npm run dev
   ```
4. Open http://localhost:3000

## Deploy to Vercel

1. Import repo to Vercel.
2. Add environment variables (`GEMINI_API_KEY`, `GEMINI_ENDPOINT`) in Project Settings. The included `vercel.json` references them as secrets.
3. Deploy.

Notes:
- `pages/api/generate.js` is provider-agnostic; you may need to adapt the HTTP payload to your chosen cloud provider (Vertex AI or other).
- Keep `temperature` low to encourage strict JSON responses from the model.

