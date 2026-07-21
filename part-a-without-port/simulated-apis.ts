import type {
  DependencyHealth,
  DeploymentRecord,
  ResourceQuotas,
  ServiceMetadata,
} from "../shared/types";

let apiCallCount = 0;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function trackCall(): void {
  apiCallCount += 1;
}

export function getApiCallCount(): number {
  return apiCallCount;
}

export function resetMetrics(): void {
  apiCallCount = 0;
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

export const githubApi = {
  async getService(name: string): Promise<ServiceMetadata> {
    trackCall();
    await delay(80 + Math.random() * 70);
    const service = SERVICES[name];
    if (!service) {
      throw new Error(`Service not found in GitHub: ${name}`);
    }
    return { ...service };
  },
};

export const dependencyScanner = {
  async analyze(repo: string): Promise<{ dependencies: string[] }> {
    trackCall();
    await delay(100 + Math.random() * 100);
    const deps = DEPENDENCY_MAP[repo];
    if (!deps) {
      throw new Error(`No dependency scan results for repo: ${repo}`);
    }
    return { dependencies: [...deps] };
  },
};

export const monitoringApi = {
  async getHealth(serviceName: string): Promise<DependencyHealth> {
    trackCall();
    await delay(50 + Math.random() * 80);
    const health = HEALTH_DATA[serviceName];
    if (!health) {
      throw new Error(`No monitoring data for: ${serviceName}`);
    }
    return { ...health };
  },
};

export const k8sApi = {
  async getQuotas(namespace: string): Promise<ResourceQuotas> {
    trackCall();
    await delay(60 + Math.random() * 90);
    const quotas = RESOURCE_DATA[namespace];
    if (!quotas) {
      throw new Error(`No K8s quotas for namespace: ${namespace}`);
    }
    return { ...quotas };
  },
};

export const ciCdApi = {
  async getDeploymentHistory(serviceId: string): Promise<DeploymentRecord> {
    trackCall();
    await delay(70 + Math.random() * 60);
    const history = DEPLOYMENT_DATA[serviceId];
    if (!history) {
      throw new Error(`No deployment history for: ${serviceId}`);
    }
    return { ...history };
  },
};
