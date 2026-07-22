import type {
  DependencyHealth,
  DeploymentRecord,
  ResourceQuotas,
  ServiceMetadata,
} from "../shared/types";

let apiCallCount = 0;
const hopPayloads: unknown[] = [];

/** Demo-paced latency so presenters can narrate each hop (~250–450ms). */
function delay(ms?: number): Promise<void> {
  const wait = ms ?? 250 + Math.random() * 200;
  return new Promise((resolve) => setTimeout(resolve, wait));
}

function trackCall(payload: unknown): void {
  apiCallCount += 1;
  hopPayloads.push(payload);
}

export function getApiCallCount(): number {
  return apiCallCount;
}

/** Raw API envelopes from each hop — used for multi-hop token estimates. */
export function getHopPayloads(): unknown[] {
  return [...hopPayloads];
}

export function resetMetrics(): void {
  apiCallCount = 0;
  hopPayloads.length = 0;
}

const SERVICES: Record<string, ServiceMetadata> = {
  "payment-api": {
    id: "svc-payment-001",
    owner: "payments-team",
    repo: "org/payment-api",
    currentVersion: "2.4.1",
    namespace: "payments-prod",
    dependencies: [],
  },
  "auth-service": {
    id: "svc-auth-001",
    owner: "platform-team",
    repo: "org/auth-service",
    currentVersion: "1.8.0",
    namespace: "platform-prod",
    dependencies: [],
  },
  "ledger-service": {
    id: "svc-ledger-001",
    owner: "finance-team",
    repo: "org/ledger-service",
    currentVersion: "3.1.2",
    namespace: "finance-prod",
    dependencies: [],
  },
  "notification-service": {
    id: "svc-notify-001",
    owner: "comms-team",
    repo: "org/notification-service",
    currentVersion: "1.2.0",
    namespace: "comms-prod",
    dependencies: [],
  },
};

const DEPENDENCY_MAP: Record<string, string[]> = {
  "org/payment-api": ["auth-service", "ledger-service", "notification-service"],
  "org/auth-service": [],
  "org/ledger-service": ["auth-service"],
  "org/notification-service": [],
};

const HEALTH_DATA: Record<string, DependencyHealth> = {
  "payment-api": {
    serviceName: "payment-api",
    lastIncidents: 2,
    errorRate: 0.02,
    latency: 45,
    status: "healthy",
  },
  "auth-service": {
    serviceName: "auth-service",
    lastIncidents: 0,
    errorRate: 0.001,
    latency: 22,
    status: "healthy",
  },
  "ledger-service": {
    serviceName: "ledger-service",
    lastIncidents: 1,
    errorRate: 0.015,
    latency: 38,
    status: "healthy",
  },
  "notification-service": {
    serviceName: "notification-service",
    lastIncidents: 4,
    errorRate: 0.08,
    latency: 120,
    status: "degraded",
  },
};

const RESOURCE_DATA: Record<string, ResourceQuotas> = {
  "payments-prod": {
    cpuUsed: 512,
    cpuLimit: 1000,
    memoryUsed: "2Gi",
    memoryLimit: "4Gi",
    estimatedMonthlyCost: 240,
  },
  "platform-prod": {
    cpuUsed: 256,
    cpuLimit: 500,
    memoryUsed: "1Gi",
    memoryLimit: "2Gi",
    estimatedMonthlyCost: 120,
  },
};

const DEPLOYMENT_DATA: Record<string, DeploymentRecord> = {
  "svc-payment-001": {
    successRate: 0.92,
    avgRollbackTime: 15,
    lastDeployment: "2h ago",
  },
  "svc-auth-001": {
    successRate: 0.98,
    avgRollbackTime: 8,
    lastDeployment: "6h ago",
  },
  "svc-ledger-001": {
    successRate: 0.95,
    avgRollbackTime: 12,
    lastDeployment: "1d ago",
  },
  "svc-notify-001": {
    successRate: 0.88,
    avgRollbackTime: 20,
    lastDeployment: "4h ago",
  },
};

/** Verbose envelopes mimic real vendor APIs so hop tokens reflect orchestration cost. */
function githubEnvelope(service: ServiceMetadata) {
  return {
    apiVersion: "github.repos/v3",
    requestId: `gh-req-${service.id}-${Date.now()}`,
    rateLimit: { limit: 5000, remaining: 4871, reset: 1710000000 },
    repository: {
      full_name: service.repo,
      html_url: `https://github.com/${service.repo}`,
      default_branch: "main",
      visibility: "private",
      topics: ["payments", "typescript", "kubernetes"],
      custom_properties: {
        service_id: service.id,
        owner_team: service.owner,
        current_version: service.currentVersion,
        runtime_namespace: service.namespace,
        tier: "tier-1",
        oncall_rotation: `${service.owner}-rotation`,
      },
      languages: { TypeScript: 82.4, Go: 12.1, Shell: 5.5 },
      open_issues_count: 14,
      pushed_at: "2026-07-21T18:42:11Z",
    },
    catalog_hint: {
      note: "GitHub does not include runtime health or dependency SLO status",
      related_systems: ["dependency-scanner", "datadog", "kubernetes", "argocd"],
    },
  };
}

