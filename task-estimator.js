// Pure calculation helpers for tasks.html. No DOM access, so the same code
// runs in the browser and under `node --test`.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.TaskEstimator = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const USD_PER_CREDIT = 0.01;

  const PROVIDER_LABELS = {
    openai: 'OpenAI',
    anthropic: 'Anthropic',
    google: 'Google',
    microsoft: 'Microsoft',
    xai: 'xAI',
    moonshot: 'Moonshot AI',
  };

  // Providers in COPILOT_MODELS that are not GitHub Copilot pricing.
  const EXCLUDED_PROVIDERS = new Set(['cursor']);

  const PLANS = {
    business:   { label: 'Copilot Business (1,900 credits/user/month)',   creditsPerUser: 1900 },
    enterprise: { label: 'Copilot Enterprise (3,900 credits/user/month)', creditsPerUser: 3900 },
    access:     { label: 'Copilot access / no included credits',          creditsPerUser: 0 },
  };

  // Illustrative token profiles. These are editable starting points, not
  // measurements: real usage varies with codebase size, context, prompts,
  // tools, and how each model and agent behaves.
  const DEFAULT_TASKS = [
    { id: 'quick-question', name: 'Ask a quick question in Copilot Chat',     requests: 1,  promptTokens: 4000,   cachedPct: 0,  cacheWritePct: 0,  outputTokens: 400,  perMonth: 40 },
    { id: 'explain-file',   name: 'Explain an unfamiliar file',               requests: 1,  promptTokens: 12000,  cachedPct: 0,  cacheWritePct: 0,  outputTokens: 1000, perMonth: 15 },
    { id: 'write-tests',    name: 'Write unit tests for a module',            requests: 5,  promptTokens: 25000,  cachedPct: 60, cacheWritePct: 20, outputTokens: 2000, perMonth: 8 },
    { id: 'review-pr',      name: 'Review a pull request',                    requests: 3,  promptTokens: 35000,  cachedPct: 50, cacheWritePct: 30, outputTokens: 1500, perMonth: 10 },
    { id: 'agent-feature',  name: 'Multi-file change in agent mode',          requests: 20, promptTokens: 50000,  cachedPct: 80, cacheWritePct: 10, outputTokens: 1200, perMonth: 6 },
    { id: 'cloud-agent',    name: 'Issue to pull request with cloud agent',   requests: 40, promptTokens: 80000,  cachedPct: 85, cacheWritePct: 8,  outputTokens: 1000, perMonth: 4 },
    { id: 'large-refactor', name: 'Large-codebase refactor (long context)',   requests: 25, promptTokens: 300000, cachedPct: 85, cacheWritePct: 8,  outputTokens: 2000, perMonth: 1 },
  ];

  const DEFAULT_MODEL_IDS = ['gpt6luna', 'gpt61sol', 'sonnet55', 'opus55', 'gemini4carbon'];

  function rates(model) {
    return {
      input: model.input,
      cachedInput: model.cachedInput,
      cacheWrite: model.cacheWrite,
      output: model.output,
    };
  }

  // "GPT-6 Sol (≤272K)" -> 272000. Returns null when the label has no tier.
  function parseThreshold(label) {
    const m = /≤\s*([\d.]+)\s*K/i.exec(label || '');
    return m ? Math.round(Number(m[1]) * 1000) : null;
  }

  // Splits "Gemini 3.8 Flash ⚠ Promo through Dec 31, 2026" into a clean
  // name and an optional note, and drops "(≤272K)" / "(>272K)" tier markers.
  function splitLabel(label) {
    const [namePart, ...noteParts] = String(label).split('⚠');
    const name = namePart.replace(/\s*\((?:≤|>)[^)]*\)\s*/g, ' ').trim();
    const note = noteParts.join('⚠').trim();
    return { name, note };
  }

  // Groups the shared COPILOT_MODELS table into one entry per model, pairing
  // each standard tier (`id`) with its long-context tier (`id` + "lc").
  function buildModelFamilies(copilotModels) {
    const families = [];
    for (const [provider, models] of Object.entries(copilotModels || {})) {
      if (EXCLUDED_PROVIDERS.has(provider)) continue;
      const byId = new Map(models.map(m => [m.id, m]));
      for (const model of models) {
        if (model.id.endsWith('lc') && byId.has(model.id.slice(0, -2))) continue;
        const lc = byId.get(model.id + 'lc');
        const { name, note } = splitLabel(model.label);
        const threshold = lc ? parseThreshold(model.label) : null;
        families.push({
          id: model.id,
          provider,
          providerLabel: PROVIDER_LABELS[provider] || provider,
          name,
          note,
          standard: rates(model),
          longContext: lc && threshold ? rates(lc) : null,
          threshold: lc && threshold ? threshold : null,
        });
      }
    }
    return families;
  }

  function nonNegative(value) {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function normalizeTask(task) {
    const cachedPct = Math.min(100, nonNegative(task.cachedPct));
    const cacheWritePct = Math.min(100 - cachedPct, nonNegative(task.cacheWritePct));
    return {
      requests: nonNegative(task.requests),
      promptTokens: nonNegative(task.promptTokens),
      cachedPct,
      cacheWritePct,
      outputTokens: nonNegative(task.outputTokens),
      perMonth: nonNegative(task.perMonth),
    };
  }

  // Estimates one run of a task on one model. Each request's prompt is split
  // into regular input, cache reads, and cache writes. Models without a
  // published cache-write price bill those tokens at the regular input rate.
  // Long-context pricing applies when a request's prompt exceeds the model's
  // published threshold.
  function estimateTask(task, family) {
    const t = normalizeTask(task);
    const useLongContext = Boolean(family.longContext && family.threshold && t.promptTokens > family.threshold);
    const r = useLongContext ? family.longContext : family.standard;

    const cacheReadTokens = t.promptTokens * t.cachedPct / 100;
    const cacheWriteTokens = t.promptTokens * t.cacheWritePct / 100;
    const inputTokens = t.promptTokens - cacheReadTokens - cacheWriteTokens;
    const writeRate = r.cacheWrite !== undefined ? r.cacheWrite : r.input;

    const perRequestUsd = (
      inputTokens * r.input +
      cacheReadTokens * (r.cachedInput !== undefined ? r.cachedInput : r.input) +
      cacheWriteTokens * writeRate +
      t.outputTokens * r.output
    ) / 1e6;

    const usd = perRequestUsd * t.requests;
    return {
      usd,
      credits: usd / USD_PER_CREDIT,
      tier: useLongContext ? 'long' : 'standard',
      cacheWriteAtInputRate: t.cacheWritePct > 0 && r.cacheWrite === undefined,
    };
  }

  // Gross monthly consumption for a team, compared to the included pool.
  // The pool is shared with all other Copilot usage, so this is the most the
  // listed tasks alone would draw from it.
  function estimateMonthly(tasks, family, developers, planKey) {
    const devs = nonNegative(developers);
    const plan = PLANS[planKey] || PLANS.business;
    let creditsPerDev = 0;
    for (const task of tasks) {
      creditsPerDev += estimateTask(task, family).credits * normalizeTask(task).perMonth;
    }
    const grossCredits = creditsPerDev * devs;
    const includedCredits = plan.creditsPerUser * devs;
    const additionalCredits = Math.max(0, grossCredits - includedCredits);
    return {
      creditsPerDev,
      grossCredits,
      grossUsd: grossCredits * USD_PER_CREDIT,
      includedCredits,
      additionalCredits,
      additionalUsd: additionalCredits * USD_PER_CREDIT,
      poolSharePct: includedCredits > 0 ? (grossCredits / includedCredits) * 100 : null,
    };
  }

  return {
    USD_PER_CREDIT,
    PROVIDER_LABELS,
    PLANS,
    DEFAULT_TASKS,
    DEFAULT_MODEL_IDS,
    parseThreshold,
    splitLabel,
    buildModelFamilies,
    normalizeTask,
    estimateTask,
    estimateMonthly,
  };
});
