/**
 * Part B: Agent With Port
 *
 * Run Part B in Cursor using Port MCP — see part-b-with-port/SKILL.md.
 * There is no npm run part-b; the demo is the live MCP query.
 *
 * Prompt:
 *   Query Port for service payment-api including mirror properties
 *   (health_status, dependency_health_statuses, cpu_*, deploy_success_rate).
 *   Prefer ONE list_entities call. Decide Ready to Deploy or Not Ready.
 *
 * Expected: Not Ready (notification-service is degraded).
 *
 * Preferred response shape (Context Lake mirrors on the service entity):
 *
 * {
 *   "identifier": "payment-api",
 *   "properties": {
 *     "name": "payment-api",
 *     "health_status": "healthy",
 *     "health_error_rate": 0.02,
 *     "dependency_names": ["auth-service", "ledger-service", "notification-service"],
 *     "dependency_health_statuses": ["healthy", "healthy", "degraded"],
 *     "dependency_error_rates": [0.001, 0.015, 0.08],
 *     "cpu_allocated": "512",
 *     "cpu_limit": "1000",
 *     "deploy_success_rate": 0.92
 *   }
 * }
 *
 * Use mapPortResponseToContext() + evaluateDeployReadiness() from decision-logic.ts.
 * Tokens: estimateTokens(mcpResponse) for the single call (no per-hop sum).
 * total_api_calls: 1
 */

export {};