function scannerEnvelope(repo: string, dependencies: string[]) {
  return {
    apiVersion: "depscan/v2",
    scanId: `scan-${repo.replace("/", "-")}-${Date.now()}`,
    repository: repo,
    manifestFiles: ["package.json", "pnpm-lock.yaml", "Dockerfile"],
    transitiveCount: 412,
    dependencies: dependencies.map((name, i) => ({
      name,
      relationship: "runtime",
      confidence: 0.97 - i * 0.01,
      evidence: [`import from ${name}`, `helm chart values.${name}`],
      packageManagers: ["npm", "helm"],
    })),
    advisories: [],
    catalog_hint: {
      note: "Dependency graph only — no live health or error rates",
    },
  };
}

function monitoringEnvelope(health: DependencyHealth) {
  return {
    apiVersion: "datadog.metrics/v1",
    query: `avg:service.errors{service:${health.serviceName}}.as_rate()`,
    from: "now-7d",
    to: "now",
    series: [
      {
        metric: "service.error_rate",
        scope: `service:${health.serviceName}`,
        pointlist: [
          [Date.now() - 86400000, health.errorRate * 0.9],
          [Date.now(), health.errorRate],
        ],
        unit: [{ family: "percentage", name: "fraction", short_name: "frac" }],
      },
      {
        metric: "service.latency_p99",
        scope: `service:${health.serviceName}`,
        pointlist: [[Date.now(), health.latency]],
        unit: [{ family: "time", name: "millisecond", short_name: "ms" }],
      },
    ],
    monitors: [
      {
        name: `${health.serviceName} error budget`,
        status: health.status,
        incidents_7d: health.lastIncidents,
        thresholds: { warning: 0.03, critical: 0.05 },
      },
    ],
    tags: ["env:prod", `service:${health.serviceName}`, "team:auto"],
    catalog_hint: {
      note: "Per-service health only — caller must know which deps to query",
    },
  };
}

function k8sEnvelope(namespace: string, quotas: ResourceQuotas) {
  return {
    apiVersion: "metrics.k8s.io/v1beta1",
    kind: "ResourceQuotaList",
    metadata: { namespace, resourceVersion: "948221" },
    items: [
      {
        metadata: { name: `${namespace}-compute`, namespace },
        status: {
          hard: {
            "requests.cpu": String(quotas.cpuLimit),
            "requests.memory": quotas.memoryLimit,
          },
          used: {
            "requests.cpu": String(quotas.cpuUsed),
            "requests.memory": quotas.memoryUsed,
          },
        },
        cost_estimate: {
          currency: "USD",
          estimatedMonthlyCost: quotas.estimatedMonthlyCost,
          breakdown: { compute: quotas.estimatedMonthlyCost * 0.7, memory: quotas.estimatedMonthlyCost * 0.3 },
        },
      },
    ],
    catalog_hint: {
      note: "Namespace quotas only — no deploy success rate or dependency health",
    },
  };
}

function cicdEnvelope(serviceId: string, history: DeploymentRecord) {
  return {
    apiVersion: "argocd.deployments/v1",
    application: serviceId,
    history: {
      successRate: history.successRate,
      avgRollbackTimeMinutes: history.avgRollbackTime,
      lastDeployment: history.lastDeployment,
      recent: [
        { revision: "2.4.1", status: "Synced", at: "2h ago" },
        { revision: "2.4.0", status: "Synced", at: "1d ago" },
        { revision: "2.3.9", status: "Degraded", at: "3d ago", rollback: true },
      ],
    },
    sync_policy: { automated: true, prune: true, selfHeal: true },
    catalog_hint: {
      note: "CI/CD history only — does not know runtime dependency health",
    },
  };
}

export const githubApi = {
  async getService(name: string): Promise<ServiceMetadata> {
    const service = SERVICES[name];
    if (!service) {
      throw new Error(`Service not found in GitHub: ${name}`);
    }
    const payload = githubEnvelope(service);
    trackCall(payload);
    await delay();
    return { ...service };
  },
};

export const dependencyScanner = {
  async analyze(repo: string): Promise<{ dependencies: string[] }> {
    const deps = DEPENDENCY_MAP[repo];
    if (!deps) {
      throw new Error(`No dependency scan results for repo: ${repo}`);
    }
    const payload = scannerEnvelope(repo, deps);
    trackCall(payload);
    await delay();
    return { dependencies: [...deps] };
  },
};

export const monitoringApi = {
  async getHealth(serviceName: string): Promise<DependencyHealth> {
    const health = HEALTH_DATA[serviceName];
    if (!health) {
      throw new Error(`No monitoring data for: ${serviceName}`);
    }
    const payload = monitoringEnvelope(health);
    trackCall(payload);
    await delay();
    return { ...health };
  },
};

export const k8sApi = {
  async getQuotas(namespace: string): Promise<ResourceQuotas> {
    const quotas = RESOURCE_DATA[namespace];
    if (!quotas) {
      throw new Error(`No K8s quotas for namespace: ${namespace}`);
    }
    const payload = k8sEnvelope(namespace, quotas);
    trackCall(payload);
    await delay();
    return { ...quotas };
  },
};

export const ciCdApi = {
  async getDeploymentHistory(serviceId: string): Promise<DeploymentRecord> {
    const history = DEPLOYMENT_DATA[serviceId];
    if (!history) {
      throw new Error(`No deployment history for: ${serviceId}`);
    }
    const payload = cicdEnvelope(serviceId, history);
    trackCall(payload);
    await delay();
    return { ...history };
  },
};
