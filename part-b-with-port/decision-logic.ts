import type { DeployDecision, ServiceContext } from "../shared/types";

/**
 * Deployment readiness criteria (same as Part A):
 * - All required dependencies must be healthy (not degraded or critical)
 * - Service error rate < 0.05
 * - CPU usage < 80% of limit
 * - Deployment success rate >= 0.90
 */
export function evaluateDeployReadiness(context: ServiceContext): DeployDecision {
  const unhealthyDeps = context.dependencyHealth.filter(
    (h) => h.serviceName !== context.serviceName && h.status !== "healthy"
  );
  if (unhealthyDeps.length > 0) {
    return "Not Ready";
  }

  const serviceHealth = context.dependencyHealth.find(
    (h) => h.serviceName === context.serviceName
  );
  if (serviceHealth && serviceHealth.errorRate >= 0.05) {
    return "Not Ready";
  }

  const cpuPct = (context.resources.cpuUsed / context.resources.cpuLimit) * 100;
  if (cpuPct >= 80) {
    return "Not Ready";
  }

  if (context.deployment.successRate < 0.9) {
    return "Not Ready";
  }

  return "Ready to Deploy";
}

interface PortDependency {
  serviceName?: string;
  name?: string;
  health?: {
    status?: string;
    errorRate?: number;
    lastIncidents?: number;
    incidents_7d?: number;
    latency?: number;
    latencyMs?: number;
  };
}

interface PortUnifiedResponse {
  service?: {
    name?: string;
    owner?: string;
    repository?: string;
    repo?: string;
    currentVersion?: string;
    namespace?: string;
  };
  dependencies?: PortDependency[];
  health?: {
    status?: string;
    errorRate?: number;
    lastIncidents?: number;
    incidents_7d?: number;
    latency?: number;
    latencyMs?: number;
  };
  resource_usage?: {
    cpuAllocated?: string;
    cpuLimit?: string;
    memoryAllocated?: string;
    memoryLimit?: string;
    estimatedMonthlyCost?: number;
  };
  deployment_history?: {
    successRate?: number;
    avgRollbackTimeMin?: number;
    lastDeployment?: string;
  };
}

function mapHealth(
  serviceName: string,
  health?: PortDependency["health"]
): ServiceContext["dependencyHealth"][number] {
  return {
    serviceName,
    lastIncidents: health?.lastIncidents ?? health?.incidents_7d ?? 0,
    errorRate: health?.errorRate ?? 0,
    latency: health?.latency ?? health?.latencyMs ?? 0,
    status: (health?.status ?? "healthy") as "healthy" | "degraded" | "critical",
  };
}

/**
 * Map a Port MCP unified response to ServiceContext.
 */
export function mapPortResponseToContext(portResponse: unknown): ServiceContext {
  const data = portResponse as PortUnifiedResponse;
  const service = data.service ?? {};
  const serviceName = service.name ?? "payment-api";

  const dependencyHealth: ServiceContext["dependencyHealth"] = (data.dependencies ?? []).map(
    (dep) => mapHealth(dep.serviceName ?? dep.name ?? "unknown", dep.health)
  );

  if (data.health) {
    dependencyHealth.push(mapHealth(serviceName, data.health));
  }

  const resources = data.resource_usage ?? {};
  const deployment = data.deployment_history ?? {};

  return {
    serviceName,
    metadata: {
      id: `svc-${serviceName}`,
      owner: service.owner ?? "",
      repo: service.repository ?? service.repo ?? "",
      currentVersion: service.currentVersion ?? "",
      namespace: service.namespace ?? "",
      dependencies: (data.dependencies ?? []).map(
        (d) => d.serviceName ?? d.name ?? ""
      ),
    },
    dependencies: (data.dependencies ?? []).map((d) => d.serviceName ?? d.name ?? ""),
    dependencyHealth,
    resources: {
      cpuUsed: Number(resources.cpuAllocated ?? 0),
      cpuLimit: Number(resources.cpuLimit ?? 1),
      memoryUsed: resources.memoryAllocated ?? "",
      memoryLimit: resources.memoryLimit ?? "",
      estimatedMonthlyCost: resources.estimatedMonthlyCost ?? 0,
    },
    deployment: {
      successRate: deployment.successRate ?? 0,
      avgRollbackTime: deployment.avgRollbackTimeMin ?? 0,
      lastDeployment: deployment.lastDeployment ?? "",
    },
  };
}
