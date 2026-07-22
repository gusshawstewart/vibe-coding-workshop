# Facilitator Setup

Session host notes. Attendees follow the root [`README.md`](../README.md).

## Default flow

1. Attendees follow [`step-0-seed-port/SKILL.md`](../step-0-seed-port/SKILL.md) (or use a shared pre-seeded org).
2. Part A: `npm run part-a`
3. Part B: [`part-b-with-port/SKILL.md`](../part-b-with-port/SKILL.md)
4. Push `workshopMetric` entities; open the comparison dashboard

Playbook: [`SKILL.md`](../SKILL.md). Optional build lab: [`optional/build-part-a-agent.md`](optional/build-part-a-agent.md).

## Pre-flight checklist

- [ ] Fresh portals listed in the [workshop portals spreadsheet](https://docs.google.com/spreadsheets/d/1vsqc_TKyXVDJrMcUVbAy2f7Kod6iLCDS0egidj_r2Ec/edit?gid=0#gid=0)
- [ ] Port MCP configured in Cursor
- [ ] Part B dry-run — one MCP query returns the full service graph
- [ ] Plugin + dashboard created ([`dashboard/DEPLOY.md`](../dashboard/DEPLOY.md))
- [ ] Optional: demo metrics from [`sample-results/`](../sample-results/)
- [ ] [`slides.html`](slides.html) opens locally

### Optional: pre-seed a shared org

- [ ] Blueprints from [`part-b-with-port/port-schema.yml`](../part-b-with-port/port-schema.yml)
- [ ] Entities from [`step-0-seed-port/seed-reference.md`](../step-0-seed-port/seed-reference.md)

## Answer key

**Not Ready** — `notification-service` is degraded.

## Cursor MCP configuration

```json
{
  "mcpServers": {
    "port-eu": {
      "url": "https://mcp.port.io/eu"
    }
  }
}
```

## Deploy the dashboard

See [`dashboard/DEPLOY.md`](../dashboard/DEPLOY.md).

## Dry-run Part B

> Query Port for service `payment-api` including dependencies, health, resource usage, and deployment history. Return unified JSON.

## Optional: programmatic reference

[`reference/port-api-example.ts`](reference/port-api-example.ts)

## Troubleshooting

| Issue | Fix |
|-------|-----|
| MCP auth fails | Re-authenticate |
| Empty entities | Check blueprint identifier (case-sensitive) |
| Missing relations | Re-seed using `seed-reference.md` |
| Dashboard empty | Upsert `workshopMetric`; see `sample-results/` |
| Part A fails | Confirm `npm run part-a`; use `sample-results/part-a-example.json` |
