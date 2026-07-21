# Seed Reference — Entity Checklist

Mirror of [`simulated-apis.ts`](../part-a-without-port/simulated-apis.ts). Use while seeding via MCP `upsert_entity`.

## Services

### payment-api

| Property | Value |
|----------|-------|
| name | `payment-api` |
| owner | `payments-team` |
| repository | `org/payment-api` |
| currentVersion | `2.4.1` |
| namespace | `payments-prod` |

**Relations:** `depends_on` → auth-service, ledger-service, notification-service

### auth-service

| Property | Value |
|----------|-------|
| name | `auth-service` |
| owner | `platform-team` |
| repository | `org/auth-service` |
| currentVersion | `1.8.0` |
| namespace | `platform-prod` |

### ledger-service

| Property | Value |
|----------|-------|
| name | `ledger-service` |
| owner | `finance-team` |
| repository | `org/ledger-service` |
| currentVersion | `3.1.2` |
| namespace | `finance-prod` |

**Relations:** `depends_on` → auth-service

### notification-service

| Property | Value |
|----------|-------|
| name | `notification-service` |
| owner | `comms-team` |
| repository | `org/notification-service` |
| currentVersion | `1.2.0` |
| namespace | `comms-prod` |

## Health Records

| serviceName | incidents_7d | errorRate | latencyMs | status |
|-------------|--------------|-----------|-----------|--------|
| payment-api | 2 | 0.02 | 45 | healthy |
| auth-service | 0 | 0.001 | 22 | healthy |
| ledger-service | 1 | 0.015 | 38 | healthy |
| **notification-service** | **4** | **0.08** | **120** | **degraded** |

## Resource Usage

### payment-api (payments-prod)

| Property | Value |
|----------|-------|
| cpuAllocated | `512` |
| cpuLimit | `1000` |
| memoryAllocated | `2Gi` |
| memoryLimit | `4Gi` |
| estimatedMonthlyCost | 240 |

## Deployment History

### payment-api

| Property | Value |
|----------|-------|
| successRate | 0.92 |
| avgRollbackTimeMin | 15 |
| lastDeployment | `2h ago` |

## Answer Key

**Expected deploy decision: Not Ready** — `notification-service` dependency is degraded.
