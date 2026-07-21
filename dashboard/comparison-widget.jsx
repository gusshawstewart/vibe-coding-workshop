const { useState, useEffect } = React;

function MetricCard({ title, partClass, metrics }) {
  if (!metrics) return null;
  return (
    <div className={`metric-card ${partClass}`}>
      <h2>{title}</h2>
      <div className="metric-row">
        <span>API Calls</span>
        <span className="metric-value">{metrics.total_api_calls}</span>
      </div>
      <div className="metric-row">
        <span>Tokens</span>
        <span className="metric-value">{metrics.tokens_estimated.toLocaleString()}</span>
      </div>
      <div className="metric-row">
        <span>Latency</span>
        <span className="metric-value">{metrics.latency_ms}ms</span>
      </div>
      <div className="metric-row">
        <span>Cost / Query</span>
        <span className="metric-value">${metrics.cost_per_query_usd}</span>
      </div>
      <div className="metric-row">
        <span>Accuracy</span>
        <span className="metric-value">{metrics.accuracy_pct}%</span>
      </div>
      {metrics.notes && (
        <div className="notes-box">{metrics.notes}</div>
      )}
    </div>
  );
}

function BarChart({ partA, partB }) {
  const maxCalls = Math.max(partA.total_api_calls, partB.total_api_calls, 1);
  const maxTokens = Math.max(partA.tokens_estimated, partB.tokens_estimated, 1);

  return (
    <div className="chart-section">
      <h3>API Calls vs Tokens</h3>
      <div className="bar-chart">
        <div className="bar-row">
          <span className="bar-label">Part A calls</span>
          <div className="bar-track">
            <div
              className="bar-fill part-a"
              style={{ width: `${(partA.total_api_calls / maxCalls) * 100}%` }}
            />
          </div>
          <span className="bar-value">{partA.total_api_calls}</span>
        </div>
        <div className="bar-row">
          <span className="bar-label">Part B calls</span>
          <div className="bar-track">
            <div
              className="bar-fill part-b"
              style={{ width: `${(partB.total_api_calls / maxCalls) * 100}%` }}
            />
          </div>
          <span className="bar-value">{partB.total_api_calls}</span>
        </div>
        <div className="bar-row">
          <span className="bar-label">Part A tokens</span>
          <div className="bar-track">
            <div
              className="bar-fill part-a"
              style={{ width: `${(partA.tokens_estimated / maxTokens) * 100}%` }}
            />
          </div>
          <span className="bar-value">{partA.tokens_estimated}</span>
        </div>
        <div className="bar-row">
          <span className="bar-label">Part B tokens</span>
          <div className="bar-track">
            <div
              className="bar-fill part-b"
              style={{ width: `${(partB.tokens_estimated / maxTokens) * 100}%` }}
            />
          </div>
          <span className="bar-value">{partB.tokens_estimated}</span>
        </div>
      </div>
    </div>
  );
}

function SkillsParadox({ data }) {
  if (!data) return null;
  return (
    <div className="paradox-section">
      <h3>The Skills Paradox</h3>
      <div className="paradox-grid">
        <div className="paradox-card verbose">
          <h4>Detailed Skill ({data.detailed.tokens} tokens)</h4>
          <p>{data.detailed.description}</p>
          <p><strong>Latency:</strong> {data.detailed.latency_ms}ms</p>
        </div>
        <div className="paradox-card minimal">
          <h4>Minimal Skill ({data.minimal.tokens} tokens)</h4>
          <p>{data.minimal.description}</p>
          <p><strong>Latency:</strong> {data.minimal.latency_ms}ms</p>
        </div>
      </div>
    </div>
  );
}

function ComparisonWidget({ partA, partB, skillsParadox }) {
  if (!partA || !partB) {
    return <p>Loading metrics...</p>;
  }

  const tokenSavings = Math.round(
    ((partA.tokens_estimated - partB.tokens_estimated) / partA.tokens_estimated) * 100
  );
  const accuracyGain = partB.accuracy_pct - partA.accuracy_pct;

  return (
    <div>
      <div className="savings-banner">
        <div className="big">{tokenSavings}%</div>
        <p>token reduction · +{accuracyGain}% accuracy · {partA.total_api_calls}→{partB.total_api_calls} API calls</p>
      </div>

      <div className="comparison-grid">
        <MetricCard title="Part A — Without Port" partClass="part-a" metrics={partA} />
        <div className="vs-badge">vs</div>
        <MetricCard title="Part B — With Port" partClass="part-b" metrics={partB} />
      </div>

      <BarChart partA={partA} partB={partB} />
      <SkillsParadox data={skillsParadox} />
    </div>
  );
}

function App() {
  const [partA, setPartA] = useState(null);
  const [partB, setPartB] = useState(null);
  const [skillsParadox, setSkillsParadox] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch("../sample-results/part-a-example.json").then((r) => r.json()),
      fetch("../sample-results/part-b-example.json").then((r) => r.json()),
    ])
      .then(([a, b]) => {
        setPartA(a);
        setPartB(b);
      })
      .catch(() => {
        // Fallback inline data for file:// protocol
        setPartA({
          part: "A", service_tested: "payment-api", total_api_calls: 8,
          tokens_estimated: 1847, latency_ms: 1240, cost_per_query_usd: 0.0055,
          accuracy_pct: 72, notes: "Missed degraded notification-service dependency"
        });
        setPartB({
          part: "B", service_tested: "payment-api", total_api_calls: 1,
          tokens_estimated: 362, latency_ms: 180, cost_per_query_usd: 0.0011,
          accuracy_pct: 98, notes: "Pre-joined dependency health made degraded service obvious"
        });
      });

    setSkillsParadox({
      detailed: {
        tokens: 847,
        latency_ms: 4200,
        description: "Long skill with exhaustive step-by-step instructions for every edge case..."
      },
      minimal: {
        tokens: 42,
        latency_ms: 1100,
        description: "Query Port for payment-api with relations. Apply decision-logic.ts. Return Ready or Not Ready."
      }
    });
  }, []);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Vibe Coding Workshop — Results Comparison</h1>
        <p>Part A (Without Port) vs Part B (With Port MCP)</p>
      </header>
      <ComparisonWidget partA={partA} partB={partB} skillsParadox={skillsParadox} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
