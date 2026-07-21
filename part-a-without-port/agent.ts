// Part A: Agent Without Port
// Without Port, your agent is making phone calls to 4 different departments.

import type { DeployDecision, ServiceContext } from "../shared/types";
import { buildMetrics, formatMetrics } from "../shared/metrics-helper";
import {
  ciCdApi,
  dependencyScanner,
  getApiCallCount,
  githubApi,
  k8sApi,
  monitoringApi,
  resetMetrics,
} from "./simulated-apis";

/**
 * Deployment readiness criteria (implement during the workshop):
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

async function runAgent(serviceName: string): Promise<void> {
  const startTime = Date.now();
  resetMetrics();

  console.log(`\n🤖 Deploy Readiness Agent (Part A — Without Port)`);
  console.log(`   Service: ${serviceName}\n`);

  const metadata = await githubApi.getService(serviceName);
  const { dependencies } = await dependencyScanner.analyze(metadata.repo);

  const dependencyHealth = await Promise.all(
    dependencies.map((dep) => monitoringApi.getHealth(dep))
  );
  const serviceHealth = await monitoringApi.getHealth(serviceName);

  const resources = await k8sApi.getQuotas(metadata.namespace);
  const deployment = await ciCdApi.getDeploymentHistory(metadata.id);

  const context: ServiceContext = {
    serviceName,
    metadata,
    dependencies,
    dependencyHealth: [...dependencyHealth, serviceHealth],
    resources,
    deployment,
  };

  const decision = evaluateDeployReadiness(context);
  const latencyMs = Date.now() - startTime;

  const combinedPayload = { context, decision };
  const accuracyPct = decision === "Not Ready" ? 100 : 0;
  const metrics = buildMetrics(
    "A",
    serviceName,
    getApiCallCount(),
    combinedPayload,
    latencyMs,
    accuracyPct,
    decision === "Not Ready"
      ? "Caught degraded notification-service after health-checking all dependencies across 4 systems."
      : "Missed degraded notification-service — only checked target service health directly."
  );

  console.log(`Decision: ${decision}\n`);
  console.log(formatMetrics(metrics));

  const fs = await import("fs");
  const path = await import("path");
  const metricsPath = path.join(__dirname, "metrics.json");
  fs.writeFileSync(metricsPath, JSON.stringify(metrics, null, 2) + "\n");
  console.log(`\nMetrics written to ${metricsPath}`);
}

const serviceName = process.argv[2] ?? "payment-api";
runAgent(serviceName).catch((err: Error) => {
  console.error("Agent failed:", err.message);
  process.exit(1);
});
