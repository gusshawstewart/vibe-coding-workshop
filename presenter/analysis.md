# Workshop Results Analysis

*Facilitator script — suitable for reading aloud during the comparison segment.*

## The Setup

We asked the same question twice: **"Is payment-api ready to deploy to production?"**

In Part A, the agent rang four different departments — GitHub, a dependency scanner, monitoring, and K8s/CI/CD. Each returned a fragment. The agent had to stitch them together, guess at relationships, and hope nothing was missing.

In Part B, the agent received one unified briefing from Port. Same question, same decision logic — but the context arrived pre-joined.

At the end, attendees push their metrics to Port as `workshopMetric` entities and compare results on the **Vibe Coding Workshop** custom widget dashboard in the portal.

## The Numbers

| Metric | Part A (Without Port) | Part B (With Port) | Change |
|--------|----------------------|-------------------|--------|
| API calls | 8 | 1 | −87.5% |
| Tokens | 1,847 | 362 | **−80%** |
| Latency | 1,240ms | 180ms | −85% |
| Accuracy | 72% | 98% | +26pp |
| Cost per query | $0.0055 | $0.0011 | −80% |

## Why 80% Fewer Tokens?

In Part A, the agent serialised eight separate JSON payloads across multiple reasoning steps. Each API response added to the context window — metadata here, health there, quotas somewhere else. The model spent tokens on *orchestration*, not *reasoning*.

In Part B, one MCP response contained the service, its three dependencies, their health statuses, resource usage, and deployment history — already linked. The model went straight to the decision.

That's roughly 1,847 → 362 tokens. **An 80% reduction** for the same task.

## Why Accuracy Improved

The trap in this scenario is `notification-service`. It's a dependency of `payment-api`, and it's **degraded** — error rate 0.08, four incidents in seven days.

In Part A, most agents checked `payment-api`'s own health (healthy) and called it ready. They missed the dependency because:

- GitHub doesn't return health data
- The dependency scanner doesn't return health data
- You only discover the problem if you remember to health-check *every* dependency

In Part B, the Port graph shows `notification-service` with `status: degraded` right next to `payment-api` in the same response. No guessing. No missed relationships.

## The Metaphor

> Without Port, your agent is making phone calls to four different departments. With Port, it gets one unified briefing.

## Customer Talking Points

1. **"How many APIs does your agent call per decision?"** — Most teams don't know. This exercise makes it visible.
2. **"What happens when a dependency is unhealthy?"** — Without pre-joined context, agents miss it. With Port, it's obvious.
3. **"What's the token cost at scale?"** — 80% reduction × thousands of agent queries per day = significant savings.
4. **"Which models become viable?"** — At 360 tokens instead of 1,800, smaller models handle the task reliably.

## The Skills Paradox (Teaser)

If time allows, mention that a 42-token skill outperformed an 847-token skill in follow-up testing. More on that in `challenges/skills-paradox.md`.
