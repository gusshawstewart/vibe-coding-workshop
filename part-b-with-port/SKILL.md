# Part B — With Port (MCP)

Same deploy-readiness question as Part A, answered via **Port MCP**.

> Prefer the full walkthrough in [`../SKILL.md`](../SKILL.md). Use this file if you only need Part B.

## Prerequisites

- Step 0 complete ([`step-0-seed-port/SKILL.md`](../step-0-seed-port/SKILL.md)) with **service mirror properties** from [`port-schema.yml`](port-schema.yml)
- Part A already run (`npm run part-a`) so you have a baseline to compare
- Port MCP authenticated in Cursor

## 1. Query Port (exactly one MCP call)

In Cursor Composer:

> Query Port for service `payment-api` including mirror properties: `health_status`, `health_error_rate`, `dependency_names`, `dependency_health_statuses`, `dependency_error_rates`, `cpu_allocated`, `cpu_limit`, `deploy_success_rate`. Use a single `list_entities` call. Decide **Ready to Deploy** or **Not Ready** using: all dependencies healthy, service error rate &lt; 0.05, CPU &lt; 80% of limit, deployment success rate ≥ 0.90.

**Target: 1 MCP tool invocation.** Mirrors are the Context Lake shortcut — do not hydrate relations separately.

Expected: **Not Ready** — a dependency status is `degraded`.

Optional helpers: [`decision-logic.ts`](decision-logic.ts), example shape in [`agent.ts`](agent.ts).

## 2. Capture metrics

Update [`metrics.json`](metrics.json):

| Field | Value |
|-------|--------|
| `total_api_calls` | `1` |
| `tokens_estimated` | `estimateTokens(mcpResponse)` or `npm run metrics` (single response) |
| `cost_per_query_usd` | From metrics helper |
| `accuracy_pct` | 100 if decision is Not Ready |
| `notes` | e.g. mirrors made degraded dependency obvious |

Do **not** record or compare latency (stub vs live MCP is not fair).

## 3. Push metrics to Port

> Using Port MCP `upsert_entity`, create a `workshopMetric` from `part-b-with-port/metrics.json`. Set `part` to `B`, `attendee` to `demo`, identifier `demo-part-b`.

(Use your name instead of `demo` in a multi-attendee session.)

## 4. Compare

Open the **Vibe Coding Workshop** dashboard in Port. See [`dashboard/DEPLOY.md`](../dashboard/DEPLOY.md).

## Lazy path

Ask Cursor to do steps 1–3 in one go after Part A metrics exist:

> Run Part B for payment-api via **one** Port MCP query on mirrors, write part-b-with-port/metrics.json, and upsert workshopMetric demo-part-b. Also upsert demo-part-a from part-a-without-port/metrics.json if not already in Port.
