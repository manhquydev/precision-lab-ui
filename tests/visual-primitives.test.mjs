import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ASSETS = path.resolve('skills/precision-lab-ui/assets');
const REFS = path.resolve('skills/precision-lab-ui/references');

test('precision-modern-ui.css includes view-transition isolation, fallback, and mask-free morph rules', () => {
  const css = fs.readFileSync(path.join(ASSETS, 'precision-modern-ui.css'), 'utf8');
  assert.match(css, /@property --spot-x/);
  assert.match(css, /@property --spot-y/);
  assert.match(css, /:active-view-transition-type\(theme-switch\)::view-transition-image-pair\(root\)\s*\{\s*isolation:\s*auto;\s*\}/);
  assert.match(css, /:root\[data-theme-transition\]::view-transition-old\(root\)/);
  assert.match(css, /html\[data-theme-transition\]::view-transition-old\(root\)/);
  assert.match(css, /:root\[data-theme-transition\]::view-transition-new\(root\)/);
  assert.match(css, /html\[data-theme-transition\]::view-transition-new\(root\)/);
  assert.match(css, /:root:not\(\[data-motion='full'\]\)/);
  assert.match(css, /:root\[data-motion='reduced'\]/);
  assert.match(css, /\.theme-transition-fallback/);
  assert.match(css, /transform-box:\s*view-box;\s*transform-origin:\s*12px 12px;/);
  assert.match(css, /\.theme-morph-sun/);
  assert.match(css, /\.theme-morph-moon/);
});

test('precision-modern-ui.css layers base/components for Tailwind v4 and gives dialogs opaque semantic surfaces', () => {
  const css = fs.readFileSync(path.join(ASSETS, 'precision-modern-ui.css'), 'utf8');
  const layerBaseIdx = css.indexOf('@layer base {');
  const layerComponentsIdx = css.indexOf('@layer components {');
  assert.ok(layerBaseIdx > 0, 'Expected @layer base block');
  assert.ok(layerComponentsIdx > layerBaseIdx, 'Expected @layer components block after @layer base');

  // @property rules must remain at top-level (before @layer base)
  assert.ok(css.indexOf('@property --beam-angle') < layerBaseIdx);
  assert.ok(css.indexOf('@property --spot-x') < layerBaseIdx);
  assert.ok(css.indexOf('@property --spot-y') < layerBaseIdx);

  // Dialogs must not use unlayered transparent/border:0 resets; must have opaque semantic defaults
  assert.equal(/background:\s*transparent\s*;/.test(css), false);
  assert.match(
    css,
    /\.precision-dialog,\s*\n\s*\.command-palette-dialog,\s*\n\s*\.project-preview-dialog\s*\{[^}]*background-color:\s*var\(--surface-elevated\);[^}]*color:\s*var\(--text-primary\);/
  );
  assert.match(
    css,
    /\.mobile-nav-drawer\s*\{[^}]*border-inline-start:\s*1px solid var\(--border-hairline\);[^}]*background-color:\s*var\(--surface-canvas\);[^}]*color:\s*var\(--text-primary\);/
  );
  // Mobile nav drawer backdrop must gate blur to >= 768px
  assert.match(css, /@media \(min-width:\s*768px\)\s*\{\s*\.mobile-nav-drawer\[open\]::backdrop\s*\{\s*backdrop-filter:\s*blur\(4px\);/);
  // Border-beam card respects both reduced and full motion overrides
  assert.match(css, /:root:not\(\[data-motion='reduced'\]\)\s+\.border-beam-card:hover::before/);
  assert.match(css, /:root\[data-motion='full'\]\s+\.border-beam-card:hover::before/);
});

