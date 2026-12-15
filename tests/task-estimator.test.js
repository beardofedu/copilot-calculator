const test = require('node:test');
const assert = require('node:assert/strict');
const { COPILOT_MODELS } = require('../models.js');
const est = require('../task-estimator.js');

const families = est.buildModelFamilies(COPILOT_MODELS);
const byId = id => families.find(f => f.id === id);

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected)), `${actual} !== ${expected}`);

const family = (overrides = {}) => ({
  id: 'test',
  standard: { input: 2, cachedInput: 0.1, cacheWrite: 2.5, output: 10 },
  longContext: { input: 4, cachedInput: 0.2, cacheWrite: 5, output: 15 },
  threshold: 272000,
  ...overrides,
});

test('groups long-context tiers with their base model and excludes non-Copilot providers', () => {
  const sol = byId('gpt61sol');
  assert.equal(sol.name, 'GPT-6.1 Sol');
  assert.equal(sol.threshold, 272000);
  assert.ok(sol.longContext);
  assert.equal(byId('gpt61sollc'), undefined);
  assert.equal(byId('haiku55').threshold, 100000);
  assert.ok(!families.some(f => f.provider === 'cursor'));
  for (const id of est.DEFAULT_MODEL_IDS) assert.ok(byId(id), `default model ${id} missing`);
});

test('keeps label notes separate from the model name', () => {
  assert.deepEqual(est.splitLabel('Gemini 3.8 Flash ⚠ Promo through Dec 31, 2026'), {
    name: 'Gemini 3.8 Flash',
    note: 'Promo through Dec 31, 2026',
  });
});

test('prices input, cache reads, cache writes and output separately', () => {
  const task = { requests: 2, promptTokens: 100000, cachedPct: 50, cacheWritePct: 10, outputTokens: 1000 };
  // Per request: 40K input * $2 + 50K read * $0.10 + 10K write * $2.50 + 1K output * $10 = $0.12
  const result = est.estimateTask(task, family());
  close(result.usd, 0.24);
  close(result.credits, 24);
  assert.equal(result.tier, 'standard');
});

test('applies long-context rates only above the threshold', () => {
  const task = { requests: 1, promptTokens: 272000, cachedPct: 0, cacheWritePct: 0, outputTokens: 0 };
  assert.equal(est.estimateTask(task, family()).tier, 'standard');
  const long = est.estimateTask({ ...task, promptTokens: 300000 }, family());
  assert.equal(long.tier, 'long');
  close(long.usd, 300000 * 4 / 1e6);
});

test('bills cache writes at the input rate when no cache-write price is published', () => {
  const noWrite = family({ standard: { input: 3, cachedInput: 0.3, output: 15 }, longContext: null, threshold: null });
  const result = est.estimateTask({ requests: 1, promptTokens: 1000000, cachedPct: 0, cacheWritePct: 100, outputTokens: 0 }, noWrite);
  close(result.usd, 3);
  assert.equal(result.cacheWriteAtInputRate, true);
});

test('caps cache percentages so prompt tokens are never double counted', () => {
  const t = est.normalizeTask({ requests: 1, promptTokens: 1000, cachedPct: 80, cacheWritePct: 50, outputTokens: 0 });
  assert.equal(t.cacheWritePct, 20);
  assert.equal(est.normalizeTask({ requests: -1, promptTokens: 'abc' }).requests, 0);
});

test('compares monthly gross usage with the pooled plan allowance', () => {
  const task = { requests: 1, promptTokens: 1000000, cachedPct: 0, cacheWritePct: 0, outputTokens: 0, perMonth: 10 };
  // 1M input tokens * $2 = $2 = 200 credits per run; 10 runs = 2,000 credits per developer.
  const standardOnly = family({ longContext: null, threshold: null });
  const business = est.estimateMonthly([task], standardOnly, 3, 'business');
  close(business.grossCredits, 6000);
  close(business.includedCredits, 5700);
  close(business.additionalCredits, 300);
  close(business.additionalUsd, 3);

  const enterprise = est.estimateMonthly([task], standardOnly, 3, 'enterprise');
  close(enterprise.additionalCredits, 0);

  const access = est.estimateMonthly([task], standardOnly, 3, 'access');
  close(access.additionalUsd, 60);
  assert.equal(access.poolSharePct, null);
});
