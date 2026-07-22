export interface ServiceMetadata {
  id: string;
  owner: string;
  repo: string;
  currentVersion: string;
  namespace: string;
  dependencies: string[];
}

export interface DependencyHealth {
  serviceName: string;
  lastIncidents: number;
  errorRate: number;
  latency: number;
  status: "healthy" | "degraded" | "critical";
}

export interface ResourceQuotas {
  cpuUsed: number;
  cpuLimit: number;
  memoryUsed: string;
  memoryLimit: string;
  estimatedMonthlyCost: number;
}

export interface DeploymentRecord {
  successRate: number;
  avgRollbackTime: number;
  lastDeployment: string;
}

export interface ServiceContext {
  serviceName: string;
  metadata: ServiceMetadata;
  dependencies: string[];
  dependencyHealth: DependencyHealth[];
  resources: ResourceQuotas;
  deployment: DeploymentRecord;
}

export type DeployDecision = "Ready to Deploy" | "Not Ready";

export interface RunMetrics {
  part: "A" | "B";
  attendee?: string;
  service_tested: string;
  total_api_calls: number;
  tokens_estimated: number;
  /** @deprecated Not used in comparison — stub vs live MCP latency is not comparable. */
  latency_ms?: number;
  cost_per_query_usd: number;
  accuracy_pct: number;
  notes: string;
}
