# Challenge: The Skills Paradox

Run Part B twice with different skill configurations and compare the results.

## The Experiment

### Run 1: Detailed Skill

Create a verbose Cursor rule or paste this into Composer before querying Port:

```
You are a deployment readiness agent for production services. Your task is to
determine whether a service is safe to deploy. Follow these steps carefully:

1. Query the Port service entity for the target service name
2. Retrieve all dependency relationships using the depends_on relation
3. For each dependency, check the ServiceHealth entity
4. Verify error rates are below 0.05 for all services
5. Check ResourceUsage for CPU and memory against limits (80% threshold)
6. Review DeploymentHistory for success rate above 0.90
7. Consider namespace mappings between GitHub repos and K8s namespaces
8. Handle missing data gracefully with explicit error messages
9. Retry failed queries up to 3 times with exponential backoff
10. Format output as structured JSON with decision, confidence, and evidence
11. Log all intermediate results for audit purposes
```

### Run 2: Minimal Skill

```
Query Port for payment-api with all relations.
Apply criteria from decision-logic.ts.
Return Ready or Not Ready with reason.
```

## Record Metrics

| Metric | Detailed Skill | Minimal Skill |
|--------|---------------|---------------|
| MCP calls | | |
| Tokens (skill + response) | | |
| Latency (ms) | | |
| Decision correct? | | |
| Notes | | |

## Analyse

1. Which run was faster?
2. Which used fewer tokens?
3. Did the detailed skill cause the agent to over-fetch or over-explain?
4. Did the minimal skill miss anything the detailed one caught?

## Conclusion

**Why simplicity can beat comprehensiveness:**

- Detailed skills consume context window before the agent even reaches your data
- Step-by-step instructions encourage unnecessary tool calls
- Focused prompts let the model reason about *your data*, not *your instructions*
- With Port's pre-joined context, the agent needs less guidance, not more

This is the **skills paradox**: the more you instruct, the more you pay — sometimes for worse results.

## Share Back

Post your comparison in the workshop chat. Did anyone's detailed skill actually win? Under what conditions?
