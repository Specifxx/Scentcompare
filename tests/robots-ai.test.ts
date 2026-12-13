import test from "node:test";
import assert from "node:assert/strict";
import robots from "../src/app/robots";

// Owner, 2026-12-13: visitors from every AI assistant, not only ChatGPT. No AI answer engine's crawler is shut out of the whole
// site, Meta's (Meta AI, Muse) included; Bytespider stays blocked.
test("no AI answer engine's crawler is blocked from the whole site", () => {
  const rules = [robots().rules].flat();
  const blocked = rules.filter((r) => r.disallow === "/" || (Array.isArray(r.disallow) && r.disallow.includes("/"))).flatMap((r) => [r.userAgent].flat());
  for (const bot of ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended", "Googlebot", "Bingbot", "meta-externalagent", "Meta-ExternalAgent", "meta-externalfetcher"])
    assert.ok(!blocked.includes(bot), bot);
  assert.ok(blocked.includes("Bytespider"));
});

