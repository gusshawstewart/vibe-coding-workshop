# AI Token Usage With & Without Port

> **Track 1 — Guided example.** This skill walks the `payment-api` comparison end-to-end. For Track 2 (invent your own scenario), see root [`README.md`](README.md).

End-to-end skill for Cursor. Execute the sections **in order**. Stop after each major section and report what succeeded before continuing.

**Purpose:** Show that Port’s Context Lake uses fewer AI tokens than stitching fragmented APIs for the same agent decision.

**Question (same both times):** Is `payment-api` ready to deploy?

**Answer key:** **Not Ready** — dependency `notification-service` is **degraded** (errorRate `0.08`).

**Attendee name for metrics:** use `demo` unless the user gives another name. Identifiers: `{name}-part-a` and `{name}-part-b`.

---

## Prerequisites

1. Confirm Port MCP is available; authenticate (`mcp_auth`) if needed.
2. Run `npm install` in the repo root if `node_modules` is missing.
3. Read exact seed values from `step-0-seed-port/seed-reference.md` and blueprint shapes from `part-b-with-port/port-schema.yml`.

---

## Step 1 — Setup Port (once)

Skip blueprint/entity seeding if `payment-api` already exists with a degraded `notification-service`. Still verify the graph.

### 1a. Blueprints

Using Port MCP `upsert_blueprint`, create or update:

- `serviceHealth`, `resourceUsage`, `deploymentHistory`, `workshopMetric` first
- then `service` (with relations: `depends_on` → service many; `has_health` → serviceHealth; `uses_resources` → resourceUsage; `has_deployment_record` → deploymentHistory)

Use definitions in `part-b-with-port/port-schema.yml`. Upsert is safe to re-run.

### 1b. Seed entities

Using Port MCP `upsert_entity` and **exact values** from `step-0-seed-port/seed-reference.md`:

1. Health entities: `health-payment-api`, `health-auth-service`, `health-ledger-service`, `health-notification-service`  
   - **notification-service must be `status: degraded`, `errorRate: 0.08`**
2. `resources-payment-api` (resourceUsage)
3. `deployment-payment-api` (deploymentHistory)
4. Services: `auth-service`, `notification-service`, `ledger-service` (depends_on auth-service), then `payment-api`  
   - Link `has_health`, and on payment-api also `depends_on` (all three), `uses_resources`, `has_deployment_record`

### 1c. Verify

Query Port for `payment-api` including dependencies and related health/resources/deployment. Confirm `notification-service` is degraded.

**Report:** blueprints OK, entities seeded, degraded dependency confirmed.

### 1d. Dashboard (once per org; needs admin)

If plugin `vibe-coding-comparison` or page `vibe-coding-workshop` is missing:

1. `upsert_plugin` — identifier `vibe-coding-comparison`, title `Workshop Results Comparison`, HTML from `dashboard/plugin/index.html` (inline HTML if `htmlPath` fails), params `metricsBlueprint` (string, required) and `attendee` (string, optional).
2. Create dashboard page `vibe-coding-workshop` (org visibility). If `custom-widget` fails inside `upsert_dashboard_page`, create a markdown widget first, then `upsert_widget` for the custom widget with `pluginId: vibe-coding-comparison` and `paramValues.metricsBlueprint = workshopMetric`. See `dashboard/DEPLOY.md`.

Non-admins: skip if the page already exists.

**Report:** dashboard ready or skipped.

---

## Step 2 — Part A (Without Port)

1. Run in the repo root:

```bash
npm run part-a
```

2. Expect ~**8** API calls and decision **Not Ready**. Metrics are written to `part-a-without-port/metrics.json`.
3. Set `attendee` in that file if missing (default `demo`).
4. Using Port MCP `upsert_entity`, upsert blueprint `workshopMetric`:
   - identifier: `{name}-part-a` (e.g. `demo-part-a`)
   - properties from `part-a-without-port/metrics.json` plus `part: "A"` and `attendee`

**Report:** decision, API call count, metrics pushed.

---

## Step 3 — Part B (With Port)

1. Using Port MCP, query service `payment-api` including dependencies, health, resource usage, and deployment history. Prefer **one** tool call (or as few as possible). Assemble a unified JSON view if relations return identifiers only — fetch related health/resources/deployment as needed, still minimizing calls.
2. Decide **Ready to Deploy** or **Not Ready** with the same rules as Part A:
   - All dependencies must be `healthy`
   - Service error rate &lt; 0.05
   - CPU usage &lt; 80% of limit
   - Deployment success rate ≥ 0.90
3. Expected: **Not Ready** because `notification-service` is degraded.
4. Write `part-b-with-port/metrics.json`:
   - `part`: `"B"`
   - `attendee`: same as Part A
   - `service_tested`: `"payment-api"`
   - `total_api_calls`: MCP invocations used for this step (target `1`)
   - `tokens_estimated`: estimate from response JSON (~chars/4) or `npm run metrics`
   - `latency_ms`: approximate wall-clock for this step
   - `cost_per_query_usd`: `(tokens/1000)*0.003` rounded to 4 decimals
   - `accuracy_pct`: `100` if Not Ready, else `0`
   - `notes`: short note that pre-joined dependency health made the degraded service obvious
5. Upsert `workshopMetric` identifier `{name}-part-b` from that file (`part: "B"`).

Optional helpers: `part-b-with-port/decision-logic.ts`.

**Report:** decision, MCP call count, metrics pushed.

---

## Step 4 — Compare

1. Confirm both `{name}-part-a` and `{name}-part-b` exist via Port MCP (`list_entities` on `workshopMetric`).
2. Tell the user to open Port → **Vibe Coding Workshop** and refresh the widget.
3. Summarize the comparison: Part A calls/tokens vs Part B; highlight fewer calls and lower tokens with Port.

Local fallback: `dashboard/index.html` (uses `sample-results/` if live metrics are empty).

**Report:** both metrics visible in Port; remind user to open the dashboard.

---

## Re-run / customer demo (setup already done)

1. `npm run part-a` → upsert `{name}-part-a`
2. Part B MCP query + decide → write metrics → upsert `{name}-part-b`
3. Open **Vibe Coding Workshop**

Do not recreate blueprints unless something is missing.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| MCP not connected | Re-authenticate Port MCP |
| Missing degraded dep | Re-upsert notification health from `seed-reference.md` |
| Part A fails | Ensure `npm install`; agent lives in `part-a-without-port/agent.ts` |
| Dashboard empty | Confirm `workshopMetric` upserts; check plugin `vibe-coding-comparison` |
| `htmlPath` ENOENT on plugin | Pass plugin HTML inline from `dashboard/plugin/index.html` |

---

## Talking points (for the human)

- Without Port ≈ many calls across disconnected systems  
- With Port ≈ one Context Lake briefing  
- Same decision logic; cost and clarity change  
- Aim for far fewer API calls and ~80% fewer tokens on Part B  
