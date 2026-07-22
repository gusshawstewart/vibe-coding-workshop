# Part A — Without Port

Local deploy-readiness check **without** Port: the agent calls several mock systems and stitches the results.

## What this shows

- ~**8 API calls** across mock GitHub, dependency scanner, monitoring, K8s, and CI/CD
- Higher multi-hop token estimate than Part B (response bodies + orchestration per call)
- Decision: **Not Ready** if you health-check dependencies (`notification-service` is degraded)

## How to run

From the repo root:

```bash
npm install
npm run part-a
```

Metrics are written to `metrics.json`.

## Push metrics to Port

After a successful run, upsert a `workshopMetric` entity (Cursor + Port MCP), for example:

> Using Port MCP `upsert_entity`, create a `workshopMetric` from `part-a-without-port/metrics.json`. Set `part` to `A`, `attendee` to your name (or `demo`), identifier `{your-name}-part-a`.

## Files

| File | Role |
|------|------|
| `agent.ts` | Ready agent — run via `npm run part-a` |
| `simulated-apis.ts` | Mock SDLC APIs |
| `metrics.json` | Last run metrics |

## Next

Continue with [Part B](../part-b-with-port/README.md), or follow the full walkthrough in [`../SKILL.md`](../SKILL.md).
