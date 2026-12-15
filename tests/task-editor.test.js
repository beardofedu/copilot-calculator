const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { COPILOT_MODELS } = require('../models.js');
const TaskEstimator = require('../task-estimator.js');

class Element {
  constructor(tag) {
    this.tag = tag;
    this.attributes = {};
    this.children = [];
    this.listeners = {};
    this.value = '';
    this.textContent = '';
  }
  setAttribute(name, value) {
    this.attributes[name] = String(value);
    if (name === 'id' || name === 'value') this[name] = String(value);
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  addEventListener(type, listener) { this.listeners[type] = listener; }
  dispatch(type) { this.listeners[type](); }
}

function setup() {
  const roots = Object.fromEntries(
    ['modelPicker', 'taskRows', 'perTaskTable', 'monthlyTable', 'ratesTable', 'plan', 'developers', 'addTask', 'resetTasks']
      .map(id => [id, new Element('div')])
  );
  roots.developers.value = '50';
  const document = {
    createElement: tag => new Element(tag),
    getElementById: id => roots[id],
  };
  const html = readFileSync(require.resolve('../tasks.html'), 'utf8');
  const script = html.match(/<script>\s*([\s\S]*?)<\/script>/i)[1];
  runInNewContext(script, { document, window: { TaskEstimator }, COPILOT_MODELS });
  return roots;
}

function descendants(element) {
  return [element, ...element.children.flatMap(descendants)];
}

test('rates table preserves published three-decimal prices', () => {
  const roots = setup();
  const codex = descendants(roots.modelPicker).find(node => node.value === 'gpt53codex');
  codex.checked = true;
  codex.dispatch('change');
  const rows = descendants(roots.ratesTable).filter(node => node.tag === 'tr');
  const luna = rows.find(row => row.children[0].textContent === 'GPT-6 Luna');
  const codexRow = rows.find(row => row.children[0].textContent === 'GPT-5.3-Codex');
  assert.equal(luna.children[4].textContent, '$0.125');
  assert.equal(codexRow.children[3].textContent, '$0.175');
});

test('invalid cache percentages are explained and estimates resume when corrected', () => {
  const roots = setup();
  const row = roots.taskRows.children[0];
  const inputs = descendants(row).filter(node => node.tag === 'input');
  const read = inputs[3];
  const write = inputs[4];
  read.value = '80';
  read.dispatch('input');
  write.value = '50';
  write.dispatch('input');
  assert.equal(read.value, '80');
  assert.equal(write.value, '50');
  assert.equal(read.attributes['aria-invalid'], 'true');
  assert.equal(write.attributes['aria-invalid'], 'true');
  assert.match(descendants(row).find(node => node.attributes.id === read.attributes['aria-describedby']).textContent, /total at most 100%/);
  assert.match(roots.perTaskTable.children[0].textContent, /Correct the cache percentages/);
  assert.match(roots.monthlyTable.children[0].textContent, /Correct the cache percentages/);
  write.value = '20';
  write.dispatch('input');
  assert.equal(read.attributes['aria-invalid'], 'false');
  assert.equal(write.attributes['aria-invalid'], 'false');
  assert.equal(roots.perTaskTable.children[0].tag, 'table');
  assert.equal(roots.monthlyTable.children[0].tag, 'table');
  write.value = '50';
  write.dispatch('input');
  inputs[0].value = '';
  inputs[0].dispatch('input');
  inputs[1].value = '0';
  inputs[1].dispatch('input');
  assert.equal(roots.perTaskTable.children[0].tag, 'table');
  assert.equal(roots.monthlyTable.children[0].tag, 'table');
  inputs[0].value = 'Included again';
  inputs[0].dispatch('input');
  assert.match(roots.perTaskTable.children[0].textContent, /Correct the cache percentages/);
});