test('editorial-overlays.tsx adds overscroll-contain on dialogs and safe-top/scroll on MobileNavDrawer', () => {
  const tsx = fs.readFileSync(path.join(ASSETS, 'recipes', 'editorial-overlays.tsx'), 'utf8');
  assert.match(tsx, /className="project-preview-dialog overscroll-contain /);
  assert.match(tsx, /className="mobile-nav-drawer overscroll-contain /);
  assert.match(tsx, /className="safe-top safe-bottom flex h-full flex-col justify-between overflow-y-auto overscroll-contain p-5"/);
});

test('theme-view-transition.tsx uses .theme-transition-fallback and mask-free Sun/Moon <g> morph', () => {
  const tsx = fs.readFileSync(path.join(ASSETS, 'recipes', 'theme-view-transition.tsx'), 'utf8');
  assert.match(tsx, /duration = 500/);
  assert.match(tsx, /cubic-bezier\(0\.4, 0, 0\.2, 1\)/);
  assert.match(tsx, /activeTransitionId/);
  assert.match(tsx, /querySelectorAll<HTMLMetaElement>\('meta\[name="color-scheme"\]'\)/);
  assert.match(tsx, /types: \['theme-switch'\]/);
  assert.match(tsx, /theme-transition-fallback/);
  assert.match(tsx, /data-theme-icon=\{iconState\}/);
  assert.match(tsx, /className="theme-morph-sun"/);
  assert.match(tsx, /className="theme-morph-moon"/);
  assert.equal(/<mask\b/i.test(tsx), false);
});

test('tactical-3d-canvas.tsx restores rings, 7 packets, sonar waves, tethers, and 30fps coarse cap', () => {
  const tsx = fs.readFileSync(path.join(ASSETS, 'recipes', 'tactical-3d-canvas.tsx'), 'utf8');
  assert.match(tsx, /PACKET_COUNT\s*=\s*7/);
  assert.match(tsx, /drawOrbitalRing/);
  assert.match(tsx, /sonars/);
  assert.match(tsx, /drawTether/);
  assert.match(tsx, /window\.addEventListener\('pointermove'/);
  assert.match(tsx, /window\.addEventListener\('pointerdown'/);
  assert.match(tsx, /isCoarsePointer\s*\?\s*640\s*:\s*1280/);
  assert.match(tsx, /isCoarsePointer\s*\?\s*400\s*:\s*720/);
  assert.match(tsx, /now - lastTs < 32/);
  assert.match(tsx, /canvas\.width = 0;/);
});

test('cinematic-wordmark.tsx implements 4-layer masked spotlight monolith with desktop-only bloom', () => {
  const tsx = fs.readFileSync(path.join(ASSETS, 'recipes', 'cinematic-wordmark.tsx'), 'utf8');
  assert.match(tsx, /wordmark = 'PRECISION LAB'/);
  assert.match(tsx, /hidden select-none opacity-55 blur-\[18px\] md:block/);
  assert.match(tsx, /bg-clip-text text-transparent/);
  assert.match(tsx, /ellipse 30% 135% at var\(--spot-x, 50%\) var\(--spot-y, 50%\)/);
  assert.match(tsx, /variant === 'monolith'/);
  assert.match(tsx, /\[-webkit-text-stroke:1px_/);
  assert.match(tsx, /IntersectionObserver/);
  assert.match(tsx, /document\.hidden/);
  assert.match(tsx, /prefers-reduced-motion: reduce/);
  assert.match(tsx, /minInterval = isFine \? 0 : 50/);
});

test('parallax-depth-stage.tsx resets pointer targets and schedules DOM transform sync on leave', () => {
  const tsx = fs.readFileSync(path.join(ASSETS, 'recipes', 'parallax-depth-stage.tsx'), 'utf8');
  assert.match(tsx, /const handlePointerLeave = \(\) => \{/);
  assert.match(tsx, /onPointerLeave=\{handlePointerLeave\}/);
  assert.match(tsx, /scheduleTransformSync\(\);/);
});

test('updated references stay <= 300 lines and document mobile canvas, wordmark bloom, and mask-free morph', () => {
  const anti = fs.readFileSync(path.join(REFS, 'anti-patterns-and-scar-tissue.md'), 'utf8');
  const t3d = fs.readFileSync(path.join(REFS, 'tactical-3d-and-canvas.md'), 'utf8');
  assert.ok(anti.split('\n').length <= 300);
  assert.ok(t3d.split('\n').length <= 300);
  assert.match(anti, /640x400/);
  assert.match(anti, /hidden md:block/);
  assert.match(anti, /theme-morph-sun/);
  assert.match(t3d, /30fps/);
  assert.match(t3d, /640x400/);
});
