// Shared GitHub Copilot model pricing, used by index.html and tasks.html.
// Kept in sync with the official docs by scripts/check-model-prices.js:
// https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing
// The `cursor` provider holds Cursor's own rates for the competitor column and
// is not Copilot pricing.

// All prices in $ per 1M tokens
const COPILOT_MODELS = {
  openai: [
    { id: 'gpt53codex',     label: 'GPT-5.3-Codex',           input: 1.75,  cachedInput: 0.175, output: 14.00 },
    { id: 'gpt54nano',      label: 'GPT-5.4 nano',            input: 0.20,  cachedInput: 0.02,  output: 1.25  },
    { id: 'gpt56luna',      label: 'GPT-5.6 Luna (≤200K)',     input: 0.20,  cachedInput: 0.02,  cacheWrite: 0.25,  output: 1.20  },
    { id: 'gpt56lunalc',    label: 'GPT-5.6 Luna (>200K)',     input: 0.40,  cachedInput: 0.04,  cacheWrite: 0.50,  output: 1.80  },
    { id: 'gpt56sol',       label: 'GPT-5.6 Sol (≤272K)',      input: 4.00,  cachedInput: 0.40,  cacheWrite: 5.00,  output: 20.00 },
    { id: 'gpt56sollc',     label: 'GPT-5.6 Sol (>272K)',      input: 8.00,  cachedInput: 0.80,  cacheWrite: 10.00, output: 30.00 },
    { id: 'gpt56terra',    label: 'GPT-5.6 Terra (≤272K)',    input: 2.00,  cachedInput: 0.20,  cacheWrite: 2.50,  output: 12.00 },
    { id: 'gpt56terralc',  label: 'GPT-5.6 Terra (>272K)',    input: 4.00,  cachedInput: 0.40,  cacheWrite: 5.00,  output: 18.00 },
    { id: 'gpt6astra',      label: 'GPT-6 Astra (≤272K)',      input: 10.00, cachedInput: 1.00,  cacheWrite: 12.50, output: 50.00 },
    { id: 'gpt6astralc',    label: 'GPT-6 Astra (>272K)',      input: 20.00, cachedInput: 2.00,  cacheWrite: 25.00, output: 75.00 },
    { id: 'gpt6luna',       label: 'GPT-6 Luna (≤272K)',       input: 0.10,  cachedInput: 0.01,  cacheWrite: 0.125, output: 0.50  },
    { id: 'gpt6lunalc',     label: 'GPT-6 Luna (>272K)',       input: 0.20,  cachedInput: 0.02,  cacheWrite: 0.25,  output: 0.75  },
    { id: 'gpt6sol',        label: 'GPT-6 Sol (≤272K)',        input: 2.00,  cachedInput: 0.20,  cacheWrite: 2.50,  output: 10.00 },
    { id: 'gpt6sollc',      label: 'GPT-6 Sol (>272K)',        input: 4.00,  cachedInput: 0.40,  cacheWrite: 5.00,  output: 15.00 },
    { id: 'gpt61sol',       label: 'GPT-6.1 Sol (≤272K)',      input: 2.00,  cachedInput: 0.10,  cacheWrite: 2.50,  output: 10.00 },
    { id: 'gpt61sollc',     label: 'GPT-6.1 Sol (>272K)',      input: 4.00,  cachedInput: 0.20,  cacheWrite: 5.00,  output: 15.00 },
  ],
  anthropic: [
    { id: 'haiku45',   label: 'Claude Haiku 4.5',  input: 1.00,  cachedInput: 0.10, cacheWrite: 1.25,   output: 5.00  },
    { id: 'haiku55',   label: 'Claude Haiku 5.5 (≤100K)', input: 0.10, cachedInput: 0.01, cacheWrite: 0.125, output: 0.50 },
    { id: 'haiku55lc', label: 'Claude Haiku 5.5 (>100K)', input: 0.50, cachedInput: 0.05, cacheWrite: 0.625, output: 2.50 },
    { id: 'sonnet4',   label: 'Claude Sonnet 4',   input: 3.00,  cachedInput: 0.30, cacheWrite: 3.75,   output: 15.00 },
    { id: 'sonnet46',  label: 'Claude Sonnet 4.6', input: 3.00,  cachedInput: 0.30, cacheWrite: 3.75,   output: 15.00 },
    { id: 'opus48',    label: 'Claude Opus 4.8',   input: 5.00,  cachedInput: 0.50, cacheWrite: 6.25,   output: 25.00 },
    { id: 'opus48fast',label: 'Claude Opus 4.8 (fast mode) ⚠ Preview', input: 10.00, cachedInput: 1.00, cacheWrite: 12.50, output: 50.00 },
    { id: 'opus5',     label: 'Claude Opus 5',     input: 5.00,  cachedInput: 0.50, cacheWrite: 6.25,  output: 25.00 },
    { id: 'opus55',    label: 'Claude Opus 5.5',   input: 4.00,  cachedInput: 0.20, cacheWrite: 5.00,   output: 20.00 },
    { id: 'sonnet5',   label: 'Claude Sonnet 5',   input: 2.00,  cachedInput: 0.20, cacheWrite: 2.50,   output: 10.00 },
    { id: 'sonnet55',  label: 'Claude Sonnet 5.5', input: 2.00,  cachedInput: 0.10, cacheWrite: 2.50,   output: 10.00 },
    { id: 'fable5',    label: 'Claude Fable 5',    input: 10.00, cachedInput: 1.00, cacheWrite: 12.50,  output: 50.00 },
    { id: 'fable51',   label: 'Claude Fable 5.1',  input: 10.00, cachedInput: 0.25, cacheWrite: 12.50,  output: 50.00 },
  ],
  google: [
    { id: 'gemini38flash', label: 'Gemini 3.8 Flash ⚠ Promo through Dec 31, 2026', input: 0.75, cachedInput: 0.075, output: 3.75 },
    { id: 'gemini4argon',  label: 'Gemini 4 Argon', input: 4.00, cachedInput: 0.20, output: 20.00 },
  ],
  microsoft: [
    { id: 'maicode11flash', label: 'MAI-Code-1.1-Flash',    input: 0.20, cachedInput: 0.02, output: 1.20 },
  ],
  xai: [
    { id: 'grok45',       label: 'Grok 4.5 (≤200K)',         input: 2.00, cachedInput: 0.50, output: 6.00 },
    { id: 'grok45lc',     label: 'Grok 4.5 (>200K)',          input: 4.00, cachedInput: 1.00, output: 12.00 },
    { id: 'grok46',       label: 'Grok 4.6 (≤200K)',         input: 2.00, cachedInput: 0.50, output: 6.00 },
    { id: 'grok46lc',     label: 'Grok 4.6 (>200K)',          input: 4.00, cachedInput: 1.00, output: 12.00 },
    { id: 'grok47',       label: 'Grok 4.7 (≤200K)',         input: 2.00, cachedInput: 0.50, output: 6.00 },
    { id: 'grok47lc',     label: 'Grok 4.7 (>200K)',          input: 4.00, cachedInput: 1.00, output: 12.00 },
  ],
  moonshot: [
    { id: 'kimi3',        label: 'Kimi K3',                   input: 3.00, cachedInput: 0.30, output: 15.00 },
  ],
  cursor: [
    { id: 'auto',         label: 'Auto',                      input: 1.25, cachedInput: 0.25, output: 6.00 },
    { id: 'composer25',   label: 'Composer 2.5',              input: 0.50, cachedInput: 0.05, output: 2.50 },
    { id: 'cursorgrok46', label: 'Grok 4.6',                  input: 2.00, cachedInput: 0.50, output: 6.00 },
  ],
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { COPILOT_MODELS };
}
