import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CinematicWordmark, useSyncedTheme } from '../src/components/home/HomePrimitives';
import { ThemeContext, type ThemeContextValue } from '../src/lib/theme';

describe('ThemeContext setThemeWithTransition and CinematicWordmark 4-layer monolith', () => {
  it('exposes setThemeWithTransition on ThemeContext and useSyncedTheme', () => {
    const setThemeWithTransition = vi.fn();
    const sharedValue: ThemeContextValue = {
      mounted: true,
      theme: 'dark',
      preset: 'a4-duo',
      setTheme: () => {},
      setThemeWithTransition,
      toggleTheme: () => {},
      setPreset: () => {},
      motionPreference: 'system',
      systemReducedMotion: false,
      setMotionPreference: () => {},
    };

    let capturedFn: ThemeContextValue['setThemeWithTransition'] | null = null;
    function Consumer() {
      const ctx = useSyncedTheme();
      capturedFn = ctx.setThemeWithTransition;
      return React.createElement('span', null, ctx.theme);
    }

    const html = renderToStaticMarkup(
      React.createElement(
        ThemeContext.Provider,
        { value: sharedValue },
        React.createElement(Consumer)
      )
    );

    expect(html).toContain('dark');
    expect(capturedFn).toBe(setThemeWithTransition);
    capturedFn!('light', { x: 120, y: 40 });
    expect(setThemeWithTransition).toHaveBeenCalledWith('light', { x: 120, y: 40 });
  });

  it('renders CinematicWordmark with top beam, cone wash, and 4 spotlight layers (desktop-only bloom)', () => {
    const html = renderToStaticMarkup(
      React.createElement(CinematicWordmark, {
        variant: 'monolith',
        wordmark: 'PRECISION LAB',
      })
    );

    expect(html).toContain('data-wordmark-variant="monolith"');
    expect(html).toContain('data-wordmark-layer="beam"');
    expect(html).toContain('data-wordmark-layer="cone"');
    expect(html).toContain('data-wordmark-layer="etched"');
    expect(html).toContain('data-wordmark-layer="bloom"');
    expect(html).toContain('data-wordmark-layer="fill"');
    expect(html).toContain('data-wordmark-layer="rim"');
    expect(html).toContain('hidden bg-clip-text text-transparent opacity-45 blur-md md:block');
    expect(html).toContain('whitespace-nowrap');
    expect(html).toContain('PRECISION LAB');
    // No emojis or personal leaks
    expect(html).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });
});
