import type { AICommandCard, RiskLevel, ShellKind } from "@fahimx/shared-types";
import { classifyCommand } from "@fahimx/safety-engine";

export type AIProviderId = "gemini" | "openai" | "anthropic" | "ollama" | "offline";

export interface AIProvider {
  id: AIProviderId;
  name: string;
  implemented: boolean;
  requiresKey: boolean;
  generateCommand(request: string, context: AIContext): Promise<AICommandCard | null>;
  explain(prompt: string, context?: AIContext): Promise<string>;
}

export interface AIContext {
  os?: string;
  shell?: ShellKind;
  cwd?: string;
  experience?: string;
}

export function card(partial: Partial<AICommandCard> & { command: string; explanation: string }): AICommandCard {
  return {
    riskLevel: "caution",
    prerequisites: [],
    flags: [],
    possibleSideEffects: [],
    alternatives: [],
    steps: [],
    ...partial,
  };
}

/**
 * Deterministic local risk floor. AI-suggested commands are always re-classified
 * by the safety engine — the model's own riskLevel is never trusted.
 */
export function effectiveRisk(command: string, shell?: ShellKind): { level: RiskLevel; reasons: string[] } {
  return classifyCommand(command, shell);
}
