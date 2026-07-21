# Part B — With Port (MCP)

Same deploy-readiness question as Part A, answered via **Port MCP**.

> Prefer the full walkthrough in [`../SKILL.md`](../SKILL.md). Use this file if you only need Part B.

## Prerequisites

- Step 0 complete ([`step-0-seed-port/SKILL.md`](../step-0-seed-port/SKILL.md))
- Part A already run (`npm run part-a`) so you have a baseline to compare
- Port MCP authenticated in Cursor

## 1. Query Port

In Cursor Composer:

> Query Port for service `payment-api` including dependencies, health, resource usage, and deployment history. Return unified JSON. Decide **Ready to Deploy** or **Not Ready** using: all dependencies healthy, service error rate &lt; 0.05, CPU &lt; 80% of limit, deployment success rate ≥ 0.90.

Target: **1 MCP tool invocation** (or as few as possible).

Expected: **Not Ready** — `notification-service` is degraded.

Optional helpers in this folder: [`decision-logic.ts`](decision-logic.ts), example shape in [`agent.ts`](agent.ts).

## 2. Capture metrics

Update [`metrics.json`](metrics.json):

| Field | Value |
|-------|--------|
| `total_api_calls` | MCP calls used (target: 1) |
| `tokens_estimated` | `npm run metrics` with pasted JSON, or estimate from response |
| `latency_ms` | Wall-clock for the Part B prompt |
| `cost_per_query_usd` | From metrics helper / calc |
| `accuracy_pct` | 100 if decision is Not Ready |
| `notes` | e.g. degraded dependency visible in one response |

## 3. Push metrics to Port

> Using Port MCP `upsert_entity`, create a `workshopMetric` from `part-b-with-port/metrics.json`. Set `part` to `B`, `attendee` to `demo`, identifier `demo-part-b`.

(Use your name instead of `demo` in a multi-attendee session.)

## 4. Compare

Open the **Vibe Coding Workshop** dashboard in Port. See [`dashboard/DEPLOY.md`](../dashboard/DEPLOY.md).

## Lazy path

Ask Cursor to do steps 1–3 in one go after Part A metrics exist:

> Run Part B for payment-api via Port MCP, write part-b-with-port/metrics.json, and upsert workshopMetric demo-part-b. Also upsert demo-part-a from part-a-without-port/metrics.json if not already in Port.
