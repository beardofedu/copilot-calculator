# GitHub Copilot vs Anthropic — Cost Comparison Calculator

A single-page web calculator for estimating and comparing the monthly cost of **GitHub Copilot** against **Anthropic Claude.ai** (seat-based plan + optional API usage).

> **⚠️ Unofficial community tool.** This was put together quickly to answer a question I got the other day about how the two products compare on cost. It is not created, endorsed, or maintained by GitHub or Anthropic. Always verify against the official [GitHub Copilot billing docs](https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-copilot/about-billing-for-github-copilot) and [Anthropic pricing page](https://www.anthropic.com/pricing) before making any purchasing decisions.

---

## Purpose

The calculator is meant to give teams a rough, side-by-side monthly cost estimate when evaluating GitHub Copilot against Anthropic's Claude.ai plans. It accounts for seat costs, included AI credit pools, token-based API usage, vendor discounts, and overage — all in one place.

---

## How to use it

The site is static HTML and JavaScript with no dependencies, so it works on GitHub Pages or opened directly in a browser:

- `index.html` — monthly cost comparison between GitHub Copilot and Anthropic.
- `tasks.html` — task cost estimator (see below).
- `models.js` — shared GitHub Copilot per-token prices used by both pages.

### GitHub Copilot side

1. **Licenses & Seats** — enter the number of Business seats ($19/seat) and/or Enterprise seats ($39/seat). Each tier includes a monthly AI credit pool (1,900 credits for Business, 3,900 for Enterprise).
2. **Model Usage (Token-Based)** — add one row per model your team uses. Select the provider and model, then enter estimated monthly token volumes (input, cached input, cache write, output). Hover the ⓘ icon on any model row to see its per-million-token rates.
3. **Know Your AI Credit Usage? Enter Directly** — if you have credit consumption figures from your GitHub billing dashboard, you can enter them here instead of raw token counts.
4. **Vendor Discount** — optionally apply a percentage discount to seat costs and token rates.

### Anthropic Claude.ai side

1. **Licenses & Seats** — enter the number of users and select a plan (Free, Pro at $20/user, Max at $100/user, Ultra at $200/user, Team Standard at $25/user, or Team Premium at $125/user, all monthly prices).
2. **Purchased API Usage Credits** — Max and Ultra include per-user monthly API credits. Enter any separately purchased API usage-credit budget, either per user or as a whole-account total (toggle the checkbox). Included credits are applied first.
3. **Additional API Token Usage** — optionally add API token rows if your team also calls the Anthropic API directly. You can enter usage manually or enable **"Assume same usage as GitHub Copilot side"** to mirror the token volumes you entered on the Copilot side (mapped to equivalent Anthropic models by capability tier).
4. **Vendor Discount** — optionally apply a percentage discount to seat costs and token rates.

### Adding a third competitor

Use the **"Add a third competitor"** dropdown above the vendor cards to bring a third AI coding assistant into the comparison: **Cursor**, **Amazon Q Developer**, **Google Gemini Code Assist**, or **OpenAI ChatGPT**. Each option adds a seat-based pricing card (with optional model token usage where available) and a matching column in the results and side-by-side summary table. For competitors with model rows, enable **"Assume same usage as GitHub Copilot side"** to reuse Copilot token volumes with the competitor's closest model rates. Google and OpenAI API estimates use GitHub Copilot reference rates as an illustration, not those vendors' direct API prices. This does not represent Gemini Code Assist or ChatGPT workspace consumption. Select **None** to return to the original two-way comparison.

### Results

The **Monthly Cost Breakdown** section shows a full line-item breakdown for each side, a winner banner, and a side-by-side summary table with monthly and annual totals.

---

## Task cost estimator

`tasks.html` estimates how many AI credits common developer tasks consume on different Copilot models.

1. **Choose models to compare** — select any Copilot models. Long-context pricing is applied automatically when a request's prompt exceeds the model's published threshold.
2. **Describe the tasks** — start from illustrative presets (quick Chat question, explain a file, write tests, review a PR, agent-mode change, cloud agent issue-to-PR, long-context refactor) or add your own. Each task is a number of model requests with prompt tokens, cache read/write percentages, output tokens, and runs per developer per month. Presets are starting points, not measurements.
3. **Cost per task run** — AI credits and USD for each task on each selected model.
4. **Monthly projection** — gross usage for a team compared with the pooled Copilot Business or Enterprise allowance, plus estimated additional spend.

Run the estimator's tests with `node --test tests/`.

---

## Notes & limitations

- Code completions on GitHub Copilot are **unlimited** and do not consume AI credits — this calculator only covers token-based model usage and seat costs.
- The **"Assume same usage"** mirror mode on the Anthropic side maps Copilot model tiers to roughly equivalent Anthropic models. It is an illustrative estimate only — model quality, latency, context windows, and capabilities differ meaningfully.
- Claude Max and Ultra include monthly Claude Platform API credits ($100 and $200 per user, respectively); Free and Pro do not include a fixed API-token pool, and Team/other API usage is billed separately. API usage is billed at standard Anthropic rates.
- The optional third competitor (Cursor, Amazon Q Developer, Google Gemini Code Assist, or OpenAI ChatGPT) uses publicly listed seat pricing at the time it was added. Cursor model consumption is priced from Cursor's published model rates. Amazon Q Developer's published code-transformation allowance and per-line overage, Gemini Code Assist quotas, and ChatGPT workspace-credit terms are not modeled. Verify current pricing directly with each vendor before making purchasing decisions.

---

## Disclaimer

This tool is provided for **informational purposes only** and reflects a point-in-time snapshot of publicly available pricing. It is an independent community project and is **not affiliated with, endorsed by, or maintained by GitHub or Anthropic**. Pricing, plan features, and credit allocations are subject to change without notice.
