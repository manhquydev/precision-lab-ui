#!/usr/bin/env node

export const SUPPORTED_FRAMEWORKS = ['react', 'vue', 'svelte', 'web-components'];

function toPascalCase(id) {
  return String(id || 'precision-pattern')
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('');
}

function toKebabCase(id) {
  const clean = String(id || 'precision-pattern')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean.includes('-') ? clean : `pl-${clean || 'pattern'}`;
}

const PATTERN_ADAPTER_GUIDANCE = {
  'footer-architectures': {
    addendum:
      'Include 5 IA footer archetypes (saas-multi-column, dev-platform-docs, editorial-monolith, minimal-app-utility, commerce-trust) and a compact StatusPill legal-bar pattern (single /api/health mount fetch + manual refresh).',
    landmark: 'footer',
    roleHint: 'contentinfo',
    controlLabel: 'Operational Status',
  },
  'navigation-chrome': {
    addendum:
      'Include SkipToContent (#main-content), BackToTop (prefers-reduced-motion guard), semantic Breadcrumbs (aria-current="page"), ScrollSpyToc, and tabular-nums Pagination.',
    landmark: 'nav',
    roleHint: 'navigation',
    controlLabel: 'Back to top',
  },
  'feedback-primitives': {
    addendum:
      'Include aria-live="polite" ToastRegion, role="tooltip" Tooltip, click-triggered Popover with Escape dismiss, EmptyState with recovery CTA, and CopyCodeButton.',
    landmark: 'section',
    roleHint: 'status',
    controlLabel: 'Copy snippet',
  },
};

