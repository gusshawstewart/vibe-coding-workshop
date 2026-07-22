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

/** Unified JSON assembled by the agent (legacy nested shape). */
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

/** Single Port entity with Context Lake mirrors (preferred — one MCP call). */
interface PortMirroredEntity {
  identifier?: string;
  title?: string;
  properties?: {
    name?: string;
    owner?: string;
    repository?: string;
    currentVersion?: string;
    namespace?: string;
    health_status?: string;
    health_error_rate?: number;
    dependency_names?: string | string[];
    dependency_health_statuses?: string | string[];
    dependency_error_rates?: number | number[];
    cpu_allocated?: string;
    cpu_limit?: string;
    deploy_success_rate?: number;
  };
}

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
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

function isMirroredEntity(data: unknown): data is PortMirroredEntity {
  if (!data || typeof data !== "object") return false;
  const props = (data as PortMirroredEntity).properties;
  return Boolean(
    props &&
      (props.health_status != null ||
        props.dependency_health_statuses != null ||
        props.deploy_success_rate != null)
  );
}

/**
 * Map a single Port entity (with mirrors) to ServiceContext.
 * This is the Context Lake path: one read, pre-joined fields.
 */
export function mapMirroredEntityToContext(entity: PortMirroredEntity): ServiceContext {
  const p = entity.properties ?? {};
  const serviceName = p.name ?? entity.identifier ?? "payment-api";
  const depNames = asArray(p.dependency_names);
  const depStatuses = asArray(p.dependency_health_statuses);
  const depRates = asArray(p.dependency_error_rates);

  const dependencyHealth: ServiceContext["dependencyHealth"] = depNames.map((name, i) => ({
    serviceName: name,
    lastIncidents: 0,
    errorRate: Number(depRates[i] ?? 0),
    latency: 0,
    status: (depStatuses[i] ?? "healthy") as "healthy" | "degraded" | "critical",
  }));

  dependencyHealth.push({
    serviceName,
    lastIncidents: 0,
    errorRate: Number(p.health_error_rate ?? 0),
    latency: 0,
    status: (p.health_status ?? "healthy") as "healthy" | "degraded" | "critical",
  });

  return {
    serviceName,
    metadata: {
      id: `svc-${serviceName}`,
      owner: p.owner ?? "",
      repo: p.repository ?? "",
      currentVersion: p.currentVersion ?? "",
      namespace: p.namespace ?? "",
      dependencies: depNames,
    },
    dependencies: depNames,
    dependencyHealth,
    resources: {
      cpuUsed: Number(p.cpu_allocated ?? 0),
      cpuLimit: Number(p.cpu_limit ?? 1),
      memoryUsed: "",
      memoryLimit: "",
      estimatedMonthlyCost: 0,
    },
    deployment: {
      successRate: Number(p.deploy_success_rate ?? 0),
      avgRollbackTime: 0,
      lastDeployment: "",
    },
  };
}

/**
 * Map a Port MCP unified response to ServiceContext.
 * Accepts either a mirrored entity or the legacy nested JSON shape.
 */
export function mapPortResponseToContext(portResponse: unknown): ServiceContext {
  if (isMirroredEntity(portResponse)) {
    return mapMirroredEntityToContext(portResponse);
  }

  // list_entities wraps results
  if (
    portResponse &&
    typeof portResponse === "object" &&
    Array.isArray((portResponse as { entities?: unknown[] }).entities) &&
    (portResponse as { entities: unknown[] }).entities[0]
  ) {
    const first = (portResponse as { entities: unknown[] }).entities[0];
    if (isMirroredEntity(first)) {
      return mapMirroredEntityToContext(first as PortMirroredEntity);
    }
  }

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
