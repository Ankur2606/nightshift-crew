import { runAgent, tool, createProviderFromModel } from "@future-agi/omega-core";
const provider = createProviderFromModel("google:gemini-3.5-flash");
console.log("provider id:", provider.id);
const ping = tool({
  name: "ping",
  description: "Returns pong with the given token.",
  inputSchema: { token: "string" },
  execute: ({ token }) => ({ pong: token })
});
const result = await runAgent(
  { name: "Smoke", instructions: "Call ping with token 'alpha', then answer with its pong value only.", model: provider.id, tools: [ping] },
  "Go.",
  { providers: [provider] }
);
console.log("content:", result.content);
console.log("tools:", result.toolResults?.map(t => t.name));
console.log("usage:", JSON.stringify(result.usage));
