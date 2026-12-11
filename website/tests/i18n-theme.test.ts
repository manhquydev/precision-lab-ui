import { describe, expect, it } from 'vitest';
import { getAuditCopy, getRemediationHint } from '../src/components/audit/audit-copy';
import { getDocsCopy, REFERENCE_LOCALIZED } from '../src/components/docs/docs-data';
import { sanitizeDocText } from '../src/components/docs/MarkdownReader';
import { REFERENCES } from '../src/generated/content';
import { RULE_SEVERITY, type AuditRuleId } from '../src/lib/audit-engine';
import { DICTIONARIES, normalizeVietnamese } from '../src/lib/i18n';
import {
  isValidPreset,
  PRESET_OPTIONS,
  resolveInitialPreset,
  resolveInitialTheme,
  THEME_INIT_SCRIPT,
} from '../src/lib/theme';

describe('i18n EN/VI key parity and Vietnamese normalization', () => {
  it('has identical keys between EN and VI audit copy', () => {
    const en = getAuditCopy('en');
    const vi = getAuditCopy('vi');
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi).sort());
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(vi[key].trim().length).toBeGreaterThan(0);
    }
  });

  it('has EN and VI remediation hints for every audit rule', () => {
    const rules = Object.keys(RULE_SEVERITY) as AuditRuleId[];
    for (const rule of rules) {
      expect(getRemediationHint('en', rule).trim().length).toBeGreaterThan(0);
      expect(getRemediationHint('vi', rule).trim().length).toBeGreaterThan(0);
    }
  });

  it('has identical keys between EN and VI docs copy and covers all 9 references', () => {
    const en = getDocsCopy('en');
    const vi = getDocsCopy('vi');
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi).sort());

    expect(REFERENCES.length).toBe(9);
    for (const doc of REFERENCES) {
      const localized = REFERENCE_LOCALIZED[doc.slug];
      expect(localized).toBeDefined();
      expect(localized.titleVi.trim().length).toBeGreaterThan(0);
      expect(localized.summaryVi.trim().length).toBeGreaterThan(0);
    }
  });

  it('normalizes Vietnamese diacritics consistently', () => {
    expect(normalizeVietnamese('Tiếng Việt có dấu đ/Đ')).toBe('tieng viet co dau d/d');
    expect(normalizeVietnamese('  Kiểm định UI  ')).toBe('kiem dinh ui');
  });

  it('uses proper Vietnamese diacritics across VI copy dictionaries', () => {
    const unaccentedViRe =
      /\b(Khong|khong|Kiem dinh|kiem dinh|Tai lieu|tai lieu|Bang mau|bang mau|Huong khac phuc|Nghiem ngat|Tieu chuan|Mau thanh phan|Tong quan|Giay phep)\b/;
    const samples: string[] = [
      ...Object.values(DICTIONARIES.vi.nav),
      ...Object.values(DICTIONARIES.vi.actions),
      ...Object.values(DICTIONARIES.vi.commandSections),
      ...Object.values(DICTIONARIES.vi.footer),
      ...Object.values(getAuditCopy('vi')),
      ...Object.values(getDocsCopy('vi')),
      ...(Object.keys(RULE_SEVERITY) as AuditRuleId[]).map((r) => getRemediationHint('vi', r)),
      ...Object.values(REFERENCE_LOCALIZED).flatMap((v) => [v.titleVi, v.summaryVi]),
    ];
    for (const text of samples) {
      expect(text).not.toMatch(unaccentedViRe);
    }
    expect(DICTIONARIES.vi.nav.audit).toBe('Kiểm định');
    expect(DICTIONARIES.vi.nav.docs).toBe('Tài liệu');
  });

  it('sanitizes raw template leaks and emojis in documentation text', () => {
    const dirty = 'Hello {{BRAND_NAME}} world 🚀!';
    const cleaned = sanitizeDocText(dirty);
    expect(cleaned).not.toContain('{{BRAND_NAME}}');
    expect(cleaned).not.toContain('🚀');
    expect(cleaned).toContain('[BRAND_NAME]');
  });
});

describe('theme polarity and preset contracts', () => {
  it('exposes all 4 canonical presets with valid hex colors', () => {
    const ids = PRESET_OPTIONS.map((p) => p.id);
    expect(ids).toEqual(['a4-duo', 'indigo-cyan', 'amber-rose', 'monochrome-ink']);
    for (const preset of PRESET_OPTIONS) {
      expect(isValidPreset(preset.id)).toBe(true);
      expect(preset.lightPrimary).toMatch(/^#[0-9A-F]{6}$/i);
      expect(preset.darkPrimary).toMatch(/^#[0-9A-F]{6}$/i);
    }
    expect(isValidPreset('unknown-preset')).toBe(false);
    expect(isValidPreset(null)).toBe(false);
  });

  it('defaults safely in SSR environment and honors prefers-color-scheme in init script', () => {
    expect(resolveInitialTheme()).toBe('dark');
    expect(resolveInitialPreset()).toBe('a4-duo');
    expect(THEME_INIT_SCRIPT).toContain("prefers-color-scheme: light");
    expect(THEME_INIT_SCRIPT).toContain("pl-theme");
    expect(THEME_INIT_SCRIPT).toContain("pl-preset");
  });
});
