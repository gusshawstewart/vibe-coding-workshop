# AI Token Usage With & Without Port

**For:** Tech enablement attendees

**Outcome:** Leave with a **reusable demo** that shows Port’s Context Lake reducing token usage for agent workloads — fewer API calls, lower cost, clearer answers.

You can run the guided example in this repo, or invent your own. Either way, you need an **actual example** you can re-run and show.

---

## Choose a track

| Track | Best when | Start here |
|-------|-----------|------------|
| **1 — Guided example** | You want a finished path with hard numbers and a dashboard widget | [`SKILL.md`](SKILL.md) |
| **2 — Invent your own** | You have a scenario that fits your customers better | [Track 2 below](#track-2--invent-your-own) |

**Done looks like:** a before/after (or without Port / with Port) comparison where token or call reduction is visible — in the terminal, in chat, or on the **Vibe Coding Workshop** widget.

---

## Prerequisites

- Node.js 18+
- This repo open in [Cursor](https://cursor.com)
- A Port portal to use — pick one from the [workshop portals spreadsheet](https://docs.google.com/spreadsheets/d/1vsqc_TKyXVDJrMcUVbAy2f7Kod6iLCDS0egidj_r2Ec/edit?gid=0#gid=0)
- Port MCP connected and authenticated

### Port MCP (if not already set up)

Add to your Cursor MCP config (e.g. `mcp.json`):

```json
{
  "mcpServers": {
    "port-eu": {
      "url": "https://mcp.port.io/eu"
    }
  }
}
```

Authenticate when Cursor prompts you.

```bash
npm install
```

---

## Track 1 — Guided example

Answer the same question twice:

> Is `payment-api` ready to deploy to production?

1. **Without Port** — a local script calls several mock systems (~8 API calls)
2. **With Port** — Cursor queries your Port catalogue via MCP
3. **Compare** — push both runs’ metrics into Port and view them on a dashboard widget

Expected decision both times: **Not Ready** (dependency `notification-service` is degraded).

### Recommended (Cursor skill)

In Cursor, open [`SKILL.md`](SKILL.md) and ask:

> Follow SKILL.md end-to-end. Stop and report after each major step.

That walks through setup → Part A → Part B → push metrics → compare.

Use your name (or `demo`) when it asks for the metrics attendee.

### Manual path

1. **Setup (once)** → [`step-0-seed-port/SKILL.md`](step-0-seed-port/SKILL.md)  
   Exact values: [`step-0-seed-port/seed-reference.md`](step-0-seed-port/seed-reference.md)  
   Dashboard (admin, once): [`dashboard/DEPLOY.md`](dashboard/DEPLOY.md)

2. **Part A — Without Port**

```bash
npm run part-a
```

Push `part-a-without-port/metrics.json` to Port as a `workshopMetric` (`{name}-part-a`).

3. **Part B — With Port** → [`part-b-with-port/SKILL.md`](part-b-with-port/SKILL.md)

4. **Compare** — In Port, open **Vibe Coding Workshop**.

---

## Track 2 — Invent your own

Any agent decision where **fragmented tools vs Context Lake** is the story. Examples:

- Incident triage / blast radius
- “Who owns this service?”
- Compliance or scorecard readiness
- Deploy readiness for a service *you* care about
- Change-risk or dependency impact

### Success bar

1. Pick one decision question.
2. Answer it **without** Port (scattered APIs, docs, or mocks — count calls / estimate tokens).
3. Answer it **with** Port Context Lake (MCP or catalogue query — fewer calls / tokens).
4. Be ready to **show** the delta in shareback (rough numbers are fine).

**Fairness:** use the same decision criteria both times; only the context source should change.

You may reuse this workshop’s blueprints, your org’s live Port data, or a tiny custom seed. Pushing `workshopMetric` to the shared dashboard is optional.

---

## After the build: share & discuss

The session closes with short sharebacks and discussion — what you built, what surprised you, and how you’d reuse it with a customer.

Customer pitch deck (optional take-home): [`presenter/customer-slides.html`](presenter/customer-slides.html).

---

## Reusing the guided demo later

After setup is done once, re-run only Part A → Part B → push metrics → show the widget (see “Re-run” in [`SKILL.md`](SKILL.md)).

---

## Repo map

| Path | What it is |
|------|------------|
| `SKILL.md` | Track 1 Cursor walkthrough |
| `step-0-seed-port/` | Setup details + seed checklist |
| `part-a-without-port/` | Ready “without Port” agent (`npm run part-a`) |
| `part-b-with-port/` | Part B details (also covered in `SKILL.md`) |
| `dashboard/` | Comparison widget + deploy guide |
| `sample-results/` | Example metrics if you get stuck |
| `presenter/` | Session host materials + customer deck |
