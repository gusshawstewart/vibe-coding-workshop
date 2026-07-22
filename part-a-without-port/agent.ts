// Part A: Agent Without Port
// Without Port, your agent is making phone calls to 4 different departments.

import type { DeployDecision, ServiceContext } from "../shared/types";
import {
  buildMetrics,
  estimateTokensFromHops,
  formatMetrics,
} from "../shared/metrics-helper";
import {
  ciCdApi,
  dependencyScanner,
  getApiCallCount,
  getHopPayloads,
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

function logHop(system: string, detail: string): void {
  const n = getApiCallCount() + 1;
  console.log(`  [${n}] ${system.padEnd(14)} ${detail}`);
}

async function runAgent(serviceName: string): Promise<void> {
  resetMetrics();

  console.log(`\n🤖 Deploy Readiness Agent (Part A — Without Port)`);
  console.log(`   Service: ${serviceName}`);
  console.log(`   Stitching 4 systems — watch the hops:\n`);

  logHop("GitHub", `getService(${serviceName})`);
  const metadata = await githubApi.getService(serviceName);
  console.log(`       → owner=${metadata.owner}  repo=${metadata.repo}\n`);

  logHop("Scanner", `analyze(${metadata.repo})`);
  const { dependencies } = await dependencyScanner.analyze(metadata.repo);
  console.log(`       → deps: ${dependencies.join(", ")}\n`);

  // Sequential on purpose so the room sees call count climb (and the trap).
  const dependencyHealth = [];
  for (const dep of dependencies) {
    logHop("Monitoring", `getHealth(${dep})`);
    const health = await monitoringApi.getHealth(dep);
    const flag = health.status !== "healthy" ? "  ← trap" : "";
    console.log(
      `       → status=${health.status}  errorRate=${health.errorRate}${flag}\n`
    );
    dependencyHealth.push(health);
  }

  logHop("Monitoring", `getHealth(${serviceName})`);
  const serviceHealth = await monitoringApi.getHealth(serviceName);
  console.log(
    `       → status=${serviceHealth.status}  errorRate=${serviceHealth.errorRate}\n`
  );

  logHop("K8s", `getQuotas(${metadata.namespace})`);
  const resources = await k8sApi.getQuotas(metadata.namespace);
  const cpuPct = Math.round((resources.cpuUsed / resources.cpuLimit) * 100);
  console.log(`       → CPU ${resources.cpuUsed}/${resources.cpuLimit} (${cpuPct}%)\n`);

  logHop("CI/CD", `getDeploymentHistory(${metadata.id})`);
  const deployment = await ciCdApi.getDeploymentHistory(metadata.id);
  console.log(`       → successRate=${deployment.successRate}\n`);

  const context: ServiceContext = {
    serviceName,
    metadata,
    dependencies,
    dependencyHealth: [...dependencyHealth, serviceHealth],
    resources,
    deployment,
  };

  const decision = evaluateDeployReadiness(context);
  const tokensEstimated = estimateTokensFromHops(getHopPayloads());
  const accuracyPct = decision === "Not Ready" ? 100 : 0;
  const metrics = buildMetrics(
    "A",
    serviceName,
    getApiCallCount(),
    tokensEstimated,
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
