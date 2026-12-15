import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import postcss from 'postcss';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const read = file => readFileSync(resolve(dist, file), 'utf8');

function parse(file) {
  return postcss.parse(read(file), { from: file });
}

function normalized(file) {
  return read(file).replace(/\s+/g, ' ').replaceAll('"', '');
}

test('build publishes the regular and minified CSS bundles', () => {
  for (const file of ['neubrutalism.css', 'neubrutalism.min.css']) {
    assert.ok(existsSync(resolve(dist, file)), `${file} is missing`);
    const root = parse(file);
    assert.ok(root.nodes.length > 0, `${file} is empty`);
    assert.match(read(file), /article|button|--primary-color/);
  }
});

test('regular bundle includes the public component styles', () => {
  const css = normalized('neubrutalism.css');
  for (const marker of [
    'input[type=range]',
    'role=switch',
    'progress',
    '[data-tooltip]',
    '[data-toast]',
    '[grid]',
    'card=accent',
    '[gap=lg]'
  ]) {
    assert.ok(css.includes(marker), `${marker} is missing from the regular bundle`);
  }
});

test('charts, independent modifiers and legacy utilities ship in every CSS bundle', () => {
  for (const suffix of ['', '.min', '.scoped', '.scoped.min']) {
    const file = `neubrutalism${suffix}.css`;
    const css = normalized(file);
    for (const marker of [
      '[chart=bars]', '[chart=columns]', '[chart=donut]', '[chart=area]', '--value', '--max',
      '--chart-color', '--point-color', '.nb-chart-view', '.nb-legend',
      '[border=none]', '[border=dotted]', '[border=dashed]', '[radius=none]', '[radius=full]',
      '[shadow=none]', '[shadow=sm]', '[shadow=md]', '[shadow=lg]',
      '.rounded-full', '[no-rounded]', '[no-border]', '[dots]', '[dashed]'
    ]) {
      assert.ok(css.includes(marker), `${marker} is missing from ${file}`);
    }
  }
});

test('nb-chart is available standalone and through both JavaScript entry points', () => {
  for (const suffix of ['.js', '.min.js']) {
    assert.match(read('neubrutalism' + suffix), /tags\/chart\.js/);
    for (const file of ['tags/chart', 'neubrutalism.all']) {
      assert.match(read(file + suffix), /customElements\.define\(["']nb-chart["']/);
    }
  }
});

test('joined controls share a single shadow without raising individual controls', () => {
  for (const file of ['neubrutalism.css', 'neubrutalism.scoped.css']) {
    const styles = new Map();
    parse(file).walkRules(rule => {
      for (const selector of rule.selectors) {
        const key = selector.replaceAll('"', '').replace(/^:where\(\[nbtl\]\) /, '');
        if (!key.startsWith('[role=group]')) continue;
        rule.walkDecls(decl => {
          styles.set(`${key}:${decl.prop}`, decl.value);
          assert.notEqual(decl.prop, 'z-index', `${selector} changes stacking order`);
        });
      }
    });
    assert.equal(styles.get('[role=group]:box-shadow'), 'var(--nb-shadow-lg)');
    assert.equal(styles.get('[role=group] > *:box-shadow'), 'none');
    assert.equal(styles.get('[role=group] > *:transform'), 'none');
  }
});

test('scoped CSS bundles exist and expose their public exports', () => {
  for (const file of ['neubrutalism.scoped.css', 'neubrutalism.scoped.min.css']) {
    assert.ok(existsSync(resolve(dist, file)), `${file} is missing`);
    assert.ok(parse(file).nodes.length > 0, `${file} is empty`);
  }

  const packageJson = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
  assert.equal(packageJson.exports['./css/scoped'], './dist/neubrutalism.scoped.css');
  assert.equal(packageJson.exports['./css/scoped.min'], './dist/neubrutalism.scoped.min.css');
});

function assertScoped(file) {
  const root = parse(file);
  let rules = 0;

  root.walkAtRules(rule => {
    assert.notEqual(rule.name.toLowerCase(), 'import', '@import defeats scoped loading');
    if (rule.name.endsWith('keyframes')) {
      assert.ok(rule.params.startsWith('nbtl-'), `unnamespaced animation: ${rule.params}`);
    }
  });

  root.walkRules(rule => {
    let parent = rule.parent;
    while (parent && parent.type !== 'root') {
      if (parent.type === 'atrule' && /keyframes$/i.test(parent.name)) return;
      parent = parent.parent;
    }
    rules++;
    for (const selector of rule.selectors) {
      assert.ok(selector.includes('[nbtl]'), `${file} has an unscoped selector: ${selector}`);
    }
  });

  assert.ok(rules > 0, `${file} has no style rules`);
}

test('scoped CSS has no imports and scopes every style rule', () => {
  assertScoped('neubrutalism.scoped.css');
  assertScoped('neubrutalism.scoped.min.css');
});

test('scoped CSS includes wrapper theme tokens and component variants', () => {
  const css = normalized('neubrutalism.scoped.css');
  for (const marker of [
    '[nbtl]',
    'dark-mode',
    'input[type=range]',
    'progress',
    '[data-tooltip]',
    '[data-toast]',
    '[grid]',
    'card=accent'
  ]) {
    assert.ok(css.includes(marker), `${marker} is missing from the scoped bundle`);
  }
});
