const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

function calculate({ plan = '100', users = 1, usage = 50, purchased = 0, wholeAccount = false, mirror = false, seatDiscount = 0, tokenDiscount = 0 } = {}) {
  const elements = {};
  const element = id => elements[id] ||= {
    value: '', checked: false, textContent: '', innerHTML: '', children: [],
    addEventListener() {},
    append(child) { this.children.push(child); },
    replaceChildren(...children) { this.children = children; },
  };
  const document = { getElementById: element, createElement: () => element(Symbol()) };
  Object.entries({
    antSeatPlan: plan, antSeatUsers: users, antIncludedCredits: purchased,
    antSeatDiscount: seatDiscount, antTokenDiscount: tokenDiscount,
  }).forEach(([id, value]) => { element(id).value = String(value); });
  element('antCreditsWholeAccount').checked = wholeAccount;
  element('antMirrorEnabled').checked = mirror;
  element('antDiscountEnabled').checked = seatDiscount > 0 || tokenDiscount > 0;
  const html = readFileSync(require.resolve('../index.html'), 'utf8');
  const script = html.match(/<script>\s*([\s\S]*?)<\/script>/i)[1].replace(/\ninit\(\);\s*$/, '');
  const context = { document };
  runInNewContext(script, context);
  const model = { id: 'sonnet46', label: 'Sonnet', input: 3, cachedInput: 0.3, cacheWrite: 3.75, output: 15 };
  const row = { id: 1, model, inputM: usage / 3, cachedM: 0, cacheWriteM: 0, outputM: 0 };
  context.readGhModelRows = () => mirror ? [row] : [];
  context.readAntModelRows = () => [row];
  context.calculate();
  return elements;
}

test('Max and Ultra apply their included credits and show overage in the comparison', () => {
  for (const [plan, expected] of [['100', '$100.00'], ['200', '$200.00']]) {
    const result = calculate({ plan });
    assert.equal(result.antTotal.textContent, expected);
    assert.match(result.antBreakdown.innerHTML, /Included credit offset[\s\S]*−\$50\.00/);
    assert.match(result.comparisonRows.children[1].children[2].textContent, /included/);
    assert.equal(result.comparisonRows.children[2].children[2].textContent, '$0.00 overage');
  }
});

test('included credits precede purchased credits, including per-user and account budgets', () => {
  for (const wholeAccount of [false, true]) {
    const result = calculate({ users: 2, usage: 260, purchased: 20, wholeAccount });
    assert.equal(result.antTotal.textContent, wholeAccount ? '$240.00' : '$220.00');
    assert.match(result.antBreakdown.innerHTML, /Included credit offset[\s\S]*−\$200\.00/);
    assert.match(result.antBreakdown.innerHTML, wholeAccount ? /Purchased credit offset[\s\S]*−\$20\.00/ : /Purchased credit offset[\s\S]*−\$40\.00/);
    assert.match(result.comparisonRows.children[1].children[2].textContent, /included.*purchased/);
  }
});

test('other plans, zero seats, exact allowance, and discounts are handled', () => {
  for (const plan of ['0', '20', '25', '125']) {
    const result = calculate({ plan, usage: 50 });
    assert.equal(result.antTotal.textContent, `$${(Number(plan) + 50).toFixed(2)}`);
    assert.doesNotMatch(result.antBreakdown.innerHTML, /Included API credits/);
  }
  assert.equal(calculate({ users: 0, usage: 50 }).antTotal.textContent, '$50.00');
  assert.equal(calculate({ usage: 100 }).antTotal.textContent, '$100.00');
  assert.equal(calculate({ usage: 300, seatDiscount: 50, tokenDiscount: 50 }).antTotal.textContent, '$100.00');
});

test('mirrored token usage receives the same allowance', () => {
  const result = calculate({ usage: 150, mirror: true });
  assert.equal(result.antTotal.textContent, '$150.00');
  assert.match(result.antBreakdown.innerHTML, /Included credit offset[\s\S]*−\$100\.00/);
});
