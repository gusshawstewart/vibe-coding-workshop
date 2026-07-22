# Optional — Build the Part A agent

> **Not required for demos.** The main path is `npm run part-a` with the finished agent. Use this only if you want to rebuild `agent.ts` from TODOs as a learning exercise.

## Overview

Build a deploy-readiness agent that decides whether `payment-api` is safe to release. Without Port, the agent calls four separate systems — GitHub, a dependency scanner, monitoring, and K8s/CI/CD — each returning a fragment.

Think of it as ringing four different departments and stitching the answers together yourself.

Code lives in [`../../part-a-without-port/`](../../part-a-without-port/).

## Step 1: Understand the APIs

Open [`../../part-a-without-port/simulated-apis.ts`](../../part-a-without-port/simulated-apis.ts). Four mock clients simulate real SDLC tooling:

### githubApi.getService(name)

Returns service metadata from your source control system.

```json
{
  "id": "svc-payment-001",
  "owner": "payments-team",
  "repo": "org/payment-api",
  "currentVersion": "2.4.1",
  "namespace": "payments-prod",
  "dependencies": []
}
```

Note: GitHub does **not** return dependency health — only metadata.

### dependencyScanner.analyze(repo)

Scans the repository for downstream dependencies.

```json
{
  "dependencies": ["auth-service", "ledger-service", "notification-service"]
}
```

### monitoringApi.getHealth(serviceName)

Returns observability data per service.

```json
{
  "serviceName": "auth-service",
  "lastIncidents": 0,
  "errorRate": 0.001,
  "latency": 22,
  "status": "healthy"
}
```

You must call this **once per dependency** — plus optionally for the target service itself.

### k8sApi.getQuotas(namespace)

Returns resource consumption for the deployment namespace.

```json
{
  "cpuUsed": 512,
  "cpuLimit": 1000,
  "memoryUsed": "2Gi",
  "memoryLimit": "4Gi",
  "estimatedMonthlyCost": 240
}
```

### ciCdApi.getDeploymentHistory(serviceId)

Returns recent deployment performance.

```json
{
  "successRate": 0.92,
  "avgRollbackTime": 15,
  "lastDeployment": "2h ago"
}
```

## Step 2: Scaffold the Agent

Open [`../../part-a-without-port/agent.ts`](../../part-a-without-port/agent.ts) and work through the TODOs (reset to scaffold first if the agent is already implemented):

1. Import the API clients and metric helpers
2. Accept `payment-api` as the service name (CLI arg)
3. Call `githubApi.getService()` — **call 1**
4. Call `dependencyScanner.analyze()` — **call 2**
5. Loop dependencies calling `monitoringApi.getHealth()` — **calls 3–5**
6. Call `k8sApi.getQuotas()` — **call 6**
7. Call `ciCdApi.getDeploymentHistory()` — **call 7**
8. Build a `ServiceContext` and call `evaluateDeployReadiness()`
9. Log metrics with `buildMetrics()` and `formatMetrics()`

Run with:

```bash
npm run part-a
# or: npx ts-node part-a-without-port/agent.ts payment-api
```

## Step 3: Make the Decision

Implement `evaluateDeployReadiness()` using these criteria:

| Check | Threshold |
|-------|-----------|
| Dependency health | All dependencies must be `healthy` |
| Error rate | Service error rate < 0.05 |
| CPU usage | < 80% of limit |
| Deployment success | success rate ≥ 0.90 |

Output either **"Ready to Deploy"** or **"Not Ready"** with a brief reason.

## Step 4: Capture Metrics

Record your results in [`../../part-a-without-port/metrics.json`](../../part-a-without-port/metrics.json):

| Field | What to record |
|-------|----------------|
| `total_api_calls` | From `getApiCallCount()` |
| `tokens_estimated` | Multi-hop: sum of each API envelope + orchestration overhead (`estimateTokensFromHops`) |
| `cost_per_query_usd` | From `buildMetrics()` |
| `cost_per_query_usd` | Calculated automatically |
| `accuracy_pct` | Did you catch the degraded `notification-service`? |
| `notes` | Where did the agent guess or miss context? |

## Step 5: Push Metrics to Port

Upsert your Part A results to the `workshopMetric` blueprint via MCP:

> Using Port MCP `upsert_entity`, create a `workshopMetric` entity from my `part-a-without-port/metrics.json`. Set `part` to `A`, `attendee` to my name, and identifier to `{my-name}-part-a`.

These entities power the [Port custom widget dashboard](../../dashboard/DEPLOY.md).

Main demo path (no build): [`../../SKILL.md`](../../SKILL.md).

## Key Observation

> How many calls did you need? Did the APIs give you all the context at once?

Most attendees need **7–8 calls** and still miss the degraded dependency if they forget to health-check every downstream service. Write down what you assumed versus what the data actually showed.
