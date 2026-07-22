# Step 0 — Seed Your Port Catalogue

Before Part A or Part B, seed demo data in your Port org using MCP in Cursor. This is the **Context Lake** Part B will query.

## Prerequisites

1. Port MCP configured in Cursor (see root [`README.md`](../README.md))
2. Authenticate once per session when Cursor prompts you
3. This repo open in Cursor so the agent can read [`port-schema.yml`](../part-b-with-port/port-schema.yml) and [`seed-reference.md`](seed-reference.md)

## Step 0a: Create Blueprints

In Cursor Composer, run:

> Create the workshop blueprints in Port using MCP `upsert_blueprint`. Use the definitions in `part-b-with-port/port-schema.yml`: `service`, `serviceHealth`, `resourceUsage`, `deploymentHistory`, and `workshopMetric`. Include all relations **and mirror properties** on the `service` blueprint (mirrors enable one-call Part B).

Confirm in the Port portal (**Builder → Data model**) that all five blueprints exist.

## Step 0b: Seed Service Entities

Run:

> Using Port MCP `upsert_entity`, seed the workshop catalogue to match `part-a-without-port/simulated-apis.ts`. Create these services: `payment-api`, `auth-service`, `ledger-service`, `notification-service`. Create matching `serviceHealth`, `resourceUsage`, and `deploymentHistory` entities. Link them with relations: `payment-api` depends on the three other services. **notification-service must have status `degraded`** with errorRate 0.08.

Use [`seed-reference.md`](seed-reference.md) as a checklist while seeding.

## Step 0c: Verify the Graph

Run:

> Query Port for service `payment-api` including mirror properties (`health_status`, `dependency_health_statuses`, `cpu_*`, `deploy_success_rate`). Return the entity JSON.

**Success criteria:**

- One MCP response returns mirrors with full deploy-readiness context
- `dependency_health_statuses` includes **degraded**
- `cpu_allocated` / `deploy_success_rate` are populated

Open the Port portal and browse to `payment-api` to confirm entities and relations are visible.

## Step 0d: Deploy the Results Dashboard (once per org)

A Port admin uploads the comparison plugin and dashboard. See [`dashboard/DEPLOY.md`](../dashboard/DEPLOY.md).

In Cursor Composer (admin):

> Follow `dashboard/DEPLOY.md`: upload the plugin from `dashboard/plugin/index.html` via `upsert_plugin`, then create the `vibe-coding-workshop` dashboard page with the custom widget.

Non-admins: skip this step — an admin will share the dashboard URL.

## What You Just Built

| Blueprint | Purpose |
|-----------|---------|
| `service` | Service metadata + relations to health, resources, deployments |
| `serviceHealth` | Monitoring status per service |
| `resourceUsage` | K8s quotas and cost |
| `deploymentHistory` | CI/CD success rates |
| `workshopMetric` | Your Part A / Part B results (filled in later) |

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Blueprint already exists | `upsert_blueprint` merges — safe to re-run |
| Entity not found in Part B | Check identifier is exactly `payment-api` (case-sensitive) |
| Missing degraded dependency | Re-seed `notification-service` health with `status: degraded` |
| MCP auth fails | Re-run `mcp_auth` and confirm portal access |

## Next Step

Continue with the root playbook: [`SKILL.md`](../SKILL.md) (Part A → Part B → compare), or run `npm run part-a` then [`part-b-with-port/SKILL.md`](../part-b-with-port/SKILL.md).
