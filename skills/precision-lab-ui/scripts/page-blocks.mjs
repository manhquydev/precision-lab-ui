#!/usr/bin/env node

import { SUPPORTED_FRAMEWORKS } from './framework-adapters.mjs';

function toPascalCase(id) {
  return String(id || 'precision-block')
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('');
}

function toKebabCase(id) {
  const clean = String(id || 'precision-block')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean.includes('-') ? clean : `pl-${clean || 'block'}`;
}

const BLOCK_FRAMEWORK_RULES = {
  react:
    'Target React 18/19 + TypeScript with a single <main id="main-content">, overflow-x-clip, min-w-0, 375px single-column stacking, semantic OKLCH CSS variables, >= 44px touch targets (touch-manipulation), and motion-reduce guards.',
  vue:
    'Target Vue 3 Composition API (<script setup lang="ts">) with a single <main id="main-content">, overflow-x-clip, min-w-0, 375px single-column stacking, semantic OKLCH CSS variables, >= 44px touch targets (touch-manipulation), and motion-reduce guards.',
  svelte:
    'Target Svelte 5 runes ($state, $derived, $props) with <script lang="ts">, a single <main id="main-content">, overflow-x-clip, min-w-0, 375px single-column stacking, semantic OKLCH CSS variables, >= 44px touch targets, and motion-reduce guards.',
  'web-components':
    'Target zero-dependency native HTMLElement Web Components with Shadow DOM, a single <main id="main-content">, overflow-x: clip, min-width: 0, 375px single-column stacking, inherited CSS custom properties, >= 44px touch targets (touch-action: manipulation), and @media (prefers-reduced-motion: reduce).',
};

function wcBlockShell(tagName, className, styles, bodyHtml, setupScript = '') {
  return `export class ${className}Element extends HTMLElement {
  #root: ShadowRoot;
  constructor() {
    super();
    this.#root = this.attachShadow({ mode: 'open' });
  }
  connectedCallback() {
    this.render();
  }
  render() {
    this.#root.innerHTML = \`
      <style>
        :host { display: block; min-width: 0; font-family: inherit; color: var(--text-primary, #09090b); background: var(--surface-canvas, #ffffff); }
        * { box-sizing: border-box; }
        main { min-width: 0; overflow-x: clip; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; padding: 1rem; }
        .panel { min-width: 0; border: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-elevated, #f4f4f5); border-radius: 0.75rem; padding: 1rem; }
        .btn { min-height: 44px; min-width: 44px; padding: 0 1rem; border-radius: 0.5rem; border: 1px solid var(--border-hairline, #e4e4e7); background: var(--brand-primary, #0069ff); color: var(--brand-foreground, #ffffff); font-weight: 600; cursor: pointer; touch-action: manipulation; }
        .btn-ghost { min-height: 44px; min-width: 44px; padding: 0 0.75rem; border-radius: 0.5rem; border: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-canvas, #ffffff); color: var(--text-primary, #09090b); cursor: pointer; touch-action: manipulation; }
        .field { min-height: 44px; width: 100%; font-size: max(1rem, 16px); padding: 0.5rem 0.75rem; border-radius: 0.5rem; border: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-canvas, #ffffff); color: var(--text-primary, #09090b); }
        .table-wrap { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; font-size: 0.75rem; }
        th, td { padding: 0.5rem; text-align: left; border-bottom: 1px solid var(--border-hairline, #e4e4e7); }
        ${styles}
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { transition: none !important; animation: none !important; }
        }
      </style>
      ${bodyHtml}
    \`;
    ${setupScript}
  }
}
if (!customElements.get('${tagName}')) {
  customElements.define('${tagName}', ${className}Element);
}`;
}

