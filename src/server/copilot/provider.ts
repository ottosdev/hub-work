import type { CopilotCard } from "@/lib/types";

export interface CopilotTools {
  createTask(input: { title: string; due: string | null; boardKey?: string; priority?: number }): Promise<CopilotCard>;
  readSummary(): Promise<string>;
}
export interface CopilotResult { reply: string; card?: CopilotCard; /** tokens reais do provedor; sem isso, estima-se por caracteres */ usage?: { tokensIn: number; tokensOut: number } }
export interface CopilotProvider {
  readonly model: string;
  respond(message: string, tools: CopilotTools): Promise<CopilotResult>;
}
