# PromptLab

A local-first prompt engineering workspace powered by Groq.

## Requirements

- Node.js 20 or newer
- npm
- A Groq API key

## Setup (Windows PowerShell or CMD)

1. Open this folder in VS Code.
2. Open a terminal in the project root.
3. Install the root helper:

   ```bash
   npm install
   ```

4. Install frontend and backend dependencies:

   ```bash
   npm run install:all
   ```

5. Copy `server/.env.example` to `server/.env`.
6. Open `server/.env` and replace the placeholder with your Groq API key:

   ```env
   GROQ_API_KEY=your_real_key_here
   GROQ_MODEL=openai/gpt-oss-20b
   PORT=4000
   CLIENT_ORIGIN=http://localhost:5173
   ```

7. Start both applications:

   ```bash
   npm run dev
   ```

8. Open http://localhost:5173

## How it works

- React runs at `http://localhost:5173`.
- Vite proxies `/api` requests to the Express server at `http://localhost:4000`.
- Express sends requests to Groq. The API key remains in `server/.env`.
- Prompt history is stored in your browser's LocalStorage.

## Troubleshooting

- If the API says the key is missing, confirm the file is named exactly `.env` inside `server`, then restart the server.
- If Groq returns a model error, check the current model IDs in the Groq Console and update `GROQ_MODEL` in `server/.env`.
- If you see a rate-limit error (HTTP 429), wait for the limit to reset.
- Never paste your API key into frontend files, screenshots, public repositories, or chat messages.

## Security note

This is a local development starter, not a production-hardened public service. Before deploying publicly, add authentication, per-user quotas, stronger rate limiting, request logging controls, and abuse protection.
