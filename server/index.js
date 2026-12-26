import path from "path";
import { fileURLToPath } from "url";

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.join(__dirname, "../client/dist");

const app = express();
const PORT = process.env.PORT || 4000;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "30kb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

async function askGroq(systemPrompt, userPrompt) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("Missing Groq API key. Check server/.env");
  }

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.3,
      max_completion_tokens: 2500,
      response_format: { type: "json_object" }
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || "Groq API request failed.");
  }

  const content = data?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Groq returned an empty response.");
  }

  return JSON.parse(content);
}

// ADVANCED ANALYZER + PROMPT IMPROVER
app.post("/api/optimize", async (req, res) => {
  const { prompt, category, goal, audience, tone } = req.body ?? {};

  if (typeof prompt !== "string" || prompt.trim().length < 5) {
    return res.status(400).json({
      error: "Enter a prompt with at least 5 characters."
    });
  }

  if (prompt.length > 8000) {
    return res.status(400).json({
      error: "Prompt must be under 8,000 characters."
    });
  }

  const systemPrompt = `
You are PromptLab, a professional prompt engineer.

Analyze and improve the user's original prompt.

Evaluate these five dimensions:
1. Clarity
2. Specificity
3. Context
4. Constraints
5. Expected output

Give each dimension a score from 0 to 100.

Then:
- Identify existing strengths.
- Identify weaknesses.
- Explain what should be improved.
- Produce a professional improved prompt.
- Preserve the original intent.
- Never invent facts or requirements.

Return ONLY valid JSON in this format:

{
  "improvedPrompt": "Complete improved prompt",
  "summary": "Short explanation",
  "score": 75,
  "analysis": {
    "clarity": 75,
    "specificity": 75,
    "context": 75,
    "constraints": 75,
    "expectedOutput": 75
  },
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"]
}

All scores must be integers from 0 to 100.
The overall score must reflect the original prompt, not the improved prompt.
`.trim();

  const userPrompt = `
CATEGORY: ${category || "General"}
GOAL: ${goal || "Improve my prompt"}
AUDIENCE: ${audience || "Not specified"}
TONE: ${tone || "Clear and professional"}

ORIGINAL PROMPT:
${prompt.trim()}
`;

  try {
    const result = await askGroq(systemPrompt, userPrompt);

    const dimensions = [
      "clarity",
      "specificity",
      "context",
      "constraints",
      "expectedOutput"
    ];

    if (
  !result.analysis ||
  typeof result.analysis !== "object" ||
  Array.isArray(result.analysis)
) {
  result.analysis = {};
}

    for (const dimension of dimensions) {
      result.analysis[dimension] = Math.max(
        0,
        Math.min(100, Number(result.analysis?.[dimension]) || 0)
      );
    }

    result.score = Math.max(
      0,
      Math.min(100, Number(result.score) || 0)
    );

    if (typeof result.improvedPrompt !== "string") {
      throw new Error("Invalid improved prompt returned by AI.");
    }

    res.json({
      ...result,
      model: process.env.GROQ_MODEL || "openai/gpt-oss-20b"
    });

  } catch (error) {
    console.error("PromptLab error:", error.message);

    res.status(500).json({
      error: error.message || "Could not process your prompt."
    });
  }
});

// Serve the React frontend
app.use(express.static(clientDistPath));

// Handle frontend routes
app.use((req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "API route not found." });
  }

  res.sendFile(path.join(clientDistPath, "index.html"));
});
app.listen(PORT, () => {
  console.log(`PromptLab running on port ${PORT}`);
});