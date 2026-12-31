const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const postcss = require('postcss');

const standard = [
  ['sm', 576, 540], ['md', 768, 720], ['lg', 992, 960], ['xl', 1200, 1140],
];
const extra = [['xxl', 1440, 1240], ['xxxl', 2560, 2200], ['xxxxl', 3840, 3000]];
const rootDir = path.resolve(__dirname, '..');
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bootstrap-grid-ci-'));
const normalize = selector => selector.trim().replace(/\s*>\s*/g, '>');
const mediaWidth = rule => {
  for (let parent = rule.parent; parent; parent = parent.parent) {
    if (parent.type === 'atrule' && parent.name === 'media') {
      const match = parent.params.match(/^\(\s*min-width\s*:\s*(\d+)px\s*\)$/);
      if (match) return Number(match[1]);
      return null;
    }
  }
  return 0;
};

function percent(expected) {
  return value => value.endsWith('%') && Math.abs(parseFloat(value) - expected) < 0.001;
}

function inspect(css, filename, isExtra) {
  const root = postcss.parse(css, { from: filename });
  const rules = new Map();
  root.walkRules(rule => {
    for (const selector of rule.selectors) {
      const key = `${mediaWidth(rule)}:${normalize(selector)}`;
      if (!rules.has(key)) rules.set(key, []);
      rule.walkDecls(decl => rules.get(key).push(decl));
    }
  });
  const check = (selector, bp, prop, expected, important = false) => {
    const decls = rules.get(`${bp}:${normalize(selector)}`) || [];
    assert.ok(decls.some(d => d.prop === prop &&
      (typeof expected === 'function' ? expected(d.value) : d.value === expected) &&
      (!important || d.important)),
      `${filename}: missing ${selector} ${prop} at ${bp}px`);
  };
  check('.row', 0, 'display', 'flex');
  check('.container', 0, 'width', '100%');
  check('.col-6', 0, 'max-width', percent(50));
  check('.d-none', 0, 'display', 'none', true);
  check('.flex-column', 0, 'flex-direction', 'column', true);
  for (const [suffix, bp, maxWidth] of [...standard, ...(isExtra ? extra : [])]) {
    check(`.container-${suffix}`, bp, 'max-width', `${maxWidth}px`);
    check('.container', bp, 'max-width', `${maxWidth}px`);
    for (let i = 1; i <= 12; i++) {
      check(`.col-${suffix}-${i}`, bp, 'max-width', percent(i / 12 * 100));
    }
    for (let i = 0; i <= 11; i++) {
      check(`.offset-${suffix}-${i}`, bp, 'margin-left', i === 0 ? v => v === '0' || v === '0%' : percent(i / 12 * 100));
    }
    for (let i = 1; i <= 6; i++) {
      check(`.row-cols-${suffix}-${i}>*`, bp, 'max-width', percent(100 / i));
    }
    check(`.order-${suffix}-last`, bp, 'order', '13');
    check(`.d-${suffix}-none`, bp, 'display', 'none', true);
    check(`.flex-${suffix}-column`, bp, 'flex-direction', 'column', true);
    check(`.justify-content-${suffix}-center`, bp, 'justify-content', 'center', true);
    check(`.align-items-${suffix}-center`, bp, 'align-items', 'center', true);
    check(`.m-${suffix}-3`, bp, 'margin', '1rem', true);
  }
  if (!isExtra) {
    for (const [suffix, bp] of extra) {
      assert.ok(![...rules.keys()].some(key => key.startsWith(`${bp}:`) ||
        key.match(new RegExp(`\\.[\\w-]*-${suffix}(?:-|[^\\w-]|$)`))),
        `${filename}: unexpected extra breakpoint ${suffix}`);
    }
  }
  console.log(`${filename}: verified ${isExtra ? 7 : 4} responsive breakpoints, grid widths, offsets, row columns, containers and layout utilities`);
}

try {
  const build = spawnSync(process.execPath, [path.join(path.dirname(require.resolve('gulp')), 'bin', 'gulp.js'), 'build'], {
    cwd: rootDir, env: { ...process.env, GRID_CSS_OUTPUT_DIR: outDir }, stdio: 'inherit',
  });
  if (build.error) throw build.error;
  assert.equal(build.status, 0, 'Gulp build must succeed');
  for (const [name, isExtra] of [['bootstrap-grid', false], ['bootstrap-grid-extra', true]]) {
    const full = fs.readFileSync(path.join(outDir, `${name}.css`), 'utf8');
    const min = fs.readFileSync(path.join(outDir, `${name}.min.css`), 'utf8');
    assert.ok(full.length > 0 && min.length > 0 && min.length < full.length, `${name}: minified output must be nonempty and smaller`);
    inspect(full, `${name}.css`, isExtra);
    inspect(min, `${name}.min.css`, isExtra);
  }
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}
