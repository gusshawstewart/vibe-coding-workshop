import type { RunMetrics } from "./types";

/** Rough token estimate: ~4 chars per token on serialised JSON payloads. */
export function estimateTokens(payload: unknown): number {
  const serialised = JSON.stringify(payload);
  return Math.ceil(serialised.length / 4);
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
    `  Latency:      ${metrics.latency_ms}ms`,
    `  Cost:         $${metrics.cost_per_query_usd}`,
    `  Accuracy:     ${metrics.accuracy_pct}%`,
    `  Notes:        ${metrics.notes}`,
  ].join("\n");
}

export function buildMetrics(
  part: "A" | "B",
  serviceName: string,
  apiCalls: number,
  payload: unknown,
  latencyMs: number,
  accuracyPct: number,
  notes: string
): RunMetrics {
  const tokens = estimateTokens(payload);
  return {
    part,
    service_tested: serviceName,
    total_api_calls: apiCalls,
    tokens_estimated: tokens,
    latency_ms: latencyMs,
    cost_per_query_usd: calcCost(tokens),
    accuracy_pct: accuracyPct,
    notes,
  };
}
