/**
 * Facilitator-only reference: Port REST API approach.
 * NOT distributed to attendees — Part B uses Cursor Port MCP.
 *
 * Requires PORT_CLIENT_ID and PORT_CLIENT_SECRET in environment.
 */

const PORT_API_URL = process.env.PORT_API_URL ?? "https://api.port.io/v1";

async function getAccessToken(): Promise<string> {
  const clientId = process.env.PORT_CLIENT_ID;
  const clientSecret = process.env.PORT_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Set PORT_CLIENT_ID and PORT_CLIENT_SECRET");
  }

  const response = await fetch(`${PORT_API_URL}/auth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clientId, clientSecret }),
  });

  if (!response.ok) {
    throw new Error(`Auth failed: ${response.status}`);
  }

  const data = (await response.json()) as { accessToken: string };
  return data.accessToken;
}

export async function getServiceWithRelations(serviceName: string): Promise<unknown> {
  const token = await getAccessToken();

  const response = await fetch(`${PORT_API_URL}/blueprints/service/entities`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    // In practice, use Port search API with relation includes
    // This is a simplified facilitator reference
  });

  if (!response.ok) {
    throw new Error(`Query failed: ${response.status}`);
  }

  const entities = await response.json();
  return { serviceName, entities, note: "Filter for serviceName in facilitator setup" };
}

if (require.main === module) {
  getServiceWithRelations("payment-api")
    .then((result) => console.log(JSON.stringify(result, null, 2)))
    .catch((err: Error) => console.error(err.message));
}
