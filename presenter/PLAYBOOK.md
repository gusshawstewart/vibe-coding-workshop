# Presenter playbook — AI Token Usage With & Without Port

**You are the session host.** Attendees use root `README.md` (track choice) + `SKILL.md` (guided example).

| Asset | When |
|-------|------|
| [`slides.html`](slides.html) | Open at start — internal enablement deck |
| [`analysis.md`](analysis.md) | Extra prose for Track 1 compare / sharebacks |
| [`facilitator-setup.md`](facilitator-setup.md) | Pre-flight / MCP / troubleshooting |
| [`customer-slides.html`](customer-slides.html) | Optional take-home / backup pitch — not the default close |

**Envelope:** ~90 minutes. Do not pad — early finish is fine.

---

## Before the room

- [ ] Port MCP works in your Cursor
- [ ] Dry-run: seed (or confirm) catalogue — `notification-service` = **degraded**
- [ ] Dashboard **Vibe Coding Workshop** exists (see `../dashboard/DEPLOY.md`)
- [ ] `npm run part-a` works from repo root
- [ ] Open `slides.html` in a browser; test ← →

---

## Session flow (~90 min envelope)

### 0:00–0:15 — Intro (slides)

Walk slides: title → outcomes → agenda → why customers care → fragmented context.

**Say:** Agents don’t just “use more tokens” when context is scattered — they spend tokens *orchestrating APIs* instead of *deciding*. Customers feel that as cost, latency, and wrong answers.

**Plant the outcome:** By the end you leave with an **actual demo** — ours or yours — that shows Context Lake cutting tokens.

Show the two tracks briefly (guided example vs invent your own). Same bar for both: a runnable without/with comparison you can show.

### 0:10–0:20 — Scenario + numbers (optional depth)

If the room needs a concrete proof point: `payment-api` scenario + benchmark table + scale value.

**Plant the trap (don’t spoil yet, Track 1 people):**  
“Something in this graph is unhealthy. Watch whether your agent notices.”

Skip or shorten if people are ready to build.

### 0:15–1:05 — Choose track + build (~40–50 min)

Attendees pick a track from root `README.md`.

**Track 1 — Guided:** Part A (`npm run part-a`) → Part B (Port MCP) → metrics → widget. Manual steps *or* ask Cursor to follow `SKILL.md` end-to-end — same finish line.

**Track 2 — Invent your own:** Own decision question; without Port vs with Port; rough call/token delta; ready to share.

You: roam. Fix MCP auth. For Track 1, confirm degraded notification health. For Track 2, help scope a fair comparison (same decision rules both sides).

**Gotcha (Track 1):** If seed is wrong, Part B looks “healthy” and the demo dies.

#### Track 1 checkpoints (while roaming)

**Part A** — `npm run part-a`

Point at the terminal: call count climbing (~8). Decision should be **Not Ready**.

**Gotcha to name:** GitHub and the scanner do **not** return health. If you only checked `payment-api`, you’d say Ready and fail.

Push metrics when ready (`demo-part-a` or `{name}-part-a`).

**Part B** — one Port MCP query → decide → `metrics.json` → upsert `…-part-b`.

**Say:** Same rules. Different context shape. Degraded `notification-service` should be obvious in the graph.

**Gotcha:** “One call” is the target — relation IDs-only responses may need a follow-up fetch; still nowhere near 8.

**Compare** — Open **Vibe Coding Workshop** widget. Use the Track 1 talk track below (or [`analysis.md`](analysis.md)).

### 1:05–1:25 — Share + discuss (~15–25 min)

Invite 2–4 short sharebacks (≈2 min each):

1. What question did you ask?
2. Without Port vs with Port — rough calls / tokens?
3. What would you reuse with a customer?

Then open discussion. Celebrate Track 2 ideas even when numbers are rough — the bar is an **actual example**, not a polished benchmark.

**Discussion prompts:**

- What surprised you (calls, tokens, or accuracy)?
- Where was the comparison unfair — and how would you fix it?
- When does Context Lake *not* help (live-only data, stale catalogue, missing relations)?
- Orchestration tokens vs decision tokens — which did you feel wasting?
- How would you tell this story in a customer meeting tomorrow?

If time remains: optional deep dives in [`challenges/`](challenges/), or a volunteer pitch with [`customer-slides.html`](customer-slides.html).

### Buffer / early finish

Leftover time is roam, MCP fixes, or stop. Do not invent filler to hit 90.

---

## Track 1 comparison talk track (read aloud when useful)

We asked the same question twice: **Is payment-api ready to deploy?**

**Without Port:** the agent rang four departments — GitHub, scanner, monitoring, K8s/CI. Fragments only. It had to stitch joins itself. That’s why you see ~8 calls and multi-hop tokens (response + orchestration per hop).

**With Port:** one Context Lake briefing via mirrors on `payment-api`. Dependencies and health arrive pre-joined. ~1 call, ~80% fewer tokens.

**Why accuracy jumps:** the trap is `notification-service` — degraded, error rate 0.08. Part A misses it unless you health-check every dependency. Part B shows it next to `payment-api`.

**Metaphor:** Without Port = phone calls to four departments. With Port = one unified briefing.

**Skills slide (optional beat after the Port picture):** Skills aren’t free. Tools + long skill ≈ **+18% cost** (checklist behaviour). Lake + short skill ≈ **80% cheaper** (routing tip). One line: *“A skill on messy tools can raise cost. A skill on Port mostly routes.”* Cite the research blog — not this workshop’s chars÷4 estimate.

**Customer lines:**

1. How many APIs does your agent call per decision?
2. What happens when a dependency is unhealthy?
3. What’s the token cost at your volume? (use illustrative $16K / $160K only with the asterisk)
4. Which models become viable when the task is ~360 tokens instead of ~1,800?

---

## Big gotchas (call these out)

| Gotcha | Why it matters |
|--------|----------------|
| **Degraded dependency trap** | `payment-api` looks fine; `notification-service` is not. Checking only the target = wrong “Ready”. |
| **GitHub / scanner ≠ health** | Part A must loop monitoring per dependency. |
| **Bad seed = bad demo** | Notification health must be `degraded` / errorRate `0.08`. |
| **Widget empty until upsert** | Metrics files alone don’t fill the dashboard — push `workshopMetric`. |
| **Sell the ratio, not exact tokens** | Live runs vary; story is ~8→1 calls and ~80%+ fewer tokens. Do not compare latency. |
| **Unfair comparisons** | Same decision criteria both times; only context source changes. |
| **Part B “one call”** | Aim for one MCP query; extra fetches for related entities are OK if still tiny vs Part A. |
| **Track 2 scope creep** | One decision question + visible delta beats a perfect multi-system rebuild. |

---

## Answer key (Track 1)

**Not Ready** — `notification-service` is degraded.

Headline numbers: 8→1 calls · ~2,700→~130 tokens (−95% live / cite blog ~80%) · same Not Ready decision.
