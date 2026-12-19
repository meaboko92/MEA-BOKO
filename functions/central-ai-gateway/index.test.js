import test from "node:test";
import assert from "node:assert/strict";
import { handleRequest } from "./index.js";

const env = { CENTRAL_AI_API_TOKEN: "test-token" };
const request = (path, options = {}) => new Request("https://gateway.example" + path, options);
const auth = { authorization: "Bearer test-token", "content-type": "application/json" };

test("health is public and reports liveness", async () => {
  const response = await handleRequest(request("/health"), {});
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, "ok");
});

test("protected routes reject missing credentials", async () => {
  const response = await handleRequest(request("/v1/agents"), env);
  assert.equal(response.status, 401);
});

test("agent catalog is authenticated", async () => {
  const response = await handleRequest(request("/v1/agents", { headers: auth }), env);
  assert.equal(response.status, 200);
  assert.ok((await response.json()).agents.some((agent) => agent.id === "trade"));
});

test("dispatch validates the agent and message", async () => {
  const response = await handleRequest(request("/v1/dispatch", {
    method: "POST", headers: auth, body: JSON.stringify({ agent: "unknown", message: "Hello" }),
  }), env);
  assert.equal(response.status, 400);
});

test("dispatch does not pretend an unconfigured provider is available", async () => {
  const response = await handleRequest(request("/v1/dispatch", {
    method: "POST", headers: auth, body: JSON.stringify({ agent: "general", message: "Hello" }),
  }), env);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, "ai_provider_not_configured");
});

test("browser origins are deny-by-default", async () => {
  const response = await handleRequest(request("/v1/agents", {
    headers: { ...auth, Origin: "https://untrusted.example" },
  }), { ...env, CENTRAL_AI_ALLOWED_ORIGINS: "https://app.example" });
  assert.equal(response.status, 403);
});
