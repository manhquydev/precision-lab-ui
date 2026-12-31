import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BrandMark } from '../src/components/BrandMark';
import {
  Parallax25DStage,
  type CameraPreset,
} from '../src/components/parallax/Parallax25DStage';
import { SiteParallaxBackdrop } from '../src/components/parallax/SiteParallaxBackdrop';
import {
  PARALLAX_COPY,
  type DepthIntensity,
  type ParallaxLayerId,
} from '../src/components/parallax/parallax-copy';
import { auditContent, collectUxHeuristics } from '../src/lib/audit-engine';
import {
  DICTIONARIES,
  I18nContext,
  type I18nContextValue,
  type Locale,
} from '../src/lib/i18n';

const LOCALES: Locale[] = ['en', 'vi', 'zh', 'ja', 'ko', 'es'];

const CAMERA_PRESETS: readonly CameraPreset[] = [
  'figure8_loop',
  'dolly_zoom',
  'push_in',
  'pull_out',
  'pan_drift',
  'aerial_roll',
] as const;

const DEPTH_INTENSITIES: readonly DepthIntensity[] = ['low', 'medium', 'high'] as const;

const LAYER_IDS: readonly ParallaxLayerId[] = ['l1', 'l2', 'l3', 'l4'] as const;

const LAYER_ASSETS = [
  '/parallax/l1-bg.png',
  '/parallax/l2-mid.png',
  '/parallax/l3-hero.png',
  '/parallax/l4-fg.png',
] as const;

const EMOJI_RE = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;
const TEMPLATE_LEAK_RE = /\{\{[^{}]+\}\}/;

function expectCleanCopyString(value: string) {
  expect(typeof value).toBe('string');
  expect(value.trim().length).toBeGreaterThan(0);
  expect(EMOJI_RE.test(value)).toBe(false);
  expect(TEMPLATE_LEAK_RE.test(value)).toBe(false);
}

function createI18nValue(locale: Locale = 'en'): I18nContextValue {
  return {
    locale,
    setLocale: () => {},
    toggleLocale: () => {},
    t: DICTIONARIES[locale],
    mounted: true,
  };
}

describe('Parallax25DStage', () => {
  it('maintains 6-locale parity for PARALLAX_COPY without emojis or template leaks', () => {
    for (const locale of LOCALES) {
      const copy = PARALLAX_COPY[locale];
      expect(copy).toBeDefined();

      for (const value of Object.values(copy.showcase)) {
        expectCleanCopyString(value);
      }
      for (const value of Object.values(copy.controls)) {
        expectCleanCopyString(value);
      }
      for (const preset of CAMERA_PRESETS) {
        expectCleanCopyString(copy.presets[preset].label);
        expectCleanCopyString(copy.presets[preset].caption);
      }
      for (const intensity of DEPTH_INTENSITIES) {
        expectCleanCopyString(copy.intensity[intensity]);
      }
      for (const layerId of LAYER_IDS) {
        expectCleanCopyString(copy.layers[layerId].name);
        expectCleanCopyString(copy.layers[layerId].role);
      }
      for (const value of Object.values(copy.telemetry)) {
        expectCleanCopyString(value);
      }
    }
  });

  it('renders Parallax25DStage via SSR with all 4 layer assets, 6 camera presets, and zero emojis', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        I18nContext.Provider,
        { value: createI18nValue('en') },
        React.createElement(Parallax25DStage, null),
      ),
    );

    for (const asset of LAYER_ASSETS) {
      expect(html).toContain(asset);
    }

    for (const preset of CAMERA_PRESETS) {
      expect(html).toContain(`data-camera-preset="${preset}"`);
    }

    expect(EMOJI_RE.test(html)).toBe(false);
  });

  it('renders SiteParallaxBackdrop via SSR with all 4 layer assets, pointer-events-none, zero buttons, and zero emojis', () => {
    for (const theme of ['dark', 'light'] as const) {
      const html = renderToStaticMarkup(
        React.createElement(SiteParallaxBackdrop, { theme }),
      );

      for (const asset of LAYER_ASSETS) {
        expect(html).toContain(asset);
      }

      expect(html).toContain('pointer-events-none');
      expect(html).not.toContain('<button');
      expect(EMOJI_RE.test(html)).toBe(false);
    }
  });

  it('renders BrandMark via SSR with /logo.png, alt text, and zero emojis', () => {
    const html = renderToStaticMarkup(React.createElement(BrandMark, null));

    expect(html).toContain('/logo.png');
    expect(html).toContain('alt="Precision Lab UI"');
    expect(EMOJI_RE.test(html)).toBe(false);
  });

  it('passes auditContent and collectUxHeuristics cleanly for parallax, brand, and layout components', () => {
    const files = [
      path.resolve(__dirname, '../src/components/parallax/SiteParallaxBackdrop.tsx'),
      path.resolve(__dirname, '../src/components/BrandMark.tsx'),
      path.resolve(__dirname, '../src/components/home/MonographHero.tsx'),
      path.resolve(__dirname, '../src/components/LayoutShell.tsx'),
      path.resolve(__dirname, '../src/components/EditorialFooter.tsx'),
      path.resolve(__dirname, '../src/components/parallax/Parallax25DStage.tsx'),
      path.resolve(__dirname, '../src/components/recipes/ParallaxDepthStageDemo.tsx'),
    ];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, 'utf8');
      const auditRes = auditContent(content, filePath);
      const uxFindings = collectUxHeuristics(content, filePath);
      const errors = [...auditRes.findings, ...uxFindings].filter((f) => f.severity === 'error');
      const warnings = [...auditRes.findings, ...uxFindings].filter((f) => f.severity === 'warn');
      expect(errors).toEqual([]);
      expect(warnings).toEqual([]);
    }
  });
});
