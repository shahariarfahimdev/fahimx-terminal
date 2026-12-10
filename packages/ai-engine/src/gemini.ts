import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { AICommandCard, RiskLevel } from "@fahimx/shared-types";
import { classifyCommand } from "@fahimx/safety-engine";
import { card, effectiveRisk, type AIProvider, type AIContext } from "./providers.js";

const commandCardSchema = z.object({
  command: z.string().min(1),
  explanation: z.string(),
  riskLevel: z.enum(["safe", "caution", "destructive", "critical"]).catch("caution"),
  prerequisites: z.array(z.string()).default([]),
  flags: z.array(z.object({ flag: z.string(), description: z.string() })).default([]),
  expectedOutput: z.string().optional(),
  possibleSideEffects: z.array(z.string()).default([]),
  alternatives: z.array(z.object({ command: z.string(), note: z.string() })).default([]),
  steps: z.array(z.object({
    stepNumber: z.number(),
    title: z.string(),
    command: z.string(),
    detail: z.string(),
    requiresConfirmation: z.boolean().default(true),
  })).default([]),
});

const PROMPT = `You are a command-line assistant inside FahimX Terminal.
Given a user request, respond with ONLY a JSON object matching this schema:
{command, explanation, riskLevel, prerequisites[], flags[{flag,description}], expectedOutput?, possibleSideEffects[], alternatives[{command,note}], steps[{stepNumber,title,command,detail,requiresConfirmation}]}
Rules:
- command must be valid for the user's OS and shell.
- Never include secrets, API keys, or credentials.
- riskLevel is your estimate; the app re-verifies it independently.
- Keep explanations beginner-friendly.`;

/**
 * Gemini provider. Designed to run SERVER-SIDE ONLY (Vercel API route or
 * Electron main process). The API key must come from environment — never
 * bundle it into the renderer.
 */
export function createGeminiProvider(apiKey: string, model = "gemini-2.5-flash"): AIProvider {
  const ai = new GoogleGenAI({ apiKey });

  async function ask(request: string, ctx: AIContext): Promise<AICommandCard | null> {
    const context = `OS: ${ctx.os ?? "unknown"} | Shell: ${ctx.shell ?? "unknown"} | cwd: ${ctx.cwd ?? "unknown"} | Level: ${ctx.experience ?? "unknown"}`;
    const res = await ai.models.generateContent({
      model,
      contents: `${PROMPT}\n\nContext: ${context}\n\nRequest: ${request}`,
      config: { responseMimeType: "application/json", temperature: 0.2 },
    });
    const text = res.text ?? "";
    try {
      const parsed = commandCardSchema.parse(JSON.parse(text));
      // Independent risk classification — never trust the model.
      const local = effectiveRisk(parsed.command, ctx.shell);
      // Step commands get classified too; force confirmation on risky steps.
      const localSteps = parsed.steps.map((s) => ({
        ...s,
        requiresConfirmation: s.requiresConfirmation || classifyCommand(s.command, ctx.shell).level !== "safe",
      }));
      const worst = [...parsed.steps.map((s) => classifyCommand(s.command, ctx.shell).level), local.level]
        .reduce<RiskLevel>((a, b) => (order(b) > order(a) ? b : a), "safe");
      return card({
        ...parsed,
        riskLevel: worst,
        steps: localSteps,
      });
    } catch {
      return null;
    }
  }

  return {
    id: "gemini",
    name: `Google Gemini (${model})`,
    implemented: true,
    requiresKey: true,
    generateCommand: ask,
    async explain(prompt, ctx) {
      const res = await ai.models.generateContent({
        model,
        contents: `Explain this command or error for a ${ctx?.experience ?? "beginner"} developer. Be concise.\n\n${prompt}`,
      });
      return res.text ?? "No response.";
    },
  };
}

function order(r: RiskLevel): number {
  return ["safe", "caution", "destructive", "critical"].indexOf(r);
}
