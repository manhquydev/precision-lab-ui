import assert from 'node:assert/strict';
import { test } from 'vitest';
import {
  scanProjectPayloads,
  extractComponentSignature,
  formatAntiReinventionRules,
} from '../../skills/precision-lab-ui/scripts/scan-project.mjs';
import {
  scanProjectPayloads as edgeScanProjectPayloads,
  extractComponentSignature as edgeExtractComponentSignature,
  formatAntiReinventionRules as edgeFormatAntiReinventionRules,
} from '../src/lib/project-scanner';

// Vitest compiles the Edge TypeScript module; the root Node 20 suite stays native JS.
test('Node and Edge scanners agree on component signatures, canonical route and guidance', () => {
  const payloadInput = {
    packageJson: { name: 'parity-app', dependencies: { react: '19.0.0', 'class-variance-authority': '0.7.0' } },
    componentFiles: [
      {
        path: 'src/components/ui/button.tsx',
        content: `
          const buttonVariants = cva("base", { variants: { variant: { primary: "a", ghost: "b" }, size: { sm: "s", lg: "l" } } });
          export interface ButtonProps { asChild?: boolean; loading?: boolean; }
          export function Button() { return null; }
        `,
      },
      { path: 'src/components/ui/.env.local', content: 'SECRET=1' },
    ],
    routeFiles: [
      { path: 'src/routes/__root.tsx', content: '<div />' },
      { path: 'src/routes/$id.tsx', content: '<main className="mx-auto max-w-6xl" />' },
      { path: 'src/routes/settings.tsx', content: '<main className="mx-auto max-w-6xl">Settings</main>' },
    ],
  };
  const nodeScan = scanProjectPayloads(payloadInput);
  const edgeScan = edgeScanProjectPayloads(payloadInput);
  assert.deepEqual(edgeScan.componentSignatures, nodeScan.componentSignatures);
  assert.deepEqual(edgeScan.routeShell, nodeScan.routeShell);
  assert.deepEqual(
    edgeExtractComponentSignature(payloadInput.componentFiles[0].content, 'Button', 'src/components/ui/button.tsx'),
    extractComponentSignature(payloadInput.componentFiles[0].content, 'Button', 'src/components/ui/button.tsx')
  );
  const nodeRules = formatAntiReinventionRules(nodeScan, 'design-md');
  const edgeRules = edgeFormatAntiReinventionRules(edgeScan, 'design-md');
  assert.match(nodeRules, /### Owned Component Variants & Props \(Do Not Invent Props\)/);
  assert.match(edgeRules, /### Owned Component Variants & Props \(Do Not Invent Props\)/);
  assert.match(edgeRules, /variant=\[primary\|ghost\], size=\[sm\|lg\] \| props: asChild, loading/);
  assert.match(edgeRules, /Canonical Route Reference: model new pages after `src\/routes\/settings\.tsx`/);
});
