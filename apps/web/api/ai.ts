/**
 * Server-side AI endpoint for the FahimX web edition.
 *
 * Security notes:
 * - GEMINI_API_KEY is read from server env only — never exposed to the client.
 * - Requests are validated with zod and size-limited.
 * - This endpoint is stateless and does not log prompts by default.
 * - Hosted AI is OPTIONAL: the app works fully offline without it.
 *
 * Typed against the Web Fetch API so no @vercel/node dependency is required;
 * Vercel's Node runtime provides Request/Response globals.
 */
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

declare const process: { env: Record<string, string | undefined> };

const bodySchema = z.object({
  prompt: z.string().min(1).max(4000),
  model: z.string().max(100).optional(),
});

const MAX_BODY = 16 * 1024;
const RATE_LIMIT = 20;
const WINDOW_MS = 60_000;

// Naive in-memory rate limit (per serverless instance).
const hits = new Map<string, { count: number; reset: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const rec = hits.get(ip);
  if (!rec || now > rec.reset) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  rec.count++;
  return rec.count > RATE_LIMIT;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "AI provider not configured on this deployment", code: "NO_PROVIDER" }, { status: 503 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) {
    return Response.json({ error: "Rate limit exceeded — try again in a minute." }, { status: 429 });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY) {
    return Response.json({ error: "Request too large" }, { status: 413 });
  }

  let parsed;
  try {
    parsed = bodySchema.parse(JSON.parse(raw));
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = parsed.model ?? "gemini-2.5-flash";
    const result = await ai.models.generateContent({
      model,
      contents: `You are a command-line teaching assistant. Answer concisely and safely. Never include secrets.\n\n${parsed.prompt}`,
    });
    return Response.json({ text: result.text ?? "" });
  } catch (err) {
    console.error("AI request failed:", err instanceof Error ? err.message : "unknown");
    return Response.json({ error: "AI provider request failed" }, { status: 502 });
  }
}
