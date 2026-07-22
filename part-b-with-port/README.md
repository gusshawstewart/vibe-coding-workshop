# Part B — With Port

Same deploy-readiness question as Part A, answered via **Port MCP** and the Context Lake.

## What this shows

- Prefer **1 MCP query** for `payment-api` using Context Lake **mirrors** (not relation hydration)
- Lower tokens and clearer dependency health than Part A
- Decision: **Not Ready** — `notification-service` is degraded
- Do **not** compare latency (stubs vs live MCP)

## Prerequisites

- Step 0 complete (catalogue seeded) — see [`../step-0-seed-port/SKILL.md`](../step-0-seed-port/SKILL.md)
- Part A run first if you want a side-by-side comparison
- Port MCP authenticated in Cursor

## How to run

In Cursor, follow [`SKILL.md`](SKILL.md) in this folder, or use the full walkthrough:

→ [`../SKILL.md`](../SKILL.md) (Step 3)

Example prompt:

> Query Port for service `payment-api` including dependencies, health, resource usage, and deployment history. Return unified JSON. Decide Ready to Deploy or Not Ready (all deps healthy, error rate &lt; 0.05, CPU &lt; 80%, deploy success ≥ 0.90).

Then update `metrics.json` and push to Port.

## Push metrics to Port

> Using Port MCP `upsert_entity`, create a `workshopMetric` from `part-b-with-port/metrics.json`. Set `part` to `B`, `attendee` to your name (or `demo`), identifier `{your-name}-part-b`.

## Files

| File | Role |
|------|------|
| `SKILL.md` | Part B steps (query → metrics → push) |
| `agent.ts` | Example response shape (docs only — no `npm run part-b`) |
| `decision-logic.ts` | Optional helpers to map Port JSON and decide |
| `port-schema.yml` | Blueprint definitions used in setup |
| `metrics.json` | Last run metrics |

## Compare

Open Port → **Vibe Coding Workshop** to see Part A vs Part B on the widget.
