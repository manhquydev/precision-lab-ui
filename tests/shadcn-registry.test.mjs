import assert from 'node:assert/strict';
import test from 'node:test';
import { contrastRatio } from '../skills/precision-lab-ui/scripts/init-tokens.mjs';
import {
  PRECISION_REGISTRY_NAMESPACE_URL,
  PRECISION_REGISTRY_ORIGIN,
  VALID_REGISTRY_POLARITIES,
  VALID_REGISTRY_PRESETS,
  buildShadcnBaseRegistryItem,
  buildShadcnCssVars,
  buildShadcnThemeRegistryItem,
} from '../skills/precision-lab-ui/scripts/shadcn-registry.mjs';

const REQUIRED_COLOR_KEYS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'border',
  'input',
  'ring',
  'radius',
  'surface-canvas',
  'surface-elevated',
  'text-primary',
  'text-muted',
  'border-hairline',
  'brand-primary',
  'brand-secondary',
  'brand-foreground',
  'on-brand-gradient',
  'spot-rgb',
  'beam-c1',
  'beam-c2',
];

function assertNoLeadingDashes(cssVars) {
  for (const section of ['theme', 'light', 'dark']) {
    const bucket = cssVars[section];
    if (!bucket) continue;
    for (const key of Object.keys(bucket)) {
      assert.equal(
        key.startsWith('--'),
        false,
        `Key "${key}" in cssVars.${section} must not start with "--"`
      );
    }
  }
}

test('VALID_REGISTRY_PRESETS and VALID_REGISTRY_POLARITIES expose expected values', () => {
  assert.deepEqual([...VALID_REGISTRY_PRESETS], [
    'a4-duo',
    'indigo-cyan',
    'amber-rose',
    'monochrome-ink',
  ]);
  assert.deepEqual([...VALID_REGISTRY_POLARITIES], ['dual', 'dark-only', 'light-only']);
});

test('buildShadcnCssVars emits clean keys without -- and meets WCAG AA >= 4.5:1 across all 4 presets', () => {
  for (const preset of VALID_REGISTRY_PRESETS) {
    const cssVars = buildShadcnCssVars({ preset });
    assertNoLeadingDashes(cssVars);
    assert.ok(cssVars.theme);
    assert.ok(cssVars.light);
    assert.ok(cssVars.dark);
    assert.equal(cssVars.theme.radius, '0.5rem');

    for (const key of REQUIRED_COLOR_KEYS) {
      assert.ok(key in cssVars.light, `Missing light key "${key}" for preset ${preset}`);
      assert.ok(key in cssVars.dark, `Missing dark key "${key}" for preset ${preset}`);
    }

    const lightRatio = contrastRatio(
      cssVars.light['brand-primary'],
      cssVars.light['brand-foreground']
    );
    const darkRatio = contrastRatio(
      cssVars.dark['brand-primary'],
      cssVars.dark['brand-foreground']
    );
    assert.ok(
      lightRatio >= 4.5,
      `Light brand contrast for ${preset} was ${lightRatio.toFixed(2)} (< 4.5)`
    );
    assert.ok(
      darkRatio >= 4.5,
      `Dark brand contrast for ${preset} was ${darkRatio.toFixed(2)} (< 4.5)`
    );
  }
});

