import { describe, expect, it } from 'vitest';
import {
  isComponentsJsonSource,
  parseComponentsJsonInventory,
} from '@/lib/components-json-importer';
import {
  BRIEF_SCENARIO_MAP,
  SAMPLE_COMPONENTS_JSON,
  createApprovedBriefSnapshot,
  detectBrownfieldSourceFormat,
  extractBrownfieldFromComponentsJson,
} from '@/components/tokens/brief-builder';
import type { SynthesizedDesignDirection } from '@/server/edge-mcp';

describe('components-json-importer', () => {
  it('detects valid components.json and extracts style, cssPath, uiAlias, registries, and trailing components', () => {
    const raw = `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "zinc",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "utils": "@/lib/utils"
  },
  "registries": {
    "@precision-lab": "https://precision-lab.ui/r/{name}.json"
  }
}
Components: Button, Dialog, Input, Select`;

    expect(isComponentsJsonSource(raw)).toBe(true);

    const parsed = parseComponentsJsonInventory(raw);
    expect(parsed.valid).toBe(true);
    expect(parsed.style).toBe('new-york');
    expect(parsed.cssPath).toBe('src/app/globals.css');
    expect(parsed.uiAlias).toBe('@/components/ui');
    expect(parsed.registries).toEqual({
      '@precision-lab': 'https://precision-lab.ui/r/{name}.json',
    });
    expect(parsed.components).toEqual(['Button', 'Dialog', 'Input', 'Select']);
    expect(parsed.guardrailBlock).toContain('Existing UI Components Inventory (Reuse — Do Not Reinvent)');
    expect(parsed.guardrailBlock).toContain('@/components/ui');
    expect(parsed.guardrailBlock).toContain('Button, Dialog, Input, Select');
  });

  it('rejects DTCG JSON and malformed JSON cleanly', () => {
    const dtcg = JSON.stringify({
      color: {
        light: {
          brandPrimary: { $value: '#0069FF', $type: 'color' },
        },
      },
    });
    expect(isComponentsJsonSource(dtcg)).toBe(false);
    expect(parseComponentsJsonInventory(dtcg).valid).toBe(false);

    expect(isComponentsJsonSource('{ broken json')).toBe(false);
    expect(parseComponentsJsonInventory('{ broken json').valid).toBe(false);
  });

  it('handles bulleted component lists and ignores prototype pollution keys', () => {
    const raw = `{
  "style": "default",
  "rsc": false,
  "aliases": { "ui": "~/components/ui" },
  "registries": { "__proto__": "bad", "@acme": "https://acme.test/r/{name}.json" }
}
- Card
- Badge
- __proto__
`;

    const parsed = parseComponentsJsonInventory(raw);
    expect(parsed.valid).toBe(true);
    expect(parsed.uiAlias).toBe('~/components/ui');
    expect(parsed.registries).toEqual({ '@acme': 'https://acme.test/r/{name}.json' });
    expect(parsed.components).toEqual(['Card', 'Badge']);
  });

  it('integrates components.json inventory into brief-builder prompt, persistentRule, and designMd', () => {
    expect(detectBrownfieldSourceFormat(SAMPLE_COMPONENTS_JSON, 'components.json')).toBe(
      'components-json'
    );
    const extracted = extractBrownfieldFromComponentsJson(SAMPLE_COMPONENTS_JSON);
    expect(extracted.detectedFormat).toBe('components-json');
    expect(extracted.frameworkHint).toBe('react');
    expect(extracted.componentsInventory?.valid).toBe(true);
    expect(extracted.componentsInventory?.components).toEqual([
      'Button',
      'Card',
      'Dialog',
      'Input',
      'Select',
    ]);

    const mockDirection = {
      direction: {
        brand: 'Acme',
        domain: 'enterprise-operations',
        aesthetic: 'high-craft-monochrome',
        aestheticLabel: 'High Craft Monochrome',
        layoutGrammar: 'dashboard-workbench',
        layoutLabel: 'Dashboard Workbench',
        motionArchetype: 'calm-zero-motion',
        motionLabel: 'Calm Zero Motion',
        polarity: 'dual-polarity',
        hue: 215,
        secondaryHue: 180,
      },
      palette: {
        light: {
          primary: '#0069FF',
          primaryForeground: '#FFFFFF',
          canvas: '#FFFFFF',
        },
        dark: {
          primary: '#4D9AFF',
          primaryForeground: '#09090B',
          canvas: '#09090B',
        },
      },
      cssTokens: ':root { --primary: #0069FF; }',
      designMd: '# DESIGN.md\n\nTokens section.',
      antiCookieCutterNotes: ['Avoid generic cards'],
    } as unknown as SynthesizedDesignDirection;

    const snapshot = createApprovedBriefSnapshot(
      {
        scenario: BRIEF_SCENARIO_MAP['brownfield-polish'],
        scope: 'brownfield',
        framework: 'react',
        assistant: 'claude',
        polarity: 'dual-polarity',
        brandName: 'Acme',
        visitorAction: 'Manage workspace',
        guards: {
          noEmoji: true,
          strictContrast: true,
          mobileTouchAndZoom: true,
          respectReducedMotion: true,
        },
        directionResult: mockDirection,
        componentsInventory: extracted.componentsInventory,
      },
      'fp-1'
    );

    expect(snapshot.approvedPrompt).toContain(
      'Existing UI Components Inventory (Reuse — Do Not Reinvent)'
    );
    expect(snapshot.approvedPrompt).toContain('Button, Card, Dialog, Input, Select');
    expect(snapshot.persistentRule.content).toContain(
      'Existing UI Components Inventory (Reuse — Do Not Reinvent)'
    );
    expect(snapshot.designMd).toContain(
      'Existing UI Components Inventory (Reuse — Do Not Reinvent)'
    );
  });
});
