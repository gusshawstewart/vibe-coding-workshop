import type { RunMetrics } from "./types";

/** Rough token estimate: ~4 chars per token on serialised JSON payloads. */
export function estimateTokens(payload: unknown): number {
  const serialised = JSON.stringify(payload);
  return Math.ceil(serialised.length / 4);
}

/**
 * Per-hop orchestration overhead (tool schema + reasoning to pick/join the next call).
 * Approximates agent-loop cost the research blog measured — not just final payload size.
 */
export const ORCHESTRATION_TOKENS_PER_HOP = 160;

/** Tokens for one tool hop: response body + orchestration overhead. */
export function estimateHopTokens(payload: unknown): number {
  return estimateTokens(payload) + ORCHESTRATION_TOKENS_PER_HOP;
}

/** Sum multi-hop agent tokens (Part A style). */
export function estimateTokensFromHops(payloads: unknown[]): number {
  return payloads.reduce<number>((sum, p) => sum + estimateHopTokens(p), 0);
}

/** Claude Sonnet-ish blended rate for workshop comparison only. */
const COST_PER_1K_TOKENS_USD = 0.003;

export function calcCost(tokens: number): number {
  return Number(((tokens / 1000) * COST_PER_1K_TOKENS_USD).toFixed(4));
}

export function formatMetrics(metrics: RunMetrics): string {
  return [
    `Part ${metrics.part} — ${metrics.service_tested}`,
    `  API calls:    ${metrics.total_api_calls}`,
    `  Tokens:       ${metrics.tokens_estimated}`,
    `  Cost:         $${metrics.cost_per_query_usd}`,
    `  Accuracy:     ${metrics.accuracy_pct}%`,
    `  Notes:        ${metrics.notes}`,
  ].join("\n");
}

export function buildMetrics(
  part: "A" | "B",
  serviceName: string,
  apiCalls: number,
  tokensEstimated: number,
  accuracyPct: number,
  notes: string,
  attendee = "demo"
): RunMetrics {
  return {
    part,
    attendee,
    service_tested: serviceName,
    total_api_calls: apiCalls,
    tokens_estimated: tokensEstimated,
    cost_per_query_usd: calcCost(tokensEstimated),
    accuracy_pct: accuracyPct,
    notes,
  };
}