test('buildShadcnCssVars honors custom hexes and polarity modes without leaking opposite mode', () => {
  const customHexes = [
    ['#0052CC', '#0F766E'],
    ['#7C3AED', '#0891B2'],
    ['#1E293B', '#B45309'],
    ['#FACC15', '#E11D48'],
  ];

  for (const [primary, secondary] of customHexes) {
    const cssVars = buildShadcnCssVars({ primary, secondary });
    assertNoLeadingDashes(cssVars);
    assert.equal(cssVars.light['brand-primary'], primary.toLowerCase());
    assert.equal(cssVars.light['brand-secondary'], secondary.toLowerCase());

    const lightRatio = contrastRatio(
      cssVars.light['brand-primary'],
      cssVars.light['brand-foreground']
    );
    const darkRatio = contrastRatio(
      cssVars.dark['brand-primary'],
      cssVars.dark['brand-foreground']
    );
    assert.ok(lightRatio >= 4.5, `Custom light contrast ${lightRatio.toFixed(2)} < 4.5`);
    assert.ok(darkRatio >= 4.5, `Custom dark contrast ${darkRatio.toFixed(2)} < 4.5`);
  }

  const darkOnly = buildShadcnThemeRegistryItem({
    preset: 'indigo-cyan',
    polarity: 'dark-only',
  });
  assertNoLeadingDashes(darkOnly.cssVars);
  assert.equal(darkOnly.$schema, 'https://ui.shadcn.com/schema/registry-item.json');
  assert.equal(darkOnly.type, 'registry:theme');
  assert.equal(darkOnly.name, 'precision-theme-indigo-cyan');
  assert.equal(darkOnly.meta.polarity, 'dark-only');
  assert.equal('light' in darkOnly.cssVars, false);
  assert.ok(darkOnly.cssVars.dark);
  assert.equal('primaryDark' in darkOnly.meta, false);
  assert.equal(darkOnly.meta.primary, '#818cf8');

  const lightOnly = buildShadcnThemeRegistryItem({
    preset: 'a4-duo',
    polarity: 'light-only',
  });
  assertNoLeadingDashes(lightOnly.cssVars);
  assert.equal(lightOnly.name, 'precision-theme');
  assert.equal(lightOnly.meta.polarity, 'light-only');
  assert.equal('dark' in lightOnly.cssVars, false);
  assert.ok(lightOnly.cssVars.light);

  const dualAlias = buildShadcnCssVars({ polarity: 'dual-polarity' });
  assert.ok(dualAlias.light);
  assert.ok(dualAlias.dark);
});

test('buildShadcnBaseRegistryItem emits valid shadcn v4 registry:base item with @precision-lab metadata', () => {
  assert.equal(PRECISION_REGISTRY_ORIGIN, 'https://precision-lab-ui.manhquydev.workers.dev');
  assert.equal(
    PRECISION_REGISTRY_NAMESPACE_URL,
    'https://precision-lab-ui.manhquydev.workers.dev/r/{name}.json'
  );

  const defaultBase = buildShadcnBaseRegistryItem();
  assert.equal(defaultBase.$schema, 'https://ui.shadcn.com/schema/registry-item.json');
  assert.equal(defaultBase.name, 'precision-base');
  assert.equal(defaultBase.type, 'registry:base');
  assert.deepEqual(defaultBase.dependencies, ['lucide-react']);
  assert.match(defaultBase.docs, /@precision-lab/);
  assert.match(defaultBase.docs, /WCAG AA/);
  assert.equal(defaultBase.meta.preset, 'a4-duo');
  assert.equal(defaultBase.meta.polarity, 'dual');
  assert.equal(defaultBase.meta.namespace, '@precision-lab');
  assert.equal(defaultBase.meta.registryUrl, PRECISION_REGISTRY_NAMESPACE_URL);
  assertNoLeadingDashes(defaultBase.cssVars);

  const customBase = buildShadcnBaseRegistryItem({
    preset: 'indigo-cyan',
    polarity: 'dark-only',
    primary: '#0052CC',
  });
  assert.equal(customBase.name, 'precision-base-indigo-cyan');
  assert.equal(customBase.type, 'registry:base');
  assert.equal('light' in customBase.cssVars, false);
  assert.ok(customBase.cssVars.dark);
  assert.equal(customBase.meta.polarity, 'dark-only');
  assert.equal(customBase.meta.namespace, '@precision-lab');
  assert.equal(customBase.meta.registryUrl, PRECISION_REGISTRY_NAMESPACE_URL);
});