const BLOCK_TEMPLATES = {
  'block-ai-chat-studio': {
    react: (n) => `import * as React from 'react';

export interface ${n}Props {
  workspaceTitle?: string;
  initialPrompt?: string;
}

export function ${n}({ workspaceTitle = 'AI Chat Studio', initialPrompt = '' }: ${n}Props) {
  const [prompt, setPrompt] = React.useState(initialPrompt);
  const [approved, setApproved] = React.useState(false);
  const [streaming, setStreaming] = React.useState(false);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (prompt.trim()) {
        setStreaming(true);
        setPrompt('');
      }
    }
  }

  return (
    <div data-block="block-ai-chat-studio" className="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:min-h-11 focus:rounded-lg focus:bg-[var(--brand-primary)] focus:px-4 focus:py-2 focus:text-[var(--brand-foreground)]">
        Skip to content
      </a>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3">
        <span className="text-sm font-semibold">{workspaceTitle}</span>
        <span role="status" aria-live="polite" className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {streaming ? 'Streaming response' : 'Ready'}
        </span>
      </header>
      <main id="main-content" className="mx-auto grid max-w-6xl min-w-0 grid-cols-1 gap-4 overflow-x-clip p-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
          <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">Sessions</h2>
          <button type="button" className="mt-3 min-h-11 w-full touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-left text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
            Token migration audit
          </button>
        </aside>
        <section className="min-w-0 space-y-4">
          <article className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <p className="text-sm leading-relaxed">Proposed 2 token updates for OKLCH contrast compliance.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" aria-pressed={approved} onClick={() => setApproved(true)} className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
                {approved ? 'Diff approved' : 'Approve diff'}
              </button>
            </div>
          </article>
          <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <label htmlFor="studio-prompt" className="sr-only">Prompt input</label>
            <textarea id="studio-prompt" aria-label="Prompt input" rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={handleKeyDown} className="min-h-11 w-full resize-none rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" />
            <div className="mt-3 flex justify-end">
              <button type="button" onClick={() => setStreaming((s) => !s)} className="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
                {streaming ? 'Stop' : 'Send'}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const prompt = ref('');
const approved = ref(false);
const streaming = ref(false);
function onKeyDown(e: KeyboardEvent) {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === 'Enter' && !e.shiftKey && prompt.value.trim()) {
    e.preventDefault();
    streaming.value = true;
    prompt.value = '';
  }
}
</script>
<template>
  <div data-block="block-ai-chat-studio" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
    <main id="main-content" class="mx-auto grid max-w-6xl min-w-0 grid-cols-1 gap-4 overflow-x-clip p-4 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <h2 class="font-mono text-xs uppercase text-[var(--text-muted)]">Sessions</h2>
        <button type="button" class="mt-3 min-h-11 w-full touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-left text-xs">Token migration audit</button>
      </aside>
      <section class="min-w-0 space-y-4">
        <article class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
          <p class="text-sm">Proposed 2 token updates for OKLCH contrast compliance.</p>
          <button type="button" :aria-pressed="approved" @click="approved = true" class="mt-3 min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{{ approved ? 'Diff approved' : 'Approve diff' }}</button>
        </article>
        <div class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
          <label for="vue-studio-prompt" class="sr-only">Prompt input</label>
          <textarea id="vue-studio-prompt" v-model="prompt" rows="2" aria-label="Prompt input" @keydown="onKeyDown" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" />
          <div class="mt-3 flex justify-end">
            <button type="button" @click="streaming = !streaming" class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{{ streaming ? 'Stop' : 'Send' }}</button>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  let prompt = $state('');
  let approved = $state(false);
  let streaming = $state(false);
  function onKeyDown(e: KeyboardEvent) {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && !e.shiftKey && prompt.trim()) {
      e.preventDefault();
      streaming = true;
      prompt = '';
    }
  }
</script>
<div data-block="block-ai-chat-studio" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
  <main id="main-content" class="mx-auto grid max-w-6xl min-w-0 grid-cols-1 gap-4 overflow-x-clip p-4 lg:grid-cols-[260px_minmax(0,1fr)]">
    <aside class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <h2 class="font-mono text-xs uppercase text-[var(--text-muted)]">Sessions</h2>
      <button type="button" class="mt-3 min-h-11 w-full touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-left text-xs">Token migration audit</button>
    </aside>
    <section class="min-w-0 space-y-4">
      <article class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <p class="text-sm">Proposed 2 token updates for OKLCH contrast compliance.</p>
        <button type="button" aria-pressed={approved} onclick={() => (approved = true)} class="mt-3 min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{approved ? 'Diff approved' : 'Approve diff'}</button>
      </article>
      <div class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <label for="sv-studio-prompt" class="sr-only">Prompt input</label>
        <textarea id="sv-studio-prompt" bind:value={prompt} rows={2} aria-label="Prompt input" onkeydown={onKeyDown} class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"></textarea>
        <div class="mt-3 flex justify-end">
          <button type="button" onclick={() => (streaming = !streaming)} class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{streaming ? 'Stop' : 'Send'}</button>
        </div>
      </div>
    </section>
  </main>
</div>`,
    wc: (tag, cls) => wcBlockShell(
      tag,
      cls,
      `@media (min-width: 1024px) { main { grid-template-columns: 260px minmax(0, 1fr); } }`,
      `<main id="main-content" data-block="block-ai-chat-studio">
        <aside class="panel"><strong>Sessions</strong><button type="button" class="btn-ghost" style="width:100%;margin-top:0.5rem;">Token migration audit</button></aside>
        <section style="min-width:0;display:grid;gap:1rem;">
          <article class="panel"><p>Proposed 2 token updates for OKLCH contrast compliance.</p><button type="button" class="btn" id="approve-btn">Approve diff</button></article>
          <div class="panel">
            <label for="wc-studio-prompt" style="position:absolute;width:1px;height:1px;overflow:hidden;">Prompt input</label>
            <textarea id="wc-studio-prompt" class="field" aria-label="Prompt input" rows="2"></textarea>
            <div style="margin-top:0.5rem;display:flex;justify-content:flex-end;"><button type="button" class="btn" id="send-btn">Send</button></div>
          </div>
        </section>
      </main>`,
      `const ta = this.#root.querySelector('#wc-studio-prompt');
       ta?.addEventListener('keydown', (e) => {
         if (e.isComposing || e.keyCode === 229) return;
         if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ta.value = ''; }
       });`
    ),
  },

  'block-saas-landing': {
    react: (n) => `import * as React from 'react';

export interface ${n}Props { brandName?: string; }

export function ${n}({ brandName = 'Precision Lab' }: ${n}Props) {
  const [annual, setAnnual] = React.useState(true);
  return (
    <div data-block="block-saas-landing" className="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <span className="text-sm font-semibold">{brandName}</span>
          <a href="#pricing" className="inline-flex min-h-11 touch-manipulation items-center rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
            Get started
          </a>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-6xl min-w-0 space-y-10 overflow-x-clip px-4 py-10">
        <section className="min-w-0 space-y-4">
          <h1 className="text-3xl font-bold tracking-tight md:text-5xl">Token-pure interfaces at production speed</h1>
          <p className="max-w-2xl text-sm text-[var(--text-muted)]">Ship audited dark and light surfaces with zero contrast drift.</p>
        </section>
        <section className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3">
          <article className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
            <h2 className="text-sm font-semibold">OKLCH Tokens</h2>
            <p className="mt-2 text-xs text-[var(--text-muted)]">Dual-polarity surface and accent pairs.</p>
          </article>
          <article className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
            <h2 className="text-sm font-semibold">Static & Live Audits</h2>
            <p className="mt-2 text-xs text-[var(--text-muted)]">44px touch targets and CLS gates.</p>
          </article>
          <article className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
            <h2 className="text-sm font-semibold">Multi-Framework</h2>
            <p className="mt-2 text-xs text-[var(--text-muted)]">React, Vue, Svelte, and Web Components.</p>
          </article>
        </section>
        <section id="pricing" className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Pricing</h2>
            <button type="button" aria-pressed={annual} onClick={() => setAnnual((a) => !a)} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
              {annual ? 'Annual billing (Save 20%)' : 'Monthly billing'}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <article className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
              <h3 className="text-sm font-semibold">Studio Pro</h3>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums">\${annual ? 39 : 49}/mo</p>
            </article>
          </div>
        </section>
      </main>
      <footer className="border-t border-[var(--border-hairline)] px-4 py-6 text-xs text-[var(--text-muted)]">
        <div className="mx-auto max-w-6xl">{brandName}</div>
      </footer>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const annual = ref(true);
</script>
<template>
  <div data-block="block-saas-landing" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
    <main id="main-content" class="mx-auto max-w-6xl min-w-0 space-y-8 overflow-x-clip px-4 py-10">
      <h1 class="text-3xl font-bold tracking-tight">Token-pure interfaces at production speed</h1>
      <div class="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3">
        <article class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"><h2 class="text-sm font-semibold">OKLCH Tokens</h2></article>
        <article class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"><h2 class="text-sm font-semibold">Static & Live Audits</h2></article>
        <article class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"><h2 class="text-sm font-semibold">Multi-Framework</h2></article>
      </div>
      <button type="button" :aria-pressed="annual" @click="annual = !annual" class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
        {{ annual ? 'Annual ($39/mo)' : 'Monthly ($49/mo)' }}
      </button>
    </main>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  let annual = $state(true);
</script>
<div data-block="block-saas-landing" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
  <main id="main-content" class="mx-auto max-w-6xl min-w-0 space-y-8 overflow-x-clip px-4 py-10">
    <h1 class="text-3xl font-bold tracking-tight">Token-pure interfaces at production speed</h1>
    <div class="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3">
      <article class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"><h2 class="text-sm font-semibold">OKLCH Tokens</h2></article>
      <article class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"><h2 class="text-sm font-semibold">Static & Live Audits</h2></article>
      <article class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"><h2 class="text-sm font-semibold">Multi-Framework</h2></article>
    </div>
    <button type="button" aria-pressed={annual} onclick={() => (annual = !annual)} class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
      {annual ? 'Annual ($39/mo)' : 'Monthly ($49/mo)'}
    </button>
  </main>
</div>`,
    wc: (tag, cls) => wcBlockShell(
      tag,
      cls,
      `.bento { display: grid; grid-template-columns: 1fr; gap: 1rem; } @media (min-width: 768px) { .bento { grid-template-columns: repeat(3, minmax(0, 1fr)); } }`,
      `<main id="main-content" data-block="block-saas-landing">
        <h1>Token-pure interfaces at production speed</h1>
        <div class="bento">
          <article class="panel"><strong>OKLCH Tokens</strong></article>
          <article class="panel"><strong>Static & Live Audits</strong></article>
          <article class="panel"><strong>Multi-Framework</strong></article>
        </div>
        <div><button type="button" class="btn" id="cta-btn">Annual ($39/mo)</button></div>
      </main>`
    ),
  },

  'block-admin-ops-console': {
    react: (n) => `import * as React from 'react';

export interface ${n}Props { title?: string; }

export function ${n}({ title = 'Operations Console' }: ${n}Props) {
  const [filter, setFilter] = React.useState<'all' | 'healthy'>('all');
  return (
    <div data-block="block-admin-ops-console" className="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <main id="main-content" className="mx-auto grid max-w-6xl min-w-0 grid-cols-1 gap-4 overflow-x-clip p-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg font-semibold">{title}</h1>
          <div className="flex gap-2">
            <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">All</button>
            <button type="button" aria-pressed={filter === 'healthy'} onClick={() => setFilter('healthy')} className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Healthy</button>
          </div>
        </header>
        <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <span className="text-xs text-[var(--text-muted)]">P95 Latency</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">42ms</p>
          </div>
          <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <span className="text-xs text-[var(--text-muted)]">Audit Pass Rate</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">99.4%</p>
          </div>
          <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <span className="text-xs text-[var(--text-muted)]">Active Nodes</span>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">18</p>
          </div>
        </section>
        <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
          <table className="w-full min-w-[480px] text-left text-xs">
            <thead><tr className="border-b border-[var(--border-hairline)]"><th className="py-2 pr-4">Service</th><th className="py-2 pr-4">Status</th><th className="py-2">Latency</th></tr></thead>
            <tbody><tr><td className="py-2 pr-4 font-mono">edge-gateway</td><td className="py-2 pr-4">Healthy</td><td className="py-2 font-mono tabular-nums">18ms</td></tr></tbody>
          </table>
        </div>
      </main>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const filter = ref<'all' | 'healthy'>('all');
</script>
<template>
  <div data-block="block-admin-ops-console" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
    <main id="main-content" class="mx-auto grid max-w-6xl min-w-0 grid-cols-1 gap-4 overflow-x-clip p-4">
      <header class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-lg font-semibold">Operations Console</h1>
        <button type="button" :aria-pressed="filter === 'healthy'" @click="filter = filter === 'all' ? 'healthy' : 'all'" class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{{ filter }}</button>
      </header>
      <div class="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <table class="w-full min-w-[480px] text-left text-xs">
          <thead><tr><th class="py-2 pr-4">Service</th><th class="py-2">Latency</th></tr></thead>
          <tbody><tr><td class="py-2 pr-4 font-mono">edge-gateway</td><td class="py-2 font-mono tabular-nums">18ms</td></tr></tbody>
        </table>
      </div>
    </main>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  let filter = $state<'all' | 'healthy'>('all');
</script>
<div data-block="block-admin-ops-console" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
  <main id="main-content" class="mx-auto grid max-w-6xl min-w-0 grid-cols-1 gap-4 overflow-x-clip p-4">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-lg font-semibold">Operations Console</h1>
      <button type="button" aria-pressed={filter === 'healthy'} onclick={() => (filter = filter === 'all' ? 'healthy' : 'all')} class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{filter}</button>
    </header>
    <div class="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <table class="w-full min-w-[480px] text-left text-xs">
        <thead><tr><th class="py-2 pr-4">Service</th><th class="py-2">Latency</th></tr></thead>
        <tbody><tr><td class="py-2 pr-4 font-mono">edge-gateway</td><td class="py-2 font-mono tabular-nums">18ms</td></tr></tbody>
      </table>
    </div>
  </main>
</div>`,
    wc: (tag, cls) => wcBlockShell(
      tag,
      cls,
      `.kpis { display: grid; grid-template-columns: 1fr; gap: 0.75rem; } @media (min-width: 768px) { .kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); } }`,
      `<main id="main-content" data-block="block-admin-ops-console">
        <div style="display:flex;justify-content:space-between;align-items:center;"><strong>Operations Console</strong><button type="button" class="btn">Healthy</button></div>
        <div class="kpis"><div class="panel">P95: 42ms</div><div class="panel">Pass: 99.4%</div><div class="panel">Nodes: 18</div></div>
        <div class="panel table-wrap"><table><thead><tr><th>Service</th><th>Latency</th></tr></thead><tbody><tr><td>edge-gateway</td><td>18ms</td></tr></tbody></table></div>
      </main>`
    ),
  },

  'block-settings-and-billing': {
    react: (n) => `import * as React from 'react';

export interface ${n}Props { workspaceName?: string; }

export function ${n}({ workspaceName = 'Precision Lab' }: ${n}Props) {
  const [name, setName] = React.useState(workspaceName);
  const [saved, setSaved] = React.useState(false);
  return (
    <div data-block="block-settings-and-billing" className="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <main id="main-content" className="mx-auto grid max-w-5xl min-w-0 grid-cols-1 gap-6 overflow-x-clip p-4">
        <header>
          <h1 className="text-lg font-semibold">Settings & Billing</h1>
        </header>
        <section className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
          <label htmlFor="ws-name" className="block text-xs font-medium">Workspace name</label>
          <input id="ws-name" type="text" value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} className="mt-1.5 min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" />
          <div className="mt-4 flex items-center gap-3">
            <button type="button" onClick={() => setSaved(true)} className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Save settings</button>
            {saved && <span role="status" aria-live="polite" className="text-xs text-[var(--text-muted)]">Saved</span>}
          </div>
        </section>
        <section className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
          <div role="meter" aria-label="Monthly token quota" aria-valuemin={0} aria-valuemax={1000000} aria-valuenow={680000} className="font-mono text-xs tabular-nums">680,000 / 1,000,000 tok</div>
        </section>
      </main>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const name = ref('Precision Lab');
const saved = ref(false);
</script>
<template>
  <div data-block="block-settings-and-billing" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
    <main id="main-content" class="mx-auto grid max-w-5xl min-w-0 grid-cols-1 gap-6 overflow-x-clip p-4">
      <h1 class="text-lg font-semibold">Settings & Billing</h1>
      <section class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
        <label for="vue-ws-name" class="block text-xs font-medium">Workspace name</label>
        <input id="vue-ws-name" v-model="name" type="text" class="mt-1.5 min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" />
        <button type="button" @click="saved = true" class="mt-4 min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Save settings</button>
        <span v-if="saved" role="status" aria-live="polite" class="ml-3 text-xs">Saved</span>
      </section>
    </main>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  let name = $state('Precision Lab');
  let saved = $state(false);
</script>
<div data-block="block-settings-and-billing" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
  <main id="main-content" class="mx-auto grid max-w-5xl min-w-0 grid-cols-1 gap-6 overflow-x-clip p-4">
    <h1 class="text-lg font-semibold">Settings & Billing</h1>
    <section class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
      <label for="sv-ws-name" class="block text-xs font-medium">Workspace name</label>
      <input id="sv-ws-name" bind:value={name} type="text" class="mt-1.5 min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" />
      <button type="button" onclick={() => (saved = true)} class="mt-4 min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Save settings</button>
      {#if saved}<span role="status" aria-live="polite" class="ml-3 text-xs">Saved</span>{/if}
    </section>
  </main>
</div>`,
    wc: (tag, cls) => wcBlockShell(
      tag,
      cls,
      ``,
      `<main id="main-content" data-block="block-settings-and-billing">
        <h1>Settings & Billing</h1>
        <section class="panel">
          <label for="wc-ws-name" style="display:block;font-size:0.75rem;margin-bottom:0.25rem;">Workspace name</label>
          <input id="wc-ws-name" class="field" type="text" value="Precision Lab" />
          <div style="margin-top:0.75rem;"><button type="button" class="btn" id="save-btn">Save settings</button></div>
        </section>
      </main>`
    ),
  },
  'block-ops-triage-workbench': {
    react: (n) => `import * as React from 'react';

export function ${n}() {
  const [filter, setFilter] = React.useState<'all' | 'urgent' | 'needs-review'>('all');
  const [selectedId, setSelectedId] = React.useState('TRG-4018');
  const [statusNote, setStatusNote] = React.useState('Ready');
  const items = [
    { id: 'TRG-4018', title: 'Checkout VAT exemption mismatch', priority: 'urgent', timestamp: '2026-12-17 09:42' },
    { id: 'TRG-4017', title: 'Role permission boundary review', priority: 'needs-review', timestamp: '2026-12-17 09:15' },
  ];
  const visible = items.filter((item) => filter === 'all' || item.priority === filter);
  const active = visible.find((item) => item.id === selectedId) ?? visible[0];

  return (
    <div data-block="block-ops-triage-workbench" className="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:min-h-11 focus:rounded-lg focus:bg-[var(--brand-primary)] focus:px-4 focus:py-2 focus:text-[var(--brand-foreground)]">
        Skip to content
      </a>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3">
        <span className="text-sm font-semibold">Operations Triage Workbench</span>
        <span role="status" aria-live="polite" className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {statusNote}
        </span>
      </header>
      <main id="main-content" className="mx-auto grid max-w-6xl min-w-0 grid-cols-1 gap-4 overflow-x-clip p-4 lg:grid-cols-12">
        <section className="min-w-0 space-y-3 lg:col-span-7">
          <div role="tablist" aria-label="Queue filter" className="inline-flex flex-wrap gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1">
            {(['all', 'urgent', 'needs-review'] as const).map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className="min-h-11 touch-manipulation rounded-md px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                {f}
              </button>
            ))}
          </div>
          <div role="listbox" aria-label="Triage queue" className="space-y-2">
            {visible.map((item) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={active?.id === item.id}
                onClick={() => setSelectedId(item.id)}
                className="flex min-h-11 w-full touch-manipulation flex-col gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <div className="flex w-full justify-between font-mono text-xs tabular-nums">
                  <span>{item.id}</span>
                  <span>{item.timestamp}</span>
                </div>
                <span className="text-sm font-medium">{item.title}</span>
              </button>
            ))}
          </div>
        </section>
        <aside className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:sticky lg:top-6 lg:col-span-5">
          <h1 className="font-mono text-xs tabular-nums text-[var(--brand-primary)]">{active?.id}</h1>
          <p className="mt-1 text-base font-semibold">{active?.title}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStatusNote('Approved ' + (active?.id ?? ''))}
              className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              Approve
            </button>
            <button
              type="button"
              onClick={() => setStatusNote('Assigned ' + (active?.id ?? ''))}
              className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              Assign
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { computed, ref } from 'vue';
const items = [
  { id: 'TRG-4018', title: 'Checkout VAT exemption mismatch', priority: 'urgent', timestamp: '2026-12-17 09:42' },
  { id: 'TRG-4017', title: 'Role permission boundary review', priority: 'needs-review', timestamp: '2026-12-17 09:15' },
];
const filter = ref<'all' | 'urgent' | 'needs-review'>('all');
const selectedId = ref(items[0].id);
const statusNote = ref('Ready');
const visible = computed(() => items.filter((i) => filter.value === 'all' || i.priority === filter.value));
const active = computed(() => visible.value.find((i) => i.id === selectedId.value) ?? visible.value[0]);
</script>
<template>
  <div data-block="block-ops-triage-workbench" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
    <main id="main-content" class="mx-auto grid max-w-6xl min-w-0 grid-cols-1 gap-4 overflow-x-clip p-4 lg:grid-cols-12">
      <section class="min-w-0 space-y-3 lg:col-span-7">
        <div role="tablist" aria-label="Queue filter" class="inline-flex gap-1">
          <button v-for="f in ['all', 'urgent', 'needs-review']" :key="f" type="button" role="tab" :aria-selected="filter === f" @click="filter = f as any" class="min-h-11 touch-manipulation rounded-md px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{{ f }}</button>
        </div>
        <div role="listbox" aria-label="Triage queue" class="space-y-2">
          <button v-for="item in visible" :key="item.id" type="button" role="option" :aria-selected="active?.id === item.id" @click="selectedId = item.id" class="flex min-h-11 w-full touch-manipulation flex-col gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
            <span class="font-mono text-xs tabular-nums">{{ item.id }}</span>
            <span class="text-sm font-medium">{{ item.title }}</span>
          </button>
        </div>
      </section>
      <aside class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-5">
        <h1 class="font-mono text-xs tabular-nums">{{ active?.id }}</h1>
        <p class="mt-1 text-base font-semibold">{{ active?.title }}</p>
        <p role="status" aria-live="polite" class="mt-2 text-xs text-[var(--text-muted)]">{{ statusNote }}</p>
        <button type="button" @click="statusNote = 'Approved'" class="mt-4 min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Approve</button>
      </aside>
    </main>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  const items = [
    { id: 'TRG-4018', title: 'Checkout VAT exemption mismatch', priority: 'urgent', timestamp: '2026-12-17 09:42' },
    { id: 'TRG-4017', title: 'Role permission boundary review', priority: 'needs-review', timestamp: '2026-12-17 09:15' },
  ];
  let filter = $state<'all' | 'urgent' | 'needs-review'>('all');
  let selectedId = $state(items[0].id);
  let statusNote = $state('Ready');
  let visible = $derived(items.filter((i) => filter === 'all' || i.priority === filter));
  let active = $derived(visible.find((i) => i.id === selectedId) ?? visible[0]);
</script>
<div data-block="block-ops-triage-workbench" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
  <main id="main-content" class="mx-auto grid max-w-6xl min-w-0 grid-cols-1 gap-4 overflow-x-clip p-4 lg:grid-cols-12">
    <section class="min-w-0 space-y-3 lg:col-span-7">
      <div role="tablist" aria-label="Queue filter" class="inline-flex gap-1">
        {#each ['all', 'urgent', 'needs-review'] as f}
          <button type="button" role="tab" aria-selected={filter === f} onclick={() => (filter = f as any)} class="min-h-11 touch-manipulation rounded-md px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{f}</button>
        {/each}
      </div>
      <div role="listbox" aria-label="Triage queue" class="space-y-2">
        {#each visible as item (item.id)}
          <button type="button" role="option" aria-selected={active?.id === item.id} onclick={() => (selectedId = item.id)} class="flex min-h-11 w-full touch-manipulation flex-col gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
            <span class="font-mono text-xs tabular-nums">{item.id}</span>
            <span class="text-sm font-medium">{item.title}</span>
          </button>
        {/each}
      </div>
    </section>
    <aside class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-5">
      <h1 class="font-mono text-xs tabular-nums">{active?.id}</h1>
      <p class="mt-1 text-base font-semibold">{active?.title}</p>
      <p role="status" aria-live="polite" class="mt-2 text-xs text-[var(--text-muted)]">{statusNote}</p>
      <button type="button" onclick={() => (statusNote = 'Approved')} class="mt-4 min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Approve</button>
    </aside>
  </main>
</div>`,
    wc: (tag, cls) => wcBlockShell(
      tag,
      cls,
      `@media (min-width: 960px) { main { grid-template-columns: 7fr 5fr; } }`,
      `<main id="main-content" data-block="block-ops-triage-workbench">
        <section class="panel">
          <div role="tablist" aria-label="Queue filter"><button type="button" class="btn" role="tab" aria-selected="true">All</button> <button type="button" class="btn-ghost" role="tab" aria-selected="false">Urgent</button></div>
          <div role="listbox" aria-label="Triage queue" style="margin-top:0.75rem;"><button type="button" class="btn-ghost" role="option" aria-selected="true" style="width:100%;text-align:left;font-variant-numeric:tabular-nums;">TRG-4018 Checkout VAT exemption mismatch</button></div>
        </section>
        <aside class="panel">
          <h1>TRG-4018</h1>
          <p>Reverse-charge tax ID validation mismatch.</p>
          <button type="button" class="btn">Approve</button>
        </aside>
      </main>`
    ),
  },
  'block-async-analytics-workbench': {
    react: (n) => `import * as React from 'react';

export function ${n}() {
  const [lifecycle, setLifecycle] = React.useState<'populated' | 'loading' | 'empty' | 'error'>('populated');
  const [query, setQuery] = React.useState('');
  const rows = [
    { id: 'dep-901', service: 'edge-router-v4', region: 'iad-01', p95: 24 },
    { id: 'dep-902', service: 'token-compiler-api', region: 'fra-02', p95: 31 },
  ];
  const visible = rows.filter((r) => !query.trim() || r.service.includes(query.trim().toLowerCase()));

  return (
    <div data-block="block-async-analytics-workbench" className="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:min-h-11 focus:rounded-lg focus:bg-[var(--brand-primary)] focus:px-4 focus:py-2 focus:text-[var(--brand-foreground)]">
        Skip to content
      </a>
      <main id="main-content" className="mx-auto max-w-6xl min-w-0 space-y-4 overflow-x-clip p-4">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
          <h1 className="text-base font-semibold">Async Analytics &amp; Lifecycle Workbench</h1>
          <div role="tablist" aria-label="Lifecycle state" className="flex flex-wrap gap-1.5">
            {(['populated', 'loading', 'empty', 'error'] as const).map((st) => (
              <button
                key={st}
                type="button"
                role="tab"
                aria-selected={lifecycle === st}
                onClick={() => setLifecycle(st)}
                className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
              >
                {st}
              </button>
            ))}
          </div>
        </header>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <div className="font-mono text-xs text-[var(--text-muted)]">Mean p95</div>
            <div className="mt-1 text-xl font-semibold tabular-nums">28 ms</div>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <div className="font-mono text-xs text-[var(--text-muted)]">Nodes</div>
            <div className="mt-1 text-xl font-semibold tabular-nums">{visible.length}</div>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <label htmlFor="wb-search" className="sr-only">Filter services</label>
            <input
              id="wb-search"
              type="search"
              aria-label="Filter services"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (!e.nativeEvent.isComposing && e.keyCode !== 229 && e.key === 'Escape') setQuery('');
              }}
              placeholder="Filter services..."
              className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            />
          </div>
        </div>
        {lifecycle === 'loading' ? (
          <div aria-busy="true" className="space-y-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <div className="h-10 animate-pulse rounded bg-[var(--surface-canvas)] motion-reduce:animate-none" />
          </div>
        ) : lifecycle === 'error' ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <span className="text-xs">Stream timeout (req_84f1c20a)</span>
            <button type="button" onClick={() => setLifecycle('populated')} className="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Retry</button>
          </div>
        ) : lifecycle === 'empty' || visible.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 text-center text-xs">
            <p>No matching deployments</p>
            <button type="button" onClick={() => { setQuery(''); setLifecycle('populated'); }} className="mt-3 min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Reset</button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead><tr className="border-b border-[var(--border-hairline)]"><th className="px-3 py-2">Service</th><th className="px-3 py-2">Region</th><th className="px-3 py-2 text-right">p95</th></tr></thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r.id} className="border-b border-[var(--border-hairline)] last:border-b-0">
                    <td className="px-3 py-2 font-mono">{r.service}</td>
                    <td className="px-3 py-2 font-mono">{r.region}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{r.p95} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { computed, ref } from 'vue';
const lifecycle = ref<'populated' | 'loading' | 'empty' | 'error'>('populated');
const query = ref('');
const rows = [
  { id: 'dep-901', service: 'edge-router-v4', region: 'iad-01', p95: 24 },
  { id: 'dep-902', service: 'token-compiler-api', region: 'fra-02', p95: 31 },
];
const visible = computed(() => rows.filter((r) => !query.value.trim() || r.service.includes(query.value.trim().toLowerCase())));
</script>
<template>
  <div data-block="block-async-analytics-workbench" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
    <main id="main-content" class="mx-auto max-w-6xl min-w-0 space-y-4 overflow-x-clip p-4">
      <header class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <h1 class="text-base font-semibold">Async Analytics Workbench</h1>
        <div role="tablist" aria-label="Lifecycle state" class="flex flex-wrap gap-1.5">
          <button v-for="st in ['populated', 'loading', 'empty', 'error']" :key="st" type="button" role="tab" :aria-selected="lifecycle === st" @click="lifecycle = st as any" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{{ st }}</button>
        </div>
      </header>
      <div v-if="lifecycle === 'loading'" aria-busy="true" class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <div class="h-10 animate-pulse rounded bg-[var(--surface-canvas)] motion-reduce:animate-none" />
      </div>
      <div v-else-if="lifecycle === 'error'" role="alert" class="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <span class="text-xs">Stream timeout (req_84f1c20a)</span>
        <button type="button" @click="lifecycle = 'populated'" class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Retry</button>
      </div>
      <div v-else-if="lifecycle === 'empty' || visible.length === 0" class="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 text-center text-xs">
        <button type="button" @click="query = ''; lifecycle = 'populated'" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Reset</button>
      </div>
      <div v-else class="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
        <table class="w-full border-collapse text-left text-xs">
          <thead><tr class="border-b border-[var(--border-hairline)]"><th class="px-3 py-2">Service</th><th class="px-3 py-2">Region</th><th class="px-3 py-2 text-right">p95</th></tr></thead>
          <tbody>
            <tr v-for="r in visible" :key="r.id" class="border-b border-[var(--border-hairline)] last:border-b-0">
              <td class="px-3 py-2 font-mono">{{ r.service }}</td><td class="px-3 py-2 font-mono">{{ r.region }}</td><td class="px-3 py-2 text-right font-mono tabular-nums">{{ r.p95 }} ms</td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  const rows = [
    { id: 'dep-901', service: 'edge-router-v4', region: 'iad-01', p95: 24 },
    { id: 'dep-902', service: 'token-compiler-api', region: 'fra-02', p95: 31 },
  ];
  let lifecycle = $state<'populated' | 'loading' | 'empty' | 'error'>('populated');
</script>
<div data-block="block-async-analytics-workbench" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
  <main id="main-content" class="mx-auto max-w-6xl min-w-0 space-y-4 overflow-x-clip p-4">
    <header class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <h1 class="text-base font-semibold">Async Analytics Workbench</h1>
      <div role="tablist" aria-label="Lifecycle state" class="flex flex-wrap gap-1.5">
        {#each ['populated', 'loading', 'empty', 'error'] as st}
          <button type="button" role="tab" aria-selected={lifecycle === st} onclick={() => (lifecycle = st as any)} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{st}</button>
        {/each}
      </div>
    </header>
    {#if lifecycle === 'loading'}
      <div aria-busy="true" class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <div class="h-10 animate-pulse rounded bg-[var(--surface-canvas)] motion-reduce:animate-none"></div>
      </div>
    {:else if lifecycle === 'error'}
      <div role="alert" class="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <span class="text-xs">Stream timeout (req_84f1c20a)</span>
        <button type="button" onclick={() => (lifecycle = 'populated')} class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Retry</button>
      </div>
    {:else if lifecycle === 'empty'}
      <div class="rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 text-center text-xs">
        <button type="button" onclick={() => (lifecycle = 'populated')} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Reset</button>
      </div>
    {:else}
      <div class="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
        <table class="w-full border-collapse text-left text-xs">
          <thead><tr class="border-b border-[var(--border-hairline)]"><th class="px-3 py-2">Service</th><th class="px-3 py-2">Region</th><th class="px-3 py-2 text-right">p95</th></tr></thead>
          <tbody>
            {#each rows as r (r.id)}
              <tr class="border-b border-[var(--border-hairline)] last:border-b-0">
                <td class="px-3 py-2 font-mono">{r.service}</td><td class="px-3 py-2 font-mono">{r.region}</td><td class="px-3 py-2 text-right font-mono tabular-nums">{r.p95} ms</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </main>
</div>`,
    wc: (tag, cls) => wcBlockShell(
      tag,
      cls,
      `.kpi-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.75rem; } @media (min-width: 640px) { .kpi-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }`,
      `<main id="main-content" data-block="block-async-analytics-workbench">
        <section class="panel"><h1>Async Analytics Workbench</h1><div role="tablist" aria-label="Lifecycle state"><button type="button" class="btn" role="tab" aria-selected="true">Populated</button> <button type="button" class="btn-ghost" role="tab" aria-selected="false">Error</button></div></section>
        <section class="panel table-wrap"><table><thead><tr><th>Service</th><th>Region</th><th>p95</th></tr></thead><tbody><tr><td>edge-router-v4</td><td>iad-01</td><td style="font-variant-numeric:tabular-nums;">24 ms</td></tr></tbody></table></section>
      </main>`
    ),
  },
  'block-booking-and-onboarding-flow': {
    react: (n) => `import { useState } from 'react';

export function ${n}() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [tier, setTier] = useState('Starter Onboarding');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <div data-block="block-booking-and-onboarding-flow" className="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <main id="main-content" className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-12">
        <section className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-7">
          <p className="font-mono text-xs text-[var(--brand-primary)]">Step {step} of 3</p>
          <h1 className="text-lg font-semibold">Booking & Onboarding Flow</h1>
          {step === 1 ? (
            <button type="button" onClick={() => { setTier('Architecture Review'); setStep(2); }} className="min-h-11 w-full touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-2 text-left text-sm">
              Select Architecture Review (Wed 14:30 UTC)
            </button>
          ) : step === 2 ? (
            <div className="space-y-3">
              <input aria-label="Full Name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" placeholder="Full Name" />
              <input aria-label="Work Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" placeholder="ada@precisionlab.dev" />
              <button type="button" onClick={() => setStep(3)} className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)]">Review Booking</button>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setIsSubmitting(true); }} className="space-y-3">
              <p className="text-sm">{tier} — {name} ({email})</p>
              <button type="submit" disabled={isSubmitting} className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)] disabled:opacity-60">Confirm Booking</button>
            </form>
          )}
        </section>
        <aside className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold">Trust & SLA Guarantees</h2>
          <p className="mt-2 text-xs text-[var(--text-muted)]">SOC2 Type II verified · Instant calendar hold · Double-submit guarded.</p>
        </aside>
      </main>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const step = ref<1 | 2 | 3>(1);
const tier = ref('Starter Onboarding');
const name = ref('');
const email = ref('');
const isSubmitting = ref(false);
</script>
<template>
  <div data-block="block-booking-and-onboarding-flow" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
    <main id="main-content" class="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-12">
      <section class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-7">
        <p class="font-mono text-xs text-[var(--brand-primary)]">Step {{ step }} of 3</p>
        <h1 class="text-lg font-semibold">Booking & Onboarding Flow</h1>
        <button v-if="step === 1" type="button" class="min-h-11 w-full touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-left text-sm" @click="tier = 'Architecture Review'; step = 2">Select Architecture Review</button>
        <div v-else-if="step === 2" class="space-y-3">
          <input v-model="name" aria-label="Full Name" autocomplete="name" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] px-3 text-base md:text-sm" placeholder="Full Name" />
          <input v-model="email" aria-label="Work Email" type="email" autocomplete="email" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] px-3 text-base md:text-sm" placeholder="ada@precisionlab.dev" />
          <button type="button" class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)]" @click="step = 3">Review Booking</button>
        </div>
        <form v-else class="space-y-3" @submit.prevent="isSubmitting = true">
          <p class="text-sm">{{ tier }} — {{ name }} ({{ email }})</p>
          <button type="submit" :disabled="isSubmitting" class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)] disabled:opacity-60">Confirm Booking</button>
        </form>
      </section>
      <aside class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-5">
        <h2 class="text-sm font-semibold">Trust & SLA Guarantees</h2>
      </aside>
    </main>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  let step = $state<1 | 2 | 3>(1);
  let tier = $state('Starter Onboarding');
  let name = $state('');
  let email = $state('');
  let isSubmitting = $state(false);
</script>
<div data-block="block-booking-and-onboarding-flow" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
  <main id="main-content" class="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-12">
    <section class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-7">
      <p class="font-mono text-xs text-[var(--brand-primary)]">Step {step} of 3</p>
      <h1 class="text-lg font-semibold">Booking & Onboarding Flow</h1>
      {#if step === 1}
        <button type="button" class="min-h-11 w-full touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-left text-sm" onclick={() => { tier = 'Architecture Review'; step = 2; }}>Select Architecture Review</button>
      {:else if step === 2}
        <div class="space-y-3">
          <input bind:value={name} aria-label="Full Name" autocomplete="name" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] px-3 text-base md:text-sm" placeholder="Full Name" />
          <input bind:value={email} aria-label="Work Email" type="email" autocomplete="email" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] px-3 text-base md:text-sm" placeholder="ada@precisionlab.dev" />
          <button type="button" class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)]" onclick={() => (step = 3)}>Review Booking</button>
        </div>
      {:else}
        <form class="space-y-3" onsubmit={(e) => { e.preventDefault(); isSubmitting = true; }}>
          <p class="text-sm">{tier} — {name} ({email})</p>
          <button type="submit" disabled={isSubmitting} class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)] disabled:opacity-60">Confirm Booking</button>
        </form>
      {/if}
    </section>
    <aside class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-5">
      <h2 class="text-sm font-semibold">Trust & SLA Guarantees</h2>
    </aside>
  </main>
</div>`,
    wc: (tag, cls) => wcBlockShell(
      tag,
      cls,
      `.field { min-height: 44px; width: 100%; padding: 0.5rem 0.75rem; border: 1px solid var(--border-hairline, #e4e4e7); border-radius: 0.5rem; font-size: 1rem; margin-bottom: 0.5rem; }`,
      `<main id="main-content" data-block="block-booking-and-onboarding-flow">
        <section class="panel"><h1>Booking & Onboarding Flow</h1><p>Step 1 of 3</p><button type="button" class="btn">Select Architecture Review</button></section>
        <aside class="panel"><h2>Trust & SLA Guarantees</h2></aside>
      </main>`
    ),
  },
  'block-product-analytics-and-kanban': {
    react: (n) => `import * as React from 'react';

export interface ${n}Props {
  workspaceTitle?: string;
}

export function ${n}({ workspaceTitle = 'Product Analytics & Kanban Operations Workbench' }: ${n}Props) {
  const [timeframe, setTimeframe] = React.useState<'24h' | '7d'>('24h');
  const [showTable, setShowTable] = React.useState(false);
  const [cards, setCards] = React.useState([
    { id: 'c1', title: 'Investigate p95 spike', col: 0 },
    { id: 'c2', title: 'Ship telemetry table', col: 1 },
  ]);
  const cols = ['Backlog', 'In Progress', 'Review', 'Done'];

  function moveCard(id: string, delta: -1 | 1) {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, col: Math.max(0, Math.min(cols.length - 1, c.col + delta)) } : c))
    );
  }

  return (
    <div data-block="block-product-analytics-and-kanban" className="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3">
        <span className="text-sm font-semibold">{workspaceTitle}</span>
        <div className="flex gap-2">
          <button type="button" aria-pressed={timeframe === '24h'} onClick={() => setTimeframe('24h')} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums">24h</button>
          <button type="button" aria-pressed={timeframe === '7d'} onClick={() => setTimeframe('7d')} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums">7d</button>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-6xl min-w-0 space-y-6 overflow-x-clip p-4">
        <section className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-base font-semibold">Telemetry Overview ({timeframe})</h1>
            <button type="button" aria-expanded={showTable} onClick={() => setShowTable((v) => !v)} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium">
              {showTable ? 'Hide table' : 'Data table'}
            </button>
          </div>
          <svg role="img" aria-label="Product analytics time-series chart" viewBox="0 0 320 100" className="mt-3 h-36 w-full">
            <title>Product analytics time-series</title>
            <polyline fill="none" stroke="var(--brand-primary)" strokeWidth={2} points="20,70 110,45 200,30 290,50" />
          </svg>
          {showTable && (
            <div className="mt-3 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
              <table className="w-full text-left text-xs">
                <thead><tr className="border-b border-[var(--border-hairline)]"><th scope="col" className="px-3 py-2">Interval</th><th scope="col" className="px-3 py-2">Throughput</th></tr></thead>
                <tbody><tr><th scope="row" className="px-3 py-2 font-mono tabular-nums">00:00</th><td className="px-3 py-2 font-mono tabular-nums">420 req/s</td></tr></tbody>
              </table>
            </div>
          )}
        </section>
        <section className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
          <h2 className="text-base font-semibold">Operations Kanban</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {cols.map((colName, colIdx) => (
              <div key={colName} className="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider">{colName}</h3>
                <ul className="mt-2 space-y-2">
                  {cards.filter((c) => c.col === colIdx).map((card) => (
                    <li key={card.id} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5 text-xs">
                      <p className="font-medium">{card.title}</p>
                      <div className="mt-2 flex gap-1">
                        <button type="button" disabled={colIdx === 0} onClick={() => moveCard(card.id, -1)} className="min-h-11 min-w-11 touch-manipulation rounded border border-[var(--border-hairline)] px-2 disabled:opacity-40">Left</button>
                        <button type="button" disabled={colIdx === cols.length - 1} onClick={() => moveCard(card.id, 1)} className="min-h-11 min-w-11 touch-manipulation rounded border border-[var(--border-hairline)] px-2 disabled:opacity-40">Right</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const timeframe = ref<'24h' | '7d'>('24h');
const showTable = ref(false);
const cols = ['Backlog', 'In Progress', 'Review', 'Done'];
const cards = ref([
  { id: 'c1', title: 'Investigate p95 spike', col: 0 },
  { id: 'c2', title: 'Ship telemetry table', col: 1 },
]);
function moveCard(id: string, delta: -1 | 1) {
  cards.value = cards.value.map((c) => (c.id === id ? { ...c, col: Math.max(0, Math.min(cols.length - 1, c.col + delta)) } : c));
}
</script>
<template>
  <div data-block="block-product-analytics-and-kanban" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
    <header class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3">
      <span class="text-sm font-semibold">Product Analytics &amp; Kanban Operations Workbench</span>
      <div class="flex gap-2">
        <button type="button" :aria-pressed="timeframe === '24h'" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums" @click="timeframe = '24h'">24h</button>
        <button type="button" :aria-pressed="timeframe === '7d'" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums" @click="timeframe = '7d'">7d</button>
      </div>
    </header>
    <main id="main-content" class="mx-auto max-w-6xl min-w-0 space-y-6 overflow-x-clip p-4">
      <section class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h1 class="text-base font-semibold">Telemetry Overview ({{ timeframe }})</h1>
          <button type="button" :aria-expanded="showTable" class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium" @click="showTable = !showTable">{{ showTable ? 'Hide table' : 'Data table' }}</button>
        </div>
        <svg role="img" aria-label="Product analytics time-series chart" viewBox="0 0 320 100" class="mt-3 h-36 w-full"><title>Product analytics time-series</title><polyline fill="none" stroke="var(--brand-primary)" stroke-width="2" points="20,70 110,45 200,30 290,50" /></svg>
      </section>
      <section class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <h2 class="text-base font-semibold">Operations Kanban</h2>
        <div class="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div v-for="(colName, colIdx) in cols" :key="colName" class="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
            <h3 class="text-xs font-semibold uppercase tracking-wider">{{ colName }}</h3>
            <ul class="mt-2 space-y-2">
              <li v-for="card in cards.filter((c) => c.col === colIdx)" :key="card.id" class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5 text-xs">
                <p class="font-medium">{{ card.title }}</p>
                <div class="mt-2 flex gap-1">
                  <button type="button" :disabled="colIdx === 0" class="min-h-11 min-w-11 touch-manipulation rounded border border-[var(--border-hairline)] px-2 disabled:opacity-40" @click="moveCard(card.id, -1)">Left</button>
                  <button type="button" :disabled="colIdx === cols.length - 1" class="min-h-11 min-w-11 touch-manipulation rounded border border-[var(--border-hairline)] px-2 disabled:opacity-40" @click="moveCard(card.id, 1)">Right</button>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  let timeframe = $state<'24h' | '7d'>('24h');
  let showTable = $state(false);
  const cols = ['Backlog', 'In Progress', 'Review', 'Done'];
  let cards = $state([
    { id: 'c1', title: 'Investigate p95 spike', col: 0 },
    { id: 'c2', title: 'Ship telemetry table', col: 1 },
  ]);
  function moveCard(id: string, delta: -1 | 1) {
    cards = cards.map((c) => (c.id === id ? { ...c, col: Math.max(0, Math.min(cols.length - 1, c.col + delta)) } : c));
  }
</script>
<div data-block="block-product-analytics-and-kanban" class="min-h-dvh min-w-0 overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)]">
  <header class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3">
    <span class="text-sm font-semibold">Product Analytics &amp; Kanban Operations Workbench</span>
    <div class="flex gap-2">
      <button type="button" aria-pressed={timeframe === '24h'} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums" onclick={() => (timeframe = '24h')}>24h</button>
      <button type="button" aria-pressed={timeframe === '7d'} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums" onclick={() => (timeframe = '7d')}>7d</button>
    </div>
  </header>
  <main id="main-content" class="mx-auto max-w-6xl min-w-0 space-y-6 overflow-x-clip p-4">
    <section class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h1 class="text-base font-semibold">Telemetry Overview ({timeframe})</h1>
        <button type="button" aria-expanded={showTable} class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium" onclick={() => (showTable = !showTable)}>{showTable ? 'Hide table' : 'Data table'}</button>
      </div>
      <svg role="img" aria-label="Product analytics time-series chart" viewBox="0 0 320 100" class="mt-3 h-36 w-full"><title>Product analytics time-series</title><polyline fill="none" stroke="var(--brand-primary)" stroke-width="2" points="20,70 110,45 200,30 290,50" /></svg>
    </section>
    <section class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <h2 class="text-base font-semibold">Operations Kanban</h2>
      <div class="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {#each cols as colName, colIdx (colName)}
          <div class="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
            <h3 class="text-xs font-semibold uppercase tracking-wider">{colName}</h3>
            <ul class="mt-2 space-y-2">
              {#each cards.filter((c) => c.col === colIdx) as card (card.id)}
                <li class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5 text-xs">
                  <p class="font-medium">{card.title}</p>
                  <div class="mt-2 flex gap-1">
                    <button type="button" disabled={colIdx === 0} class="min-h-11 min-w-11 touch-manipulation rounded border border-[var(--border-hairline)] px-2 disabled:opacity-40" onclick={() => moveCard(card.id, -1)}>Left</button>
                    <button type="button" disabled={colIdx === cols.length - 1} class="min-h-11 min-w-11 touch-manipulation rounded border border-[var(--border-hairline)] px-2 disabled:opacity-40" onclick={() => moveCard(card.id, 1)}>Right</button>
                  </div>
                </li>
              {/each}
            </ul>
          </div>
        {/each}
      </div>
    </section>
  </main>
</div>`,
    wc: (tag, cls) => wcBlockShell(
      tag,
      cls,
      `.board { display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 0.75rem; } @media (min-width: 768px) { .board { grid-template-columns: repeat(2, minmax(0, 1fr)); } } @media (min-width: 1280px) { .board { grid-template-columns: repeat(4, minmax(0, 1fr)); } }`,
      `<main id="main-content" data-block="block-product-analytics-and-kanban">
        <section class="panel"><h1>Product Analytics &amp; Kanban Operations Workbench</h1><svg role="img" aria-label="Telemetry chart" viewBox="0 0 320 100" style="width:100%;height:8rem"><title>Telemetry chart</title><polyline fill="none" stroke="var(--brand-primary, #0069ff)" stroke-width="2" points="20,70 110,45 200,30 290,50" /></svg></section>
        <section class="panel"><h2>Operations Kanban</h2><div class="board"><div><h3>Backlog</h3></div><div><h3>In Progress</h3></div><div><h3>Review</h3></div><div><h3>Done</h3></div></div></section>
      </main>`
    ),
  },
};