export function adaptPatternForFramework(recipe, framework = 'react') {
  if (!SUPPORTED_FRAMEWORKS.includes(framework)) {
    throw new Error(
      `Unsupported framework "${framework}". Expected one of: ${SUPPORTED_FRAMEWORKS.join(', ')}.`
    );
  }

  const rawId = recipe.slug || recipe.id;
  const componentName = toPascalCase(rawId);
  const tagName = toKebabCase(rawId);
  const title = recipe.name || componentName;
  const summary = recipe.description || recipe.summary || 'Precision Lab UI pattern';
  const patternMeta = PATTERN_ADAPTER_GUIDANCE[rawId];
  const extraAddendum = patternMeta ? ` ${patternMeta.addendum}` : '';
  const tag = patternMeta?.landmark || 'section';
  const actionLabel = patternMeta?.controlLabel || title;

  if (framework === 'vue') {
    return {
      framework,
      promptAddendum:
        `Target Vue 3 Composition API (<script setup lang="ts">) with ref/computed reactivity, ` +
        `Precision Lab semantic CSS variables (--surface-elevated, --text-primary, --brand-primary, --brand-foreground), ` +
        `>= 44px touch targets (touch-manipulation), and motion-reduce fallbacks.${extraAddendum}`,
      starterCode: `<script setup lang="ts">
import { ref, computed } from 'vue';

export interface ${componentName}Props {
  title?: string;
  active?: boolean;
}

const props = withDefaults(defineProps<${componentName}Props>(), {
  title: ${JSON.stringify(title)},
  active: false,
});

const emit = defineEmits<{ (e: 'action'): void }>();
const engaged = ref(props.active);
const statusLabel = computed(() => (engaged.value ? 'Active' : 'Ready'));

function handleTrigger() {
  engaged.value = !engaged.value;
  emit('action');
}
</script>

<template>
  <${tag}
    class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 text-[var(--text-primary)]"
    aria-label="${title}"
  >
    <header class="flex items-center justify-between gap-4">
      <h2 class="text-lg font-semibold tracking-tight">${title}</h2>
      <span class="font-mono text-xs tabular-nums text-[var(--text-muted)]">{{ statusLabel }}</span>
    </header>
    <p class="mt-2 text-sm text-[var(--text-muted)] [text-wrap:pretty]">${summary}</p>
    <button
      type="button"
      class="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation transition-opacity hover:opacity-90 motion-reduce:transition-none"
      @click="handleTrigger"
    >
      ${actionLabel}
    </button>
  </${tag}>
</template>`,
    };
  }

  if (framework === 'svelte') {
    return {
      framework,
      promptAddendum:
        `Target Svelte 5 runes ($props, $state, $derived) with <script lang="ts">, ` +
        `Precision Lab semantic CSS variables (--surface-elevated, --text-primary, --brand-primary, --brand-foreground), ` +
        `>= 44px touch targets (touch-manipulation), and motion-reduce fallbacks.${extraAddendum}`,
      starterCode: `<script lang="ts">
  interface Props {
    title?: string;
    initialActive?: boolean;
    onAction?: () => void;
  }

  let { title = ${JSON.stringify(title)}, initialActive = false, onAction }: Props = $props();
  let engaged = $state(initialActive);
  let statusLabel = $derived(engaged ? 'Active' : 'Ready');

  function handleTrigger() {
    engaged = !engaged;
    onAction?.();
  }
</script>

<${tag}
  class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 text-[var(--text-primary)]"
  aria-label="${title}"
>
  <header class="flex items-center justify-between gap-4">
    <h2 class="text-lg font-semibold tracking-tight">{title}</h2>
    <span class="font-mono text-xs tabular-nums text-[var(--text-muted)]">{statusLabel}</span>
  </header>
  <p class="mt-2 text-sm text-[var(--text-muted)] [text-wrap:pretty]">${summary}</p>
  <button
    type="button"
    onclick={handleTrigger}
    class="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation transition-opacity hover:opacity-90 motion-reduce:transition-none"
  >
    ${actionLabel} ({title})
  </button>
</${tag}>`,
    };
  }

  if (framework === 'web-components') {
    return {
      framework,
      promptAddendum:
        `Target a zero-dependency native HTMLElement Web Component with Shadow DOM, ` +
        `inheriting Precision Lab CSS custom properties (--surface-elevated, --text-primary, --brand-primary, --brand-foreground), ` +
        `>= 44px touch targets (touch-action: manipulation), and @media (prefers-reduced-motion: reduce).${extraAddendum}`,
      starterCode: `export class ${componentName}Element extends HTMLElement {
  static observedAttributes = ['title', 'active'];

  #active = false;
  #root: ShadowRoot;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.#active = this.hasAttribute('active');
    this.render();
  }

  attributeChangedCallback() {
    this.#active = this.hasAttribute('active');
    this.render();
  }

  render() {
    const label = this.getAttribute('title') || ${JSON.stringify(title)};
    this.#root.innerHTML = \`
      <style>
        :host { display: block; min-width: 0; font-family: inherit; }
        .card {
          border: 1px solid var(--border-hairline, #e4e4e7);
          background: var(--surface-elevated, #f4f4f5);
          color: var(--text-primary, #09090b);
          border-radius: 0.75rem;
          padding: 1.5rem;
        }
        .btn {
          min-height: 44px;
          padding: 0 1rem;
          border: 0;
          border-radius: 0.5rem;
          background: var(--brand-primary, #0069ff);
          color: var(--brand-foreground, #ffffff);
          font-weight: 500;
          cursor: pointer;
          touch-action: manipulation;
        }
        @media (prefers-reduced-motion: reduce) {
          * { transition: none !important; animation: none !important; }
        }
      </style>
      <${tag} class="card" aria-label="\${label}">
        <h2>\${label}</h2>
        <p>${summary}</p>
        <button type="button" class="btn" aria-pressed="\${String(this.#active)}">
          ${actionLabel}: \${this.#active ? 'Active' : 'Ready'}
        </button>
      </${tag}>
    \`;
    this.#root.querySelector('button')?.addEventListener('click', () => {
      this.#active = !this.#active;
      this.dispatchEvent(new CustomEvent('precision-action', { detail: { active: this.#active }, bubbles: true }));
      this.render();
    });
  }
}

if (!customElements.get('${tagName}')) {
  customElements.define('${tagName}', ${componentName}Element);
}`,
    };
  }

  // Default: 'react'
  return {
    framework: 'react',
    promptAddendum:
      `Target React 18/19 + TypeScript with Precision Lab semantic CSS variables ` +
      `(--surface-elevated, --text-primary, --brand-primary, --brand-foreground), ` +
      `>= 44px touch targets (touch-manipulation), and motion-reduce fallbacks.${extraAddendum}`,
    starterCode: `import * as React from 'react';

export interface ${componentName}Props {
  title?: string;
  onAction?: () => void;
}

export function ${componentName}({ title = ${JSON.stringify(title)}, onAction }: ${componentName}Props) {
  const [engaged, setEngaged] = React.useState(false);

  return (
    <${tag}
      className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 text-[var(--text-primary)]"
      aria-label={title}
    >
      <header className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {engaged ? 'Active' : 'Ready'}
        </span>
      </header>
      <p className="mt-2 text-sm text-[var(--text-muted)] [text-wrap:pretty]">${summary}</p>
      <button
        type="button"
        onClick={() => {
          setEngaged((prev) => !prev);
          onAction?.();
        }}
        className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation transition-opacity hover:opacity-90 motion-reduce:transition-none"
      >
        ${actionLabel}
      </button>
    </${tag}>
  );
}`,
  };
}
