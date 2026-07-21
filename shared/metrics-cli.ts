import * as readline from "readline";
import { estimateTokens, calcCost } from "./metrics-helper";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

console.log("Paste Port MCP JSON response (end with empty line):\n");

const lines: string[] = [];

rl.on("line", (line) => {
  if (line === "") {
    rl.close();
    return;
  }
  lines.push(line);
});

rl.on("close", () => {
  try {
    const json = JSON.parse(lines.join("\n"));
    const tokens = estimateTokens(json);
    const cost = calcCost(tokens);
    console.log(`\nTokens estimated: ${tokens}`);
    console.log(`Cost per query:   $${cost}`);
    console.log(`\nCopy these values into part-b-with-port/metrics.json`);
  } catch {
    console.error("Invalid JSON — paste the MCP response and try again.");
    process.exit(1);
  }
});