export const PAGE_BLOCKS = [
  {
    slug: 'block-ai-chat-studio',
    name: 'AI Chat Studio Block',
    type: 'registry:block',
    category: 'ai-agent',
    tags: ['ai', 'chat', 'composer', 'diff-review', 'app-shell'],
    aesthetics: ['Obsidian Dark', 'Crisp Light', 'Precision Telemetry'],
    motionLevel: 'subtle',
    description:
      'Full-page AI chat studio composing responsive app shell, streaming agent surface, diff approval review, and multimodal prompt composer.',
    dependencies: ['lucide-react'],
    registryDependencies: [
      'responsive-app-shell',
      'ai-agent-surface',
      'ai-approval-and-diff-review',
      'ai-prompt-composer',
    ],
    agentPrompt:
      'Compose the AI Chat Studio block inside a single <main id="main-content"> with overflow-x-clip, min-w-0, and 375px single-column stacking. Wire responsive-app-shell, ai-agent-surface, ai-approval-and-diff-review, and ai-prompt-composer with semantic OKLCH tokens and >= 44px touch targets.',
  },
  {
    slug: 'block-saas-landing',
    name: 'SaaS Landing Page Block',
    type: 'registry:block',
    category: 'editorial-ops',
    tags: ['landing', 'hero', 'bento', 'pricing', 'footer'],
    aesthetics: ['Obsidian Dark', 'Crisp Light', 'Editorial Precision'],
    motionLevel: 'subtle',
    description:
      'Full-page SaaS landing architecture composing navigation chrome, cinematic wordmark, adaptive bento grid, pricing trust matrix, and footer.',
    dependencies: ['lucide-react'],
    registryDependencies: [
      'navigation-chrome',
      'cinematic-wordmark',
      'adaptive-bento-grid',
      'pricing-and-booking-trust',
      'footer-architectures',
    ],
    agentPrompt:
      'Compose the SaaS Landing block inside a single <main id="main-content"> with overflow-x-clip, min-w-0, and 375px single-column stacking. Wire navigation-chrome, cinematic-wordmark, adaptive-bento-grid, pricing-and-booking-trust, and footer-architectures.',
  },
  {
    slug: 'block-admin-ops-console',
    name: 'Admin Operations Console Block',
    type: 'registry:block',
    category: 'editorial-ops',
    tags: ['admin', 'console', 'kpi', 'table', 'filters'],
    aesthetics: ['Obsidian Dark', 'Crisp Light', 'Precision Telemetry'],
    motionLevel: 'minimal',
    description:
      'Full-page admin operations console composing responsive app shell, KPI sparkline telemetry, faceted filter wizard, data table, and surface patterns.',
    dependencies: ['lucide-react'],
    registryDependencies: [
      'responsive-app-shell',
      'kpi-and-sparkline-telemetry',
      'faceted-filter-and-wizard',
      'admin-data-table',
      'admin-surface-patterns',
    ],
    agentPrompt:
      'Compose the Admin Operations Console block inside a single <main id="main-content"> with overflow-x-clip, min-w-0, and 375px single-column stacking. Wire responsive-app-shell, kpi-and-sparkline-telemetry, faceted-filter-and-wizard, admin-data-table, and admin-surface-patterns.',
  },
  {
    slug: 'block-settings-and-billing',
    name: 'Settings & Billing Workspace Block',
    type: 'registry:block',
    category: 'controls',
    tags: ['settings', 'billing', 'quota', 'validation', 'feedback'],
    aesthetics: ['Obsidian Dark', 'Crisp Light'],
    motionLevel: 'minimal',
    description:
      'Full-page workspace settings and billing block composing responsive app shell, auth & settings flow, billing & quota plans, form validation kit, and feedback primitives.',
    dependencies: ['lucide-react'],
    registryDependencies: [
      'responsive-app-shell',
      'auth-and-settings-flow',
      'billing-and-quota-plans',
      'form-validation-kit',
      'feedback-primitives',
    ],
    agentPrompt:
      'Compose the Settings & Billing block inside a single <main id="main-content"> with overflow-x-clip, min-w-0, and 375px single-column stacking. Wire responsive-app-shell, auth-and-settings-flow, billing-and-quota-plans, form-validation-kit, and feedback-primitives.',
  },
  {
    slug: 'block-ops-triage-workbench',
    name: 'Operations Triage Workbench Block',
    type: 'registry:block',
    category: 'editorial-ops',
    tags: ['ops', 'triage', 'inspector', 'queue', 'combobox'],
    aesthetics: ['Obsidian Dark', 'Crisp Light', 'Precision Telemetry'],
    motionLevel: 'minimal',
    description:
      'Full-page operations triage workbench composing responsive app shell, split-pane triage inspector, accessible combobox, and feedback primitives.',
    dependencies: ['lucide-react'],
    registryDependencies: [
      'responsive-app-shell',
      'split-pane-triage-inspector',
      'accessible-combobox',
      'feedback-primitives',
    ],
    agentPrompt:
      'Compose the Operations Triage Workbench block inside a single <main id="main-content"> with overflow-x-clip, min-w-0, and 375px single-column stacking. Wire responsive-app-shell, split-pane-triage-inspector, accessible-combobox, and feedback-primitives with tabular-nums IDs and >= 44px touch targets.',
  },
  {
    slug: 'block-async-analytics-workbench',
    name: 'Async Analytics & Lifecycle Workbench',
    type: 'registry:block',
    category: 'editorial-ops',
    tags: ['async', 'analytics', 'telemetry', 'lifecycle', 'skeleton', 'error-recovery'],
    aesthetics: ['Obsidian Dark', 'Crisp Light', 'Precision Telemetry'],
    motionLevel: 'minimal',
    description:
      'Full-page async analytics workbench composing async-lifecycle-data-view, kpi-and-sparkline-telemetry, and responsive-app-shell across loading, empty, error, and populated states.',
    dependencies: ['lucide-react'],
    registryDependencies: [
      'async-lifecycle-data-view',
      'kpi-and-sparkline-telemetry',
      'responsive-app-shell',
    ],
    agentPrompt:
      'Compose the Async Analytics & Lifecycle Workbench block inside a single <main id="main-content"> with overflow-x-clip, min-w-0, and 375px single-column stacking. Wire async-lifecycle-data-view, kpi-and-sparkline-telemetry, and responsive-app-shell with all 4 async states (loading, empty, error, populated).',
  },
  {
    slug: 'block-booking-and-onboarding-flow',
    name: 'Booking & Onboarding Flow Block',
    type: 'registry:block',
    category: 'controls',
    tags: ['booking', 'onboarding', 'stepper', 'validation', 'trust'],
    aesthetics: ['Obsidian Dark', 'Crisp Light', 'Editorial Precision'],
    motionLevel: 'minimal',
    description:
      'Full-page 3-step progressive booking and onboarding block composing slot/tier selection, inline validation, double-submit confirmation, and trust SLA summary.',
    dependencies: ['lucide-react'],
    registryDependencies: [
      'progressive-booking-and-form-flow',
      'pricing-and-booking-trust',
      'form-validation-kit',
    ],
    agentPrompt:
      'Compose the Booking & Onboarding Flow block inside a single <main id="main-content"> with overflow-x-clip, min-w-0, and 375px single-column stacking. Wire progressive-booking-and-form-flow, pricing-and-booking-trust, and form-validation-kit with >= 44px touch targets, text-base md:text-sm inputs, IME-safe Enter, and double-submit guard.',
  },
  {
    slug: 'block-product-analytics-and-kanban',
    name: 'Product Analytics & Kanban Operations Workbench',
    type: 'registry:block',
    category: 'editorial-ops',
    tags: ['analytics', 'chart', 'telemetry', 'kanban', 'board', 'operations'],
    aesthetics: ['Obsidian Dark', 'Crisp Light', 'Precision Telemetry'],
    motionLevel: 'minimal',
    description:
      'Full-page operations workbench composing accessible-chart-and-telemetry, accessible-kanban-and-board, and responsive-app-shell with keyboard navigation and optimistic rollback.',
    dependencies: ['lucide-react'],
    registryDependencies: [
      'accessible-chart-and-telemetry',
      'accessible-kanban-and-board',
      'responsive-app-shell',
    ],
    agentPrompt:
      'Compose the Product Analytics & Kanban Operations Workbench block inside a single <main id="main-content"> with overflow-x-clip, min-w-0, and 375px single-column stacking. Wire accessible-chart-and-telemetry, accessible-kanban-and-board, and responsive-app-shell with keyboard point inspection, >= 44px touch move controls, and optimistic rollback.',
  },
];

export function adaptPageBlockForFramework(blockSlug, framework = 'react') {
  if (!SUPPORTED_FRAMEWORKS.includes(framework)) {
    throw new Error(
      `Unsupported framework "${framework}". Expected one of: ${SUPPORTED_FRAMEWORKS.join(', ')}.`
    );
  }
  const block = PAGE_BLOCKS.find((b) => b.slug === blockSlug);
  const template = BLOCK_TEMPLATES[blockSlug];
  if (!block || !template) {
    throw new Error(`Unknown page block "${blockSlug}".`);
  }

  const componentName = toPascalCase(blockSlug);
  const tagName = toKebabCase(blockSlug);
  const starterCode =
    framework === 'react'
      ? template.react(componentName)
      : framework === 'vue'
        ? template.vue(componentName)
        : framework === 'svelte'
          ? template.svelte(componentName)
          : template.wc(tagName, componentName);

  return {
    slug: block.slug,
    type: block.type,
    framework,
    registryDependencies: block.registryDependencies,
    promptAddendum: `${BLOCK_FRAMEWORK_RULES[framework]} ${block.agentPrompt}`,
    starterCode,
  };
}
