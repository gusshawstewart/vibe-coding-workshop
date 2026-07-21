# Challenge: Optimise the Part B Agent

You've seen the difference between Part A and Part B. Now push Part B further.

## The Brief

Reduce tokens and latency even more while maintaining (or improving) accuracy.

## Hints

### 1. Cache Service Data

If you query the same service multiple times in a session, cache the Port response. When would caching help? When would it hurt?

### 2. Query Only Critical Dependencies

The Port schema has `required: boolean` on dependencies. What if you only health-check `required: true` dependencies?

```
Query Port for payment-api.
Only include health for required dependencies.
```

Does accuracy drop? Do tokens decrease further?

### 3. Narrow the Response

Instead of requesting all relations, request only what the decision logic needs:

```
Query Port for payment-api: dependencies with health status and deployment success rate only.
```

Compare token count to the full relation query.

### 4. Batch Decisions

What if you need to check five services, not one? Design a single Port query that evaluates deploy-readiness for multiple services.

## Record Your Optimisation

| Version | MCP Calls | Tokens | Latency | Accuracy | Notes |
|---------|-----------|--------|---------|----------|-------|
| Baseline (Part B) | 1 | 362 | 180ms | 98% | |
| Optimised v1 | | | | | |
| Optimised v2 | | | | | |

## Discussion Questions

- At what point does optimisation sacrifice accuracy?
- Which optimisations would you recommend to a customer?
- How does Port's graph model make these optimisations possible?

## Parking Lot

If the workshop finishes early, demo your best optimisation to the group.
