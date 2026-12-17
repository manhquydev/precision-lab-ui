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

const FRAMEWORK_RULES = {
  react:
    'Target React 18/19 + TypeScript with Precision Lab semantic CSS variables (--surface-canvas, --surface-elevated, --border-hairline, --text-primary, --brand-primary, --brand-foreground), >= 44px touch targets (touch-manipulation), and motion-reduce fallbacks.',
  vue:
    'Target Vue 3 Composition API (<script setup lang="ts">) with ref/computed reactivity, Precision Lab semantic CSS variables (--surface-canvas, --surface-elevated, --border-hairline, --text-primary, --brand-primary, --brand-foreground), >= 44px touch targets (touch-manipulation), and motion-reduce fallbacks.',
  svelte:
    'Target Svelte 5 runes ($props, $state, $derived, $effect) with <script lang="ts">, Precision Lab semantic CSS variables (--surface-canvas, --surface-elevated, --border-hairline, --text-primary, --brand-primary, --brand-foreground), >= 44px touch targets (touch-manipulation), and motion-reduce fallbacks.',
  'web-components':
    'Target a zero-dependency native HTMLElement Web Component with Shadow DOM, inheriting Precision Lab CSS custom properties, >= 44px touch targets (touch-action: manipulation), native <dialog>/popover="auto" where applicable, and @media (prefers-reduced-motion: reduce).',
};

function wcShell(tagName, className, styles, renderBody, setupScript = '') {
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
        :host { display: block; min-width: 0; font-family: inherit; color: var(--text-primary, #09090b); }
        * { box-sizing: border-box; }
        .surface { border: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-elevated, #f4f4f5); border-radius: 0.75rem; padding: 1.25rem; }
        .btn { min-height: 44px; min-width: 44px; padding: 0 1rem; border-radius: 0.5rem; border: 1px solid var(--border-hairline, #e4e4e7); background: var(--brand-primary, #0069ff); color: var(--brand-foreground, #ffffff); font-weight: 500; cursor: pointer; touch-action: manipulation; }
        .btn-ghost { min-height: 44px; min-width: 44px; padding: 0 0.75rem; border-radius: 0.5rem; border: 1px solid var(--border-hairline, #e4e4e7); background: transparent; color: var(--text-primary, #09090b); cursor: pointer; touch-action: manipulation; }
        .field { min-height: 44px; font-size: max(1rem, 16px); padding: 0 0.75rem; border-radius: 0.5rem; border: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-canvas, #ffffff); color: var(--text-primary, #09090b); }
        ${styles}
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { transition: none !important; animation: none !important; }
        }
      </style>
      ${renderBody}
    \`;
    ${setupScript}
  }
}
if (!customElements.get('${tagName}')) {
  customElements.define('${tagName}', ${className}Element);
}`;
}

const RECIPE_ADAPTERS = {
  'accessible-combobox': {
    addendum: 'WAI-ARIA 1.2 Combobox with role="combobox", aria-activedescendant, ArrowUp/ArrowDown, IME-safe Enter/Escape, order-preserving clear, and 44px option rows.',
    react: (n) => `import * as React from 'react';

export interface ComboboxOption { value: string; label: string; disabled?: boolean; }
export interface ${n}Props { label: string; options: ComboboxOption[]; value?: string; onChange?: (v: string) => void; }

export function ${n}({ label, options, value = '', onChange }: ${n}Props) {
  const listId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState(value);
  const [activeIdx, setActiveIdx] = React.useState(0);
  const filtered = React.useMemo(
    () => options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())),
    [options, query]
  );

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && open && filtered[activeIdx] && !filtered[activeIdx].disabled) {
      e.preventDefault();
      setQuery(filtered[activeIdx].label);
      onChange?.(filtered[activeIdx].value);
      setOpen(false);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <div data-slot="combobox" data-state={open ? 'open' : 'closed'} className="relative min-w-0">
      <label htmlFor={\`\${listId}-input\`} className="block text-sm font-medium text-[var(--text-primary)]">{label}</label>
      <div className="mt-1 flex items-center gap-2">
        <input
          id={\`\${listId}-input\`}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && filtered[activeIdx] ? \`\${listId}-opt-\${activeIdx}\` : undefined}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActiveIdx(0); }}
          onKeyDown={handleKeyDown}
          className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm text-[var(--text-primary)]"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear selection"
            onClick={() => { setQuery(''); onChange?.(''); setOpen(false); }}
            className="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-sm touch-manipulation"
          >Clear</button>
        )}
      </div>
      {open && (
        <ul id={listId} role="listbox" className="mt-1 max-h-60 overflow-y-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1">
          {filtered.map((opt, idx) => (
            <li
              key={opt.value}
              id={\`\${listId}-opt-\${idx}\`}
              role="option"
              aria-selected={idx === activeIdx}
              aria-disabled={opt.disabled}
              onClick={() => { if (!opt.disabled) { setQuery(opt.label); onChange?.(opt.value); setOpen(false); } }}
              className="flex min-h-11 cursor-pointer items-center rounded-md px-3 text-sm text-[var(--text-primary)] aria-selected:bg-[var(--brand-primary)] aria-selected:text-[var(--brand-foreground)]"
            >{opt.label}</li>
          ))}
        </ul>
      )}
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref, computed } from 'vue';
export interface ComboboxOption { value: string; label: string; disabled?: boolean; }
const props = defineProps<{ label: string; options: ComboboxOption[]; modelValue?: string }>();
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>();
const open = ref(false);
const query = ref(props.modelValue ?? '');
const activeIdx = ref(0);
const filtered = computed(() => props.options.filter((o) => o.label.toLowerCase().includes(query.value.toLowerCase())));

function onKeyDown(e: KeyboardEvent) {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); open.value = true; activeIdx.value = Math.min(filtered.value.length - 1, activeIdx.value + 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx.value = Math.max(0, activeIdx.value - 1); }
  else if (e.key === 'Enter' && open.value && filtered.value[activeIdx.value] && !filtered.value[activeIdx.value].disabled) {
    e.preventDefault();
    query.value = filtered.value[activeIdx.value].label;
    emit('update:modelValue', filtered.value[activeIdx.value].value);
    open.value = false;
  } else if (e.key === 'Escape') { open.value = false; }
}
</script>
<template>
  <div data-slot="combobox" :data-state="open ? 'open' : 'closed'" class="min-w-0">
    <label for="pl-combo-input" class="block text-sm font-medium text-[var(--text-primary)]">{{ props.label }}</label>
    <div class="mt-1 flex gap-2">
      <input id="pl-combo-input" v-model="query" role="combobox" aria-autocomplete="list" :aria-expanded="open" aria-controls="pl-combo-list"
        class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm"
        @focus="open = true" @keydown="onKeyDown" />
      <button v-if="query" type="button" aria-label="Clear selection" class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-3 touch-manipulation"
        @click="query = ''; emit('update:modelValue', ''); open = false">Clear</button>
    </div>
    <ul v-if="open" id="pl-combo-list" role="listbox" class="mt-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1">
      <li v-for="(opt, idx) in filtered" :key="opt.value" role="option" :aria-selected="idx === activeIdx"
        class="flex min-h-11 cursor-pointer items-center rounded-md px-3 text-sm"
        @click="!opt.disabled && (query = opt.label, emit('update:modelValue', opt.value), open = false)">{{ opt.label }}</li>
    </ul>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  interface ComboboxOption { value: string; label: string; disabled?: boolean; }
  interface Props { label?: string; options?: ComboboxOption[]; onChange?: (v: string) => void; }
  let { label = 'Select option', options = [], onChange }: Props = $props();
  let open = $state(false);
  let query = $state('');
  let activeIdx = $state(0);
  let filtered = $derived(options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())));

  function onKeyDown(e: KeyboardEvent) {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); open = true; activeIdx = Math.min(filtered.length - 1, activeIdx + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = Math.max(0, activeIdx - 1); }
    else if (e.key === 'Enter' && open && filtered[activeIdx] && !filtered[activeIdx].disabled) {
      e.preventDefault();
      query = filtered[activeIdx].label;
      onChange?.(filtered[activeIdx].value);
      open = false;
    } else if (e.key === 'Escape') { open = false; }
  }
</script>
<div data-slot="combobox" data-state={open ? 'open' : 'closed'} class="min-w-0">
  <label for="pl-combo" class="block text-sm font-medium text-[var(--text-primary)]">{label}</label>
  <div class="mt-1 flex gap-2">
    <input id="pl-combo" bind:value={query} role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls="pl-combo-list"
      onfocus={() => (open = true)} onkeydown={onKeyDown}
      class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" />
    {#if query}
      <button type="button" aria-label="Clear selection" onclick={() => { query = ''; onChange?.(''); open = false; }}
        class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-3 touch-manipulation">Clear</button>
    {/if}
  </div>
  {#if open}
    <ul id="pl-combo-list" role="listbox" class="mt-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1">
      {#each filtered as opt, idx}
        <li role="option" aria-selected={idx === activeIdx} onclick={() => { if (!opt.disabled) { query = opt.label; onChange?.(opt.value); open = false; } }}
          class="flex min-h-11 cursor-pointer items-center rounded-md px-3 text-sm">{opt.label}</li>
      {/each}
    </ul>
  {/if}
</div>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `ul { list-style: none; margin: 0.25rem 0 0; padding: 0.25rem; border: 1px solid var(--border-hairline, #e4e4e7); border-radius: 0.5rem; background: var(--surface-elevated, #f4f4f5); }
       li { min-height: 44px; display: flex; align-items: center; padding: 0 0.75rem; border-radius: 0.375rem; cursor: pointer; }
       li[aria-selected="true"] { background: var(--brand-primary, #0069ff); color: var(--brand-foreground, #ffffff); }`,
      `<div data-slot="combobox">
        <label for="cb-in">Option</label>
        <input id="cb-in" class="field" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="cb-list" />
        <ul id="cb-list" role="listbox" hidden></ul>
      </div>`,
      `const input = this.#root.querySelector('#cb-in');
       const list = this.#root.querySelector('#cb-list');
       input?.addEventListener('keydown', (e) => { if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Escape' && list) list.hidden = true; });`
    ),
  },

  'adaptive-bento-grid': {
    addendum: 'Asymmetric 2x2/2x1/1x1 responsive Bento grid collapsing cleanly on 375px mobile with min-w-0, tabular-nums KPIs, and --on-brand-gradient highlight tiles.',
    react: (n) => `import * as React from 'react';

export interface BentoTileData { id: string; title: string; metric: string; span?: '2x2' | '2x1' | '1x1'; accent?: boolean; href?: string; }
export interface ${n}Props { tiles: BentoTileData[]; }

export function ${n}({ tiles }: ${n}Props) {
  return (
    <section data-slot="bento-grid" className="grid grid-cols-1 gap-4 md:grid-cols-4">
      {tiles.map((tile) => {
        const spanCls = tile.span === '2x2' ? 'md:col-span-2 md:row-span-2' : tile.span === '2x1' ? 'md:col-span-2' : 'md:col-span-1';
        const toneCls = tile.accent
          ? 'bg-[linear-gradient(135deg,var(--brand-primary),var(--brand-secondary))] text-[var(--on-brand-gradient)]'
          : 'bg-[var(--surface-elevated)] text-[var(--text-primary)]';
        return (
          <article key={tile.id} className={\`min-w-0 rounded-xl border border-[var(--border-hairline)] p-6 transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 \${spanCls} \${toneCls}\`}>
            <h3 className="text-sm font-medium opacity-80">{tile.title}</h3>
            <p className="mt-3 font-mono text-3xl font-semibold tabular-nums">{tile.metric}</p>
            {tile.href && (
              <a href={tile.href} className="mt-4 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 touch-manipulation">Inspect</a>
            )}
          </article>
        );
      })}
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
export interface BentoTileData { id: string; title: string; metric: string; span?: '2x2' | '2x1' | '1x1'; accent?: boolean; }
const props = defineProps<{ tiles: BentoTileData[] }>();
</script>
<template>
  <section data-slot="bento-grid" class="grid grid-cols-1 gap-4 md:grid-cols-4">
    <article v-for="tile in props.tiles" :key="tile.id"
      :class="['min-w-0 rounded-xl border border-[var(--border-hairline)] p-6 motion-reduce:transition-none',
        tile.span === '2x2' ? 'md:col-span-2 md:row-span-2' : tile.span === '2x1' ? 'md:col-span-2' : '',
        tile.accent ? 'bg-[linear-gradient(135deg,var(--brand-primary),var(--brand-secondary))] text-[var(--on-brand-gradient)]' : 'bg-[var(--surface-elevated)] text-[var(--text-primary)]']">
      <h3 class="text-sm font-medium opacity-80">{{ tile.title }}</h3>
      <p class="mt-3 font-mono text-3xl font-semibold tabular-nums">{{ tile.metric }}</p>
    </article>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface BentoTileData { id: string; title: string; metric: string; span?: '2x2' | '2x1' | '1x1'; accent?: boolean; }
  interface Props { tiles?: BentoTileData[]; }
  let { tiles = [] }: Props = $props();
</script>
<section data-slot="bento-grid" class="grid grid-cols-1 gap-4 md:grid-cols-4">
  {#each tiles as tile (tile.id)}
    <article class="min-w-0 rounded-xl border border-[var(--border-hairline)] p-6 motion-reduce:transition-none {tile.span === '2x2' ? 'md:col-span-2 md:row-span-2' : tile.span === '2x1' ? 'md:col-span-2' : ''} {tile.accent ? 'bg-[linear-gradient(135deg,var(--brand-primary),var(--brand-secondary))] text-[var(--on-brand-gradient)]' : 'bg-[var(--surface-elevated)] text-[var(--text-primary)]'}">
      <h3 class="text-sm font-medium opacity-80">{tile.title}</h3>
      <p class="mt-3 font-mono text-3xl font-semibold tabular-nums">{tile.metric}</p>
    </article>
  {/each}
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.grid { display: grid; grid-template-columns: 1fr; gap: 1rem; }
       @media (min-width: 768px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } .span-2 { grid-column: span 2; } }
       .accent { background: linear-gradient(135deg, var(--brand-primary, #0069ff), var(--brand-secondary, #06b6d4)); color: var(--on-brand-gradient, #ffffff); }
       .kpi { font-family: var(--font-mono, monospace); font-variant-numeric: tabular-nums; font-size: 1.75rem; font-weight: 600; }`,
      `<section class="grid" data-slot="bento-grid">
        <article class="surface span-2 accent"><h3>Throughput</h3><p class="kpi">99.98%</p></article>
        <article class="surface"><h3>Latency</h3><p class="kpi">14ms</p></article>
        <article class="surface"><h3>Errors</h3><p class="kpi">0</p></article>
      </section>`
    ),
  },

  'admin-data-table': {
    addendum: '1px hairline AdminDataTable with zero surface gradients, aria-sort columns, IME-safe text-base md:text-sm filter, indeterminate select-all, and md:hidden mobile card stack.',
    react: (n) => `import * as React from 'react';

export interface DataTableRow { id: string; name: string; status: string; amount: number; }
export interface ${n}Props { rows: DataTableRow[]; }

export function ${n}({ rows }: ${n}Props) {
  const [filter, setFilter] = React.useState('');
  const [sortDir, setSortDir] = React.useState<'ascending' | 'descending'>('ascending');
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const selectAllRef = React.useRef<HTMLInputElement>(null);

  const visible = React.useMemo(() => {
    const q = filter.trim().toLowerCase();
    return [...rows]
      .filter((r) => !q || r.name.toLowerCase().includes(q))
      .sort((a, b) => (sortDir === 'ascending' ? a.amount - b.amount : b.amount - a.amount));
  }, [rows, filter, sortDir]);

  React.useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = selected.size > 0 && selected.size < visible.length;
    }
  }, [selected, visible.length]);

  return (
    <section data-slot="admin-data-table" className="min-w-0 space-y-3">
      <input
        type="search"
        aria-label="Filter records"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        onKeyDown={(e) => { if (e.nativeEvent.isComposing || e.keyCode === 229) return; }}
        placeholder="Filter..."
        className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm"
      />
      <div className="hidden overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-hairline)]">
              <th className="w-11 p-2"><input ref={selectAllRef} type="checkbox" aria-label="Select all rows"
                checked={visible.length > 0 && selected.size === visible.length}
                onChange={(e) => setSelected(e.target.checked ? new Set(visible.map((r) => r.id)) : new Set())} /></th>
              <th className="p-3 font-medium">Name</th>
              <th className="p-3 font-medium">Status</th>
              <th aria-sort={sortDir} className="p-3 text-right font-medium">
                <button type="button" onClick={() => setSortDir((d) => (d === 'ascending' ? 'descending' : 'ascending'))}
                  className="inline-flex min-h-11 items-center font-medium touch-manipulation">Amount</button>
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id} className="border-b border-[var(--border-hairline)]">
                <td className="p-2"><input type="checkbox" aria-label={\`Select \${r.name}\`} checked={selected.has(r.id)}
                  onChange={() => setSelected((prev) => { const next = new Set(prev); next.has(r.id) ? next.delete(r.id) : next.add(r.id); return next; })} /></td>
                <td className="p-3">{r.name}</td>
                <td className="p-3 text-[var(--text-muted)]">{r.status}</td>
                <td className="p-3 text-right font-mono tabular-nums">{r.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-2 md:hidden">
        {visible.map((r) => (
          <div key={r.id} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <div className="flex justify-between font-medium"><span>{r.name}</span><span className="font-mono tabular-nums">{r.amount}</span></div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{r.status}</p>
          </div>
        ))}
      </div>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref, computed } from 'vue';
export interface DataTableRow { id: string; name: string; status: string; amount: number; }
const props = defineProps<{ rows: DataTableRow[] }>();
const filter = ref('');
const sortDir = ref<'ascending' | 'descending'>('ascending');
const visible = computed(() => [...props.rows]
  .filter((r) => !filter.value || r.name.toLowerCase().includes(filter.value.toLowerCase()))
  .sort((a, b) => sortDir.value === 'ascending' ? a.amount - b.amount : b.amount - a.amount));
</script>
<template>
  <section data-slot="admin-data-table" class="min-w-0 space-y-3">
    <input v-model="filter" type="search" aria-label="Filter records" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" />
    <div class="hidden overflow-x-auto rounded-xl border border-[var(--border-hairline)] md:block">
      <table class="w-full border-collapse text-left text-sm">
        <thead><tr class="border-b border-[var(--border-hairline)]"><th class="p-3">Name</th><th class="p-3">Status</th><th :aria-sort="sortDir" class="p-3 text-right">
          <button type="button" class="min-h-11 touch-manipulation" @click="sortDir = sortDir === 'ascending' ? 'descending' : 'ascending'">Amount</button>
        </th></tr></thead>
        <tbody><tr v-for="r in visible" :key="r.id" class="border-b border-[var(--border-hairline)]"><td class="p-3">{{ r.name }}</td><td class="p-3">{{ r.status }}</td><td class="p-3 text-right font-mono tabular-nums">{{ r.amount }}</td></tr></tbody>
      </table>
    </div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface DataTableRow { id: string; name: string; status: string; amount: number; }
  interface Props { rows?: DataTableRow[]; }
  let { rows = [] }: Props = $props();
  let filter = $state('');
  let sortDir = $state<'ascending' | 'descending'>('ascending');
  let visible = $derived([...rows]
    .filter((r) => !filter || r.name.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => sortDir === 'ascending' ? a.amount - b.amount : b.amount - a.amount));
</script>
<section data-slot="admin-data-table" class="min-w-0 space-y-3">
  <input bind:value={filter} type="search" aria-label="Filter records" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" />
  <div class="hidden overflow-x-auto rounded-xl border border-[var(--border-hairline)] md:block">
    <table class="w-full border-collapse text-left text-sm">
      <thead><tr class="border-b border-[var(--border-hairline)]"><th class="p-3">Name</th><th class="p-3">Status</th><th aria-sort={sortDir} class="p-3 text-right">
        <button type="button" class="min-h-11 touch-manipulation" onclick={() => (sortDir = sortDir === 'ascending' ? 'descending' : 'ascending')}>Amount</button>
      </th></tr></thead>
      <tbody>{#each visible as r (r.id)}<tr class="border-b border-[var(--border-hairline)]"><td class="p-3">{r.name}</td><td class="p-3">{r.status}</td><td class="p-3 text-right font-mono tabular-nums">{r.amount}</td></tr>{/each}</tbody>
    </table>
  </div>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
       th, td { padding: 0.75rem; border-bottom: 1px solid var(--border-hairline, #e4e4e7); text-align: left; }
       .num { text-align: right; font-variant-numeric: tabular-nums; font-family: var(--font-mono, monospace); }`,
      `<section data-slot="admin-data-table">
        <input class="field" type="search" aria-label="Filter records" placeholder="Filter..." />
        <table><thead><tr><th>Name</th><th aria-sort="none" class="num">Amount</th></tr></thead><tbody><tr><td>Order #1024</td><td class="num">240</td></tr></tbody></table>
      </section>`
    ),
  },

  'admin-surface-patterns': {
    addendum: 'Object-first Admin workspace with StickySaveBar, 1px hairline stat panels, and native <dialog closedby="any"> confirmation.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { dirty?: boolean; saving?: boolean; onSave?: () => void; onDiscard?: () => void; }

export function ${n}({ dirty = false, saving = false, onSave, onDiscard }: ${n}Props) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  return (
    <section data-slot="admin-surface" className="min-w-0 space-y-4">
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Workspace Configuration</h2>
        <button type="button" onClick={() => dialogRef.current?.showModal()}
          className="mt-4 min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm font-medium touch-manipulation">Archive Record</button>
      </div>
      {dirty && (
        <div role="region" aria-label="Unsaved changes" className="sticky bottom-4 flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <span className="text-sm text-[var(--text-primary)]">Unsaved changes</span>
          <div className="flex gap-2">
            <button type="button" onClick={onDiscard} className="min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm touch-manipulation">Discard</button>
            <button type="button" disabled={saving} onClick={onSave} className="min-h-11 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation">{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </div>
      )}
      <dialog ref={dialogRef} closedby="any" onPointerDown={(e) => { if (e.target === dialogRef.current) dialogRef.current?.close(); }}
        className="overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 text-[var(--text-primary)]">
        <h3 className="text-base font-semibold">Confirm Archive</h3>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={() => dialogRef.current?.close()} className="min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm touch-manipulation">Cancel</button>
        </div>
      </dialog>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const props = withDefaults(defineProps<{ dirty?: boolean; saving?: boolean }>(), { dirty: false, saving: false });
const emit = defineEmits<{ (e: 'save'): void; (e: 'discard'): void }>();
const dialogRef = ref<HTMLDialogElement | null>(null);
</script>
<template>
  <section data-slot="admin-surface" class="min-w-0 space-y-4">
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6">
      <button type="button" class="min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm touch-manipulation" @click="dialogRef?.showModal()">Archive Record</button>
    </div>
    <div v-if="props.dirty" class="sticky bottom-4 flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <span class="text-sm">Unsaved changes</span>
      <div class="flex gap-2">
        <button type="button" class="min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm touch-manipulation" @click="emit('discard')">Discard</button>
        <button type="button" :disabled="props.saving" class="min-h-11 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation" @click="emit('save')">Save</button>
      </div>
    </div>
    <dialog ref="dialogRef" closedby="any" class="overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6">
      <button type="button" class="min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm touch-manipulation" @click="dialogRef?.close()">Close</button>
    </dialog>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { dirty?: boolean; saving?: boolean; onSave?: () => void; onDiscard?: () => void; }
  let { dirty = false, saving = false, onSave, onDiscard }: Props = $props();
  let dialogEl: HTMLDialogElement | undefined;
</script>
<section data-slot="admin-surface" class="min-w-0 space-y-4">
  <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6">
    <button type="button" onclick={() => dialogEl?.showModal()} class="min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm touch-manipulation">Archive Record</button>
  </div>
  {#if dirty}
    <div class="sticky bottom-4 flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <span class="text-sm">Unsaved changes</span>
      <div class="flex gap-2">
        <button type="button" onclick={onDiscard} class="min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm touch-manipulation">Discard</button>
        <button type="button" disabled={saving} onclick={onSave} class="min-h-11 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation">Save</button>
      </div>
    </div>
  {/if}
  <dialog bind:this={dialogEl} closedby="any" class="overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6">
    <button type="button" onclick={() => dialogEl?.close()} class="min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm touch-manipulation">Close</button>
  </dialog>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `dialog { border: 1px solid var(--border-hairline, #e4e4e7); border-radius: 0.75rem; background: var(--surface-elevated, #f4f4f5); overscroll-behavior: contain; padding: 1.5rem; }`,
      `<section class="surface" data-slot="admin-surface">
        <button type="button" class="btn-ghost" id="open-dlg">Archive Record</button>
        <dialog id="confirm-dlg" closedby="any"><p>Confirm archive?</p><button type="button" class="btn" id="close-dlg">Close</button></dialog>
      </section>`,
      `const dlg = this.#root.querySelector('#confirm-dlg');
       this.#root.querySelector('#open-dlg')?.addEventListener('click', () => dlg?.showModal());
       this.#root.querySelector('#close-dlg')?.addEventListener('click', () => dlg?.close());`
    ),
  },

  'ai-agent-surface': {
    addendum: 'Streaming AI message card with role="status" aria-live="polite", expandable tool-call trace pills (aria-expanded, tabular-nums), and 44px citation chips.',
    react: (n) => `import * as React from 'react';

export interface ToolTraceItem { id: string; name: string; durationMs: number; output: string; }
export interface ${n}Props { model?: string; thinking?: boolean; content: string; traces?: ToolTraceItem[]; citations?: string[]; }

export function ${n}({ model = 'precision-model', thinking = false, content, traces = [], citations = [] }: ${n}Props) {
  const [openTrace, setOpenTrace] = React.useState<string | null>(null);
  return (
    <article data-slot="ai-agent-surface" className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
      <header className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-[var(--text-muted)]">{model}</span>
        {thinking && <span role="status" aria-live="polite" className="text-xs text-[var(--brand-primary)] motion-reduce:animate-none">Thinking...</span>}
      </header>
      <div className="mt-3 flex flex-wrap gap-2">
        {traces.map((t) => (
          <div key={t.id} className="min-w-0">
            <button type="button" aria-expanded={openTrace === t.id} onClick={() => setOpenTrace(openTrace === t.id ? null : t.id)}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-hairline)] px-3 text-xs touch-manipulation">
              <span className="truncate">{t.name}</span>
              <span className="font-mono tabular-nums text-[var(--text-muted)]">{t.durationMs}ms</span>
            </button>
            {openTrace === t.id && <pre className="mt-2 overflow-x-auto rounded-lg border border-[var(--border-hairline)] p-3 font-mono text-xs">{t.output}</pre>}
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-[var(--text-primary)] [text-wrap:pretty]">{content}</p>
      {citations.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {citations.map((c, idx) => (
            <button key={c} type="button" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 text-xs touch-manipulation">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--brand-primary)] font-mono text-[var(--brand-foreground)]">{idx + 1}</span>
              <span className="truncate">{c}</span>
            </button>
          ))}
        </div>
      )}
    </article>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const props = withDefaults(defineProps<{ model?: string; thinking?: boolean; content: string }>(), { model: 'precision-model', thinking: false });
const expanded = ref(false);
</script>
<template>
  <article data-slot="ai-agent-surface" class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
    <header class="flex items-center justify-between gap-2">
      <span class="font-mono text-xs text-[var(--text-muted)]">{{ props.model }}</span>
      <span v-if="props.thinking" role="status" aria-live="polite" class="text-xs motion-reduce:animate-none">Thinking...</span>
    </header>
    <button type="button" :aria-expanded="expanded" class="mt-3 min-h-11 rounded-lg border border-[var(--border-hairline)] px-3 text-xs touch-manipulation" @click="expanded = !expanded">
      Tool trace <span class="font-mono tabular-nums">12ms</span>
    </button>
    <p class="mt-3 text-sm text-[var(--text-primary)]">{{ props.content }}</p>
  </article>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { model?: string; thinking?: boolean; content?: string; }
  let { model = 'precision-model', thinking = false, content = '' }: Props = $props();
  let expanded = $state(false);
</script>
<article data-slot="ai-agent-surface" class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
  <header class="flex items-center justify-between gap-2">
    <span class="font-mono text-xs text-[var(--text-muted)]">{model}</span>
    {#if thinking}<span role="status" aria-live="polite" class="text-xs motion-reduce:animate-none">Thinking...</span>{/if}
  </header>
  <button type="button" aria-expanded={expanded} onclick={() => (expanded = !expanded)} class="mt-3 min-h-11 rounded-lg border border-[var(--border-hairline)] px-3 text-xs touch-manipulation">
    Tool trace <span class="font-mono tabular-nums">12ms</span>
  </button>
  <p class="mt-3 text-sm text-[var(--text-primary)]">{content}</p>
</article>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.meta { font-family: var(--font-mono, monospace); font-size: 0.75rem; font-variant-numeric: tabular-nums; }`,
      `<article class="surface" data-slot="ai-agent-surface">
        <div role="status" aria-live="polite" class="meta">precision-model • ready</div>
        <button type="button" class="btn-ghost" aria-expanded="false" id="trace-btn">Tool trace (12ms)</button>
        <p><slot></slot></p>
      </article>`,
      `const btn = this.#root.querySelector('#trace-btn');
       btn?.addEventListener('click', () => btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true')));`
    ),
  },

  'bottom-sheet': {
    addendum: 'Mobile-first BottomSheet on native <dialog closedby="any"> with max-h-[85dvh], overscroll-contain, visualViewport keyboard-aware padding, and safe-area insets.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { open: boolean; title: string; onClose: () => void; children?: React.ReactNode; }

export function ${n}({ open, title, onClose, children }: ${n}Props) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const [kbPad, setKbPad] = React.useState(0);
  React.useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    if (!open && dlg.open) dlg.close();
  }, [open]);
  React.useEffect(() => {
    if (!open || !window.visualViewport) return;
    const sync = () => setKbPad(Math.max(0, window.innerHeight - window.visualViewport!.height));
    window.visualViewport.addEventListener('resize', sync);
    return () => window.visualViewport?.removeEventListener('resize', sync);
  }, [open]);

  return (
    <dialog ref={ref} closedby="any" data-slot="bottom-sheet" data-state={open ? 'open' : 'closed'}
      onClose={onClose} onPointerDown={(e) => { if (e.target === ref.current) onClose(); }}
      style={{ paddingBottom: \`calc(\${kbPad}px + env(safe-area-inset-bottom))\` }}
      className="mt-auto mb-0 w-full max-w-none max-h-[85dvh] overscroll-contain rounded-t-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 text-[var(--text-primary)]">
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{title}</h2>
        <button type="button" aria-label="Close sheet" onClick={onClose} className="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] touch-manipulation">Close</button>
      </header>
      <div className="mt-3">{children}</div>
    </dialog>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref, watch } from 'vue';
const props = defineProps<{ open: boolean; title: string }>();
const emit = defineEmits<{ (e: 'close'): void }>();
const dlg = ref<HTMLDialogElement | null>(null);
watch(() => props.open, (v) => { if (v) dlg.value?.showModal(); else dlg.value?.close(); });
</script>
<template>
  <dialog ref="dlg" closedby="any" data-slot="bottom-sheet" :data-state="props.open ? 'open' : 'closed'"
    class="mt-auto mb-0 w-full max-h-[85dvh] overscroll-contain rounded-t-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
    @close="emit('close')">
    <header class="flex items-center justify-between"><h2 class="text-base font-semibold">{{ props.title }}</h2>
      <button type="button" aria-label="Close sheet" class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] touch-manipulation" @click="emit('close')">Close</button>
    </header>
    <slot />
  </dialog>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { open?: boolean; title?: string; onClose?: () => void; }
  let { open = false, title = 'Details', onClose }: Props = $props();
  let dlg: HTMLDialogElement | undefined;
  $effect(() => { if (open && !dlg?.open) dlg?.showModal(); else if (!open && dlg?.open) dlg?.close(); });
</script>
<dialog bind:this={dlg} closedby="any" onclose={onClose} data-slot="bottom-sheet" data-state={open ? 'open' : 'closed'}
  class="mt-auto mb-0 w-full max-h-[85dvh] overscroll-contain rounded-t-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
  <header class="flex items-center justify-between"><h2 class="text-base font-semibold">{title}</h2>
    <button type="button" aria-label="Close sheet" onclick={onClose} class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] touch-manipulation">Close</button>
  </header>
</dialog>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `dialog { margin: auto 0 0; width: 100%; max-width: 100%; max-height: 85dvh; overscroll-behavior: contain; border-radius: 1rem 1rem 0 0; border: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-elevated, #f4f4f5); padding: 1.25rem 1.25rem calc(1.25rem + env(safe-area-inset-bottom)); }`,
      `<button type="button" class="btn" id="open-sheet">Open Sheet</button>
       <dialog id="sheet" closedby="any" data-slot="bottom-sheet">
         <button type="button" class="btn-ghost" aria-label="Close sheet" id="close-sheet">Close</button>
         <slot></slot>
       </dialog>`,
      `const dlg = this.#root.querySelector('#sheet');
       this.#root.querySelector('#open-sheet')?.addEventListener('click', () => dlg?.showModal());
       this.#root.querySelector('#close-sheet')?.addEventListener('click', () => dlg?.close());`
    ),
  },

  'cinematic-wordmark': {
    addendum: 'Display wordmark hero lockup with tight tracking (-0.03em), text-wrap: balance, monospace eyebrow, and reduced-motion static fallback.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { brand?: string; eyebrow?: string; subtitle?: string; }

export function ${n}({ brand = 'PRECISION LAB', eyebrow = 'SYSTEMS ARCHITECTURE', subtitle = 'Editorial restraint with high-contrast precision.' }: ${n}Props) {
  return (
    <header data-slot="cinematic-wordmark" className="min-w-0 py-10">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">{eyebrow}</p>
      <h1 className="mt-3 text-4xl font-bold tracking-[-0.03em] [text-wrap:balance] md:text-6xl bg-[linear-gradient(135deg,var(--brand-primary),var(--brand-secondary))] bg-clip-text text-transparent motion-reduce:transition-none">
        {brand}
      </h1>
      <p className="mt-3 max-w-2xl text-base text-[var(--text-muted)] [text-wrap:pretty]">{subtitle}</p>
    </header>
  );
}`,
    vue: () => `<script setup lang="ts">
const props = withDefaults(defineProps<{ brand?: string; eyebrow?: string; subtitle?: string }>(), {
  brand: 'PRECISION LAB', eyebrow: 'SYSTEMS ARCHITECTURE', subtitle: 'Editorial restraint with high-contrast precision.',
});
</script>
<template>
  <header data-slot="cinematic-wordmark" class="min-w-0 py-10">
    <p class="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">{{ props.eyebrow }}</p>
    <h1 class="mt-3 text-4xl font-bold tracking-[-0.03em] [text-wrap:balance] md:text-6xl bg-[linear-gradient(135deg,var(--brand-primary),var(--brand-secondary))] bg-clip-text text-transparent">{{ props.brand }}</h1>
    <p class="mt-3 max-w-2xl text-base text-[var(--text-muted)] [text-wrap:pretty]">{{ props.subtitle }}</p>
  </header>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { brand?: string; eyebrow?: string; subtitle?: string; }
  let { brand = 'PRECISION LAB', eyebrow = 'SYSTEMS ARCHITECTURE', subtitle = 'Editorial restraint with high-contrast precision.' }: Props = $props();
</script>
<header data-slot="cinematic-wordmark" class="min-w-0 py-10">
  <p class="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">{eyebrow}</p>
  <h1 class="mt-3 text-4xl font-bold tracking-[-0.03em] [text-wrap:balance] md:text-6xl bg-[linear-gradient(135deg,var(--brand-primary),var(--brand-secondary))] bg-clip-text text-transparent">{brand}</h1>
  <p class="mt-3 max-w-2xl text-base text-[var(--text-muted)] [text-wrap:pretty]">{subtitle}</p>
</header>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `h1 { margin: 0.75rem 0 0; font-size: clamp(2.25rem, 6vw, 4rem); letter-spacing: -0.03em; text-wrap: balance; background: linear-gradient(135deg, var(--brand-primary, #0069ff), var(--brand-secondary, #06b6d4)); -webkit-background-clip: text; color: transparent; }
       .eyebrow { font-family: var(--font-mono, monospace); font-size: 0.75rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--text-muted, #71717a); }`,
      `<header data-slot="cinematic-wordmark"><p class="eyebrow">SYSTEMS ARCHITECTURE</p><h1>PRECISION LAB</h1></header>`
    ),
  },

  'command-palette': {
    addendum: 'Native <dialog closedby="any"> Command-K palette with overscroll-contain, text-base md:text-sm input, IME-safe Enter/Escape, and >=44px rows.',
    react: (n) => `import * as React from 'react';

export interface CommandItem { id: string; label: string; shortcut?: string; onSelect?: () => void; }
export interface ${n}Props { open: boolean; items: CommandItem[]; onClose: () => void; }

export function ${n}({ open, items, onClose }: ${n}Props) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const [query, setQuery] = React.useState('');
  const [idx, setIdx] = React.useState(0);
  const filtered = React.useMemo(() => items.filter((i) => i.label.toLowerCase().includes(query.toLowerCase())), [items, query]);

  React.useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    if (!open && dlg.open) dlg.close();
  }, [open]);

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(filtered.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter' && filtered[idx]) { e.preventDefault(); filtered[idx].onSelect?.(); onClose(); }
    else if (e.key === 'Escape') { onClose(); }
  }

  return (
    <dialog ref={ref} closedby="any" data-slot="command-palette" onClose={onClose}
      onPointerDown={(e) => { if (e.target === ref.current) onClose(); }}
      className="w-full max-w-lg overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 text-[var(--text-primary)]">
      <input type="search" aria-label="Search commands" value={query} onChange={(e) => { setQuery(e.target.value); setIdx(0); }} onKeyDown={onKeyDown}
        placeholder="Type a command..." className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" />
      <ul role="listbox" className="mt-2 max-h-72 overflow-y-auto space-y-1">
        {filtered.map((item, i) => (
          <li key={item.id}>
            <button type="button" onClick={() => { item.onSelect?.(); onClose(); }}
              className={\`flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-sm touch-manipulation \${i === idx ? 'bg-[var(--surface-muted)]' : ''}\`}>
              <span>{item.label}</span>
              {item.shortcut && <kbd className="font-mono text-xs text-[var(--text-muted)]">{item.shortcut}</kbd>}
            </button>
          </li>
        ))}
      </ul>
    </dialog>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref, computed, watch } from 'vue';
const props = defineProps<{ open: boolean; items: { id: string; label: string }[] }>();
const emit = defineEmits<{ (e: 'close'): void; (e: 'select', id: string): void }>();
const dlg = ref<HTMLDialogElement | null>(null);
const query = ref('');
const filtered = computed(() => props.items.filter((i) => i.label.toLowerCase().includes(query.value.toLowerCase())));
watch(() => props.open, (v) => { if (v) dlg.value?.showModal(); else dlg.value?.close(); });
</script>
<template>
  <dialog ref="dlg" closedby="any" class="w-full max-w-lg overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3" @close="emit('close')">
    <input v-model="query" type="search" aria-label="Search commands" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" />
    <ul class="mt-2 space-y-1"><li v-for="i in filtered" :key="i.id">
      <button type="button" class="flex min-h-11 w-full items-center rounded-lg px-3 text-sm touch-manipulation" @click="emit('select', i.id); emit('close')">{{ i.label }}</button>
    </li></ul>
  </dialog>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { open?: boolean; items?: { id: string; label: string }[]; onClose?: () => void; onSelect?: (id: string) => void; }
  let { open = false, items = [], onClose, onSelect }: Props = $props();
  let dlg: HTMLDialogElement | undefined;
  let query = $state('');
  let filtered = $derived(items.filter((i) => i.label.toLowerCase().includes(query.toLowerCase())));
  $effect(() => { if (open && !dlg?.open) dlg?.showModal(); else if (!open && dlg?.open) dlg?.close(); });
</script>
<dialog bind:this={dlg} closedby="any" onclose={onClose} class="w-full max-w-lg overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
  <input bind:value={query} type="search" aria-label="Search commands" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" />
  <ul class="mt-2 space-y-1">{#each filtered as i (i.id)}<li>
    <button type="button" onclick={() => { onSelect?.(i.id); onClose?.(); }} class="flex min-h-11 w-full items-center rounded-lg px-3 text-sm touch-manipulation">{i.label}</button>
  </li>{/each}</ul>
</dialog>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `dialog { width: min(32rem, calc(100vw - 2rem)); overscroll-behavior: contain; border-radius: 0.75rem; border: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-elevated, #f4f4f5); padding: 0.75rem; }`,
      `<button type="button" class="btn" id="cmd-open">Command Menu (Cmd+K)</button>
       <dialog id="cmd-dlg" closedby="any" data-slot="command-palette">
         <input class="field" type="search" aria-label="Search commands" placeholder="Type a command..." />
         <button type="button" class="btn-ghost" id="cmd-close">Close</button>
       </dialog>`,
      `const dlg = this.#root.querySelector('#cmd-dlg');
       this.#root.querySelector('#cmd-open')?.addEventListener('click', () => dlg?.showModal());
       this.#root.querySelector('#cmd-close')?.addEventListener('click', () => dlg?.close());`
    ),
  },

  'editorial-overlays': {
    addendum: 'Responsive mobile navigation drawer using native <dialog closedby="any">, max-h-[100dvh], safe-area-inset-bottom, >=44px links, and solid surfaces.',
    react: (n) => `import * as React from 'react';

export interface NavItem { href: string; label: string; }
export interface ${n}Props { open: boolean; items: NavItem[]; onClose: () => void; }

export function ${n}({ open, items, onClose }: ${n}Props) {
  const ref = React.useRef<HTMLDialogElement>(null);
  React.useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    if (!open && dlg.open) dlg.close();
  }, [open]);

  return (
    <dialog ref={ref} closedby="any" data-slot="editorial-drawer" onClose={onClose}
      className="ml-auto mr-0 my-0 h-full max-h-[100dvh] w-80 max-w-full overscroll-contain border-l border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-[var(--text-primary)]">
      <div className="flex items-center justify-between">
        <span className="font-semibold">Navigation</span>
        <button type="button" aria-label="Close navigation" onClick={onClose} className="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] touch-manipulation">Close</button>
      </div>
      <nav aria-label="Mobile" className="mt-4 flex flex-col gap-1">
        {items.map((item) => (
          <a key={item.href} href={item.href} onClick={onClose} className="flex min-h-11 items-center rounded-lg px-3 text-sm touch-manipulation hover:bg-[var(--surface-elevated)]">{item.label}</a>
        ))}
      </nav>
    </dialog>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref, watch } from 'vue';
const props = defineProps<{ open: boolean; items: { href: string; label: string }[] }>();
const emit = defineEmits<{ (e: 'close'): void }>();
const dlg = ref<HTMLDialogElement | null>(null);
watch(() => props.open, (v) => { if (v) dlg.value?.showModal(); else dlg.value?.close(); });
</script>
<template>
  <dialog ref="dlg" closedby="any" class="ml-auto mr-0 my-0 h-full max-h-[100dvh] w-80 overscroll-contain bg-[var(--surface-canvas)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]" @close="emit('close')">
    <button type="button" aria-label="Close navigation" class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] touch-manipulation" @click="emit('close')">Close</button>
    <nav aria-label="Mobile" class="mt-4 flex flex-col gap-1"><a v-for="i in props.items" :key="i.href" :href="i.href" class="flex min-h-11 items-center px-3 text-sm touch-manipulation">{{ i.label }}</a></nav>
  </dialog>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { open?: boolean; items?: { href: string; label: string }[]; onClose?: () => void; }
  let { open = false, items = [], onClose }: Props = $props();
  let dlg: HTMLDialogElement | undefined;
  $effect(() => { if (open && !dlg?.open) dlg?.showModal(); else if (!open && dlg?.open) dlg?.close(); });
</script>
<dialog bind:this={dlg} closedby="any" onclose={onClose} class="ml-auto mr-0 my-0 h-full max-h-[100dvh] w-80 overscroll-contain bg-[var(--surface-canvas)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
  <button type="button" aria-label="Close navigation" onclick={onClose} class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] touch-manipulation">Close</button>
  <nav aria-label="Mobile" class="mt-4 flex flex-col gap-1">{#each items as i (i.href)}<a href={i.href} class="flex min-h-11 items-center px-3 text-sm touch-manipulation">{i.label}</a>{/each}</nav>
</dialog>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `dialog { margin: 0 0 0 auto; height: 100%; max-height: 100dvh; width: 20rem; overscroll-behavior: contain; border: 0; border-left: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-canvas, #ffffff); padding: 1.25rem; }`,
      `<button type="button" class="btn-ghost" aria-label="Open navigation" id="nav-open">Menu</button>
       <dialog id="nav-dlg" closedby="any" data-slot="editorial-drawer">
         <button type="button" class="btn-ghost" aria-label="Close navigation" id="nav-close">Close</button>
         <nav aria-label="Mobile"><slot></slot></nav>
       </dialog>`,
      `const dlg = this.#root.querySelector('#nav-dlg');
       this.#root.querySelector('#nav-open')?.addEventListener('click', () => dlg?.showModal());
       this.#root.querySelector('#nav-close')?.addEventListener('click', () => dlg?.close());`
    ),
  },

  'feedback-primitives': {
    addendum: 'Non-blocking feedback kit with aria-live="polite" ToastRegion, popover="auto" Popover, role="tooltip" Tooltip, EmptyState, and 44px CopyCodeButton.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { message?: string; code?: string; }

export function ${n}({ message = 'Saved configuration', code = 'npx precision-lab-audit ./src' }: ${n}Props) {
  const [copied, setCopied] = React.useState(false);
  const [openPopover, setOpenPopover] = React.useState(false);
  return (
    <section data-slot="feedback-primitives" className="min-w-0 space-y-3">
      <div role="status" aria-live="polite" className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3 text-sm text-[var(--text-primary)]">{message}</div>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-expanded={openPopover} onClick={() => setOpenPopover((v) => !v)}
          className="min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm touch-manipulation">Details</button>
        <button type="button" onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); }}
          className="min-h-11 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation">{copied ? 'Copied' : 'Copy'}</button>
      </div>
      {openPopover && <div role="dialog" className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 text-sm">Synced via Precision Lab tokens.</div>}
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const props = withDefaults(defineProps<{ message?: string; code?: string }>(), { message: 'Saved configuration', code: 'npx precision-lab-audit ./src' });
const copied = ref(false);
const openPopover = ref(false);
function copy() { navigator.clipboard?.writeText(props.code); copied.value = true; }
</script>
<template>
  <section data-slot="feedback-primitives" class="min-w-0 space-y-3">
    <div role="status" aria-live="polite" class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3 text-sm">{{ props.message }}</div>
    <div class="flex gap-2">
      <button type="button" :aria-expanded="openPopover" class="min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm touch-manipulation" @click="openPopover = !openPopover">Details</button>
      <button type="button" class="min-h-11 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
    </div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { message?: string; code?: string; }
  let { message = 'Saved configuration', code = 'npx precision-lab-audit ./src' }: Props = $props();
  let copied = $state(false);
  let openPopover = $state(false);
</script>
<section data-slot="feedback-primitives" class="min-w-0 space-y-3">
  <div role="status" aria-live="polite" class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3 text-sm">{message}</div>
  <div class="flex gap-2">
    <button type="button" aria-expanded={openPopover} onclick={() => (openPopover = !openPopover)} class="min-h-11 rounded-lg border border-[var(--border-hairline)] px-4 text-sm touch-manipulation">Details</button>
    <button type="button" onclick={() => { navigator.clipboard?.writeText(code); copied = true; }} class="min-h-11 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation">{copied ? 'Copied' : 'Copy'}</button>
  </div>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `[popover] { border: 1px solid var(--border-hairline, #e4e4e7); border-radius: 0.75rem; background: var(--surface-elevated, #f4f4f5); padding: 1rem; color: var(--text-primary, #09090b); }`,
      `<section class="surface" data-slot="feedback-primitives">
        <div role="status" aria-live="polite">Saved configuration</div>
        <button type="button" class="btn-ghost" popovertarget="fb-pop">Details</button>
        <div id="fb-pop" popover="auto">Synced via Precision Lab native popover="auto".</div>
      </section>`
    ),
  },

  'footer-architectures': {
    addendum: '5-archetype FooterSystem with single-mount StatusPill (/api/health, cache: "no-store"), tabular-nums latency popover, and 44px links.',
    react: (n) => `import * as React from 'react';

export interface FooterColumnGroup { title: string; links: { label: string; href: string }[]; }
export interface ${n}Props { brand?: string; columns: FooterColumnGroup[]; }

export function ${n}({ brand = 'Precision Lab', columns }: ${n}Props) {
  const [status, setStatus] = React.useState('Operational');
  const [open, setOpen] = React.useState(false);
  const refresh = React.useCallback(async () => {
    try { const res = await fetch('/api/health', { cache: 'no-store' }); setStatus(res.ok ? 'Operational' : 'Degraded'); }
    catch { setStatus('Offline'); }
  }, []);
  React.useEffect(() => { refresh(); }, [refresh]);

  return (
    <footer data-slot="footer-system" className="min-w-0 border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] py-10">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">{col.title}</h3>
            <ul className="mt-3 space-y-1">{col.links.map((l) => (
              <li key={l.href}><a href={l.href} className="inline-flex min-h-11 items-center text-sm text-[var(--text-primary)] touch-manipulation">{l.label}</a></li>
            ))}</ul>
          </div>
        ))}
      </div>
      <div className="mt-8 flex items-center justify-between border-t border-[var(--border-hairline)] pt-6">
        <span className="text-sm text-[var(--text-muted)]">{brand}</span>
        <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="min-h-11 rounded-full border border-[var(--border-hairline)] px-4 font-mono text-xs tabular-nums touch-manipulation">{status}</button>
      </div>
    </footer>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref, onMounted } from 'vue';
const props = withDefaults(defineProps<{ brand?: string; columns: { title: string; links: { label: string; href: string }[] }[] }>(), { brand: 'Precision Lab' });
const status = ref('Operational');
onMounted(async () => { try { const r = await fetch('/api/health', { cache: 'no-store' }); status.value = r.ok ? 'Operational' : 'Degraded'; } catch { status.value = 'Offline'; } });
</script>
<template>
  <footer data-slot="footer-system" class="min-w-0 border-t border-[var(--border-hairline)] py-10">
    <div class="grid grid-cols-1 gap-8 md:grid-cols-4">
      <div v-for="col in props.columns" :key="col.title"><h3 class="text-xs font-semibold uppercase">{{ col.title }}</h3>
        <ul class="mt-3"><li v-for="l in col.links" :key="l.href"><a :href="l.href" class="inline-flex min-h-11 items-center text-sm touch-manipulation">{{ l.label }}</a></li></ul>
      </div>
    </div>
    <div class="mt-8 flex justify-between border-t border-[var(--border-hairline)] pt-6">
      <span class="text-sm">{{ props.brand }}</span>
      <span class="font-mono text-xs tabular-nums">{{ status }}</span>
    </div>
  </footer>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { brand?: string; columns?: { title: string; links: { label: string; href: string }[] }[]; }
  let { brand = 'Precision Lab', columns = [] }: Props = $props();
  let status = $state('Operational');
  $effect(() => { fetch('/api/health', { cache: 'no-store' }).then((r) => (status = r.ok ? 'Operational' : 'Degraded')).catch(() => (status = 'Offline')); });
</script>
<footer data-slot="footer-system" class="min-w-0 border-t border-[var(--border-hairline)] py-10">
  <div class="grid grid-cols-1 gap-8 md:grid-cols-4">
    {#each columns as col (col.title)}
      <div><h3 class="text-xs font-semibold uppercase">{col.title}</h3>
        <ul class="mt-3">{#each col.links as l (l.href)}<li><a href={l.href} class="inline-flex min-h-11 items-center text-sm touch-manipulation">{l.label}</a></li>{/each}</ul>
      </div>
    {/each}
  </div>
  <div class="mt-8 flex justify-between border-t border-[var(--border-hairline)] pt-6"><span>{brand}</span><span class="font-mono text-xs tabular-nums">{status}</span></div>
</footer>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `footer { border-top: 1px solid var(--border-hairline, #e4e4e7); padding: 2rem 0; }
       [popover] { border: 1px solid var(--border-hairline, #e4e4e7); border-radius: 0.75rem; background: var(--surface-elevated, #f4f4f5); padding: 0.75rem 1rem; font-family: var(--font-mono, monospace); font-variant-numeric: tabular-nums; }`,
      `<footer data-slot="footer-system">
        <button type="button" class="btn-ghost" popovertarget="health-pop">Operational Status</button>
        <div id="health-pop" popover="auto">GET /api/health • 200 OK</div>
      </footer>`
    ),
  },

  'form-validation-kit': {
    addendum: 'Accessible FormField (aria-invalid, aria-describedby, role="alert", text-base md:text-sm, IME-safe Enter), Checkbox, RadioGroup, and ConfirmAlertDialog.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { label: string; error?: string; onSubmit?: (val: string) => void; }

export function ${n}({ label, error, onSubmit }: ${n}Props) {
  const id = React.useId();
  const [val, setVal] = React.useState('');
  return (
    <form data-slot="form-validation-kit" onSubmit={(e) => { e.preventDefault(); onSubmit?.(val); }} className="min-w-0 space-y-3">
      <div>
        <label htmlFor={id} className="block text-sm font-medium text-[var(--text-primary)]">{label}</label>
        <input id={id} value={val} aria-invalid={Boolean(error)} aria-describedby={error ? \`\${id}-err\` : undefined}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => { if (e.nativeEvent.isComposing || e.keyCode === 229) e.preventDefault(); }}
          className="mt-1 min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" />
        {error && <p id={\`\${id}-err\`} role="alert" className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
      <button type="submit" className="min-h-11 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation">Submit</button>
    </form>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const props = defineProps<{ label: string; error?: string }>();
const emit = defineEmits<{ (e: 'submit', val: string): void }>();
const val = ref('');
</script>
<template>
  <form data-slot="form-validation-kit" class="min-w-0 space-y-3" @submit.prevent="emit('submit', val)">
    <label for="pl-field" class="block text-sm font-medium">{{ props.label }}</label>
    <input id="pl-field" v-model="val" :aria-invalid="Boolean(props.error)" aria-describedby="pl-field-err" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" />
    <p v-if="props.error" id="pl-field-err" role="alert" class="text-xs text-red-500">{{ props.error }}</p>
    <button type="submit" class="min-h-11 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation">Submit</button>
  </form>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { label?: string; error?: string; onSubmit?: (v: string) => void; }
  let { label = 'Email', error, onSubmit }: Props = $props();
  let val = $state('');
</script>
<form data-slot="form-validation-kit" onsubmit={(e) => { e.preventDefault(); onSubmit?.(val); }} class="min-w-0 space-y-3">
  <label for="pl-field" class="block text-sm font-medium">{label}</label>
  <input id="pl-field" bind:value={val} aria-invalid={Boolean(error)} aria-describedby={error ? 'pl-field-err' : undefined} class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" />
  {#if error}<p id="pl-field-err" role="alert" class="text-xs text-red-500">{error}</p>{/if}
  <button type="submit" class="min-h-11 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] touch-manipulation">Submit</button>
</form>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `dialog { border: 1px solid var(--border-hairline, #e4e4e7); border-radius: 0.75rem; background: var(--surface-elevated, #f4f4f5); padding: 1.25rem; }`,
      `<form data-slot="form-validation-kit">
        <label for="f-in">Email</label>
        <input id="f-in" class="field" aria-describedby="f-err" />
        <p id="f-err" role="alert" hidden></p>
        <button type="submit" class="btn">Validate</button>
        <dialog role="alertdialog" closedby="none"><p>Confirm submission</p></dialog>
      </form>`
    ),
  },

  'loading-system': {
    addendum: 'Zero-CLS skeleton placeholders (aria-hidden="true") with reserved dimensions, single aria-live="polite" status, and motion-reduce:animate-none.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { label?: string; lines?: number; }

export function ${n}({ label = 'Loading workspace...', lines = 3 }: ${n}Props) {
  return (
    <section data-slot="loading-system" className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6">
      <span role="status" aria-live="polite" className="sr-only">{label}</span>
      <div aria-hidden="true" className="space-y-3">
        <div className="h-5 w-1/3 animate-pulse rounded bg-[var(--surface-muted)] motion-reduce:animate-none" />
        {Array.from({ length: lines }).map((_, idx) => (
          <div key={idx} className="h-4 w-full animate-pulse rounded bg-[var(--surface-muted)] motion-reduce:animate-none" />
        ))}
      </div>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
const props = withDefaults(defineProps<{ label?: string; lines?: number }>(), { label: 'Loading workspace...', lines: 3 });
</script>
<template>
  <section data-slot="loading-system" class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6">
    <span role="status" aria-live="polite" class="sr-only">{{ props.label }}</span>
    <div aria-hidden="true" class="space-y-3">
      <div v-for="n in props.lines" :key="n" class="h-4 w-full animate-pulse rounded bg-[var(--surface-muted)] motion-reduce:animate-none" />
    </div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { label?: string; lines?: number; }
  let { label = 'Loading workspace...', lines = 3 }: Props = $props();
</script>
<section data-slot="loading-system" class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6">
  <span role="status" aria-live="polite" class="sr-only">{label}</span>
  <div aria-hidden="true" class="space-y-3">
    {#each Array.from({ length: lines }) as _}
      <div class="h-4 w-full animate-pulse rounded bg-[var(--surface-muted)] motion-reduce:animate-none"></div>
    {/each}
  </div>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.sk { height: 1rem; border-radius: 0.25rem; background: var(--surface-muted, #e4e4e7); margin-top: 0.75rem; }`,
      `<section class="surface" data-slot="loading-system">
        <span role="status" aria-live="polite">Loading...</span>
        <div aria-hidden="true"><div class="sk"></div><div class="sk"></div></div>
      </section>`
    ),
  },

  'motion-primitives': {
    addendum: 'Pointer-reactive SpotlightGrid / Tilt3DCard gated behind (hover: hover) and (pointer: fine) and prefers-reduced-motion: no-preference with ResizeObserver.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { title?: string; children?: React.ReactNode; }

export function ${n}({ title = 'Interactive Surface', children }: ${n}Props) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = React.useState({ rx: 0, ry: 0 });
  const canTilt = React.useCallback(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches, []);

  return (
    <div ref={cardRef} data-slot="tilt-3d-card"
      onPointerMove={(e) => {
        if (!canTilt() || !cardRef.current) return;
        const r = cardRef.current.getBoundingClientRect();
        setTilt({ ry: ((e.clientX - r.left) / r.width - 0.5) * 6, rx: (0.5 - (e.clientY - r.top) / r.height) * 6 });
      }}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{ transform: \`perspective(900px) rotateX(\${tilt.rx}deg) rotateY(\${tilt.ry}deg)\` }}
      className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 transition-transform duration-150 motion-reduce:transform-none motion-reduce:transition-none">
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
      <div className="mt-2">{children}</div>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const props = withDefaults(defineProps<{ title?: string }>(), { title: 'Interactive Surface' });
const rx = ref(0); const ry = ref(0);
function onMove(e: PointerEvent) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
  ry.value = ((e.clientX - r.left) / r.width - 0.5) * 6;
  rx.value = (0.5 - (e.clientY - r.top) / r.height) * 6;
}
</script>
<template>
  <div data-slot="tilt-3d-card" :style="{ transform: \`perspective(900px) rotateX(\${rx}deg) rotateY(\${ry}deg)\` }"
    class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 motion-reduce:transform-none"
    @pointermove="onMove" @pointerleave="rx = 0; ry = 0">
    <h3 class="text-base font-semibold">{{ props.title }}</h3><slot />
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { title?: string; }
  let { title = 'Interactive Surface' }: Props = $props();
  let rx = $state(0); let ry = $state(0);
  function onMove(e: PointerEvent) {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
    rx = (0.5 - (e.clientY - r.top) / r.height) * 6;
  }
</script>
<div data-slot="tilt-3d-card" onpointermove={onMove} onpointerleave={() => { rx = 0; ry = 0; }}
  style="transform: perspective(900px) rotateX({rx}deg) rotateY({ry}deg)"
  class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 motion-reduce:transform-none">
  <h3 class="text-base font-semibold">{title}</h3>
</div>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.tilt { transition: transform 150ms ease-out; will-change: transform; }`,
      `<div class="surface tilt" data-slot="tilt-3d-card"><h3>Interactive Surface</h3><slot></slot></div>`
    ),
  },

  'navigation-chrome': {
    addendum: 'WCAG 2.2 AA navigation chrome: SkipToContent (#main-content), Breadcrumbs (aria-current="page"), BackToTop (prefers-reduced-motion), and tabular-nums Pagination.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { page?: number; totalPages?: number; onPageChange?: (p: number) => void; }

export function ${n}({ page = 1, totalPages = 5, onPageChange }: ${n}Props) {
  function scrollTop() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }
  return (
    <div data-slot="navigation-chrome" className="min-w-0 space-y-4">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:inline-flex focus:min-h-11 focus:items-center focus:px-4">Skip to content</a>
      <nav aria-label="Breadcrumb"><ol className="flex items-center gap-2 text-sm"><li><a href="/" className="inline-flex min-h-11 items-center">Home</a></li><li aria-current="page" className="text-[var(--text-muted)]">Current</li></ol></nav>
      <nav aria-label="Pagination" className="flex items-center gap-2">
        <button type="button" onClick={() => onPageChange?.(Math.max(1, page - 1))} className="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-3 text-sm touch-manipulation">Prev</button>
        <span className="font-mono text-sm tabular-nums">{page} / {totalPages}</span>
        <button type="button" onClick={() => onPageChange?.(Math.min(totalPages, page + 1))} className="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-3 text-sm touch-manipulation">Next</button>
        <button type="button" onClick={scrollTop} className="ml-auto min-h-11 rounded-lg border border-[var(--border-hairline)] px-3 text-sm touch-manipulation">Back to top</button>
      </nav>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
const props = withDefaults(defineProps<{ page?: number; totalPages?: number }>(), { page: 1, totalPages: 5 });
const emit = defineEmits<{ (e: 'page', p: number): void }>();
function backToTop() { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
</script>
<template>
  <nav data-slot="navigation-chrome" aria-label="Pagination" class="flex items-center gap-2">
    <button type="button" class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-3 touch-manipulation" @click="emit('page', Math.max(1, props.page - 1))">Prev</button>
    <span class="font-mono text-sm tabular-nums">{{ props.page }} / {{ props.totalPages }}</span>
    <button type="button" class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-3 touch-manipulation" @click="emit('page', Math.min(props.totalPages, props.page + 1))">Next</button>
    <button type="button" class="ml-auto min-h-11 rounded-lg border border-[var(--border-hairline)] px-3 touch-manipulation" @click="backToTop">Back to top</button>
  </nav>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { page?: number; totalPages?: number; onPage?: (p: number) => void; }
  let { page = 1, totalPages = 5, onPage }: Props = $props();
  function backToTop() { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
</script>
<nav data-slot="navigation-chrome" aria-label="Pagination" class="flex items-center gap-2">
  <button type="button" onclick={() => onPage?.(Math.max(1, page - 1))} class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-3 touch-manipulation">Prev</button>
  <span class="font-mono text-sm tabular-nums">{page} / {totalPages}</span>
  <button type="button" onclick={() => onPage?.(Math.min(totalPages, page + 1))} class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-3 touch-manipulation">Next</button>
  <button type="button" onclick={backToTop} class="ml-auto min-h-11 rounded-lg border border-[var(--border-hairline)] px-3 touch-manipulation">Back to top</button>
</nav>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.row { display: flex; align-items: center; gap: 0.5rem; } .num { font-family: var(--font-mono, monospace); font-variant-numeric: tabular-nums; }`,
      `<nav data-slot="navigation-chrome" aria-label="Pagination" class="row">
        <a href="#main-content" class="btn-ghost">Skip to content</a>
        <span class="num">1 / 5</span>
        <button type="button" class="btn-ghost" id="top-btn">Back to top</button>
      </nav>`,
      `this.#root.querySelector('#top-btn')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));`
    ),
  },

  'parallax-depth-stage': {
    addendum: '2.5D multi-plane depth stage using transform: translate3d, overflow-x-clip, pointerleave reset, and static reduced-motion fallback.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { title?: string; }

export function ${n}({ title = 'Depth Stage' }: ${n}Props) {
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <section data-slot="parallax-depth-stage" className="relative overflow-x-clip rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-8"
      onPointerMove={(e) => {
        if (reduced) return;
        const r = e.currentTarget.getBoundingClientRect();
        setOffset({ x: ((e.clientX - r.left) / r.width - 0.5) * 12, y: ((e.clientY - r.top) / r.height - 0.5) * 12 });
      }}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}>
      <div style={{ transform: reduced ? 'none' : \`translate3d(\${offset.x}px, \${offset.y}px, 0)\` }} className="transition-transform duration-150 motion-reduce:transform-none">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">{title}</h2>
      </div>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const props = withDefaults(defineProps<{ title?: string }>(), { title: 'Depth Stage' });
const x = ref(0); const y = ref(0);
function onMove(e: PointerEvent) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
  x.value = ((e.clientX - r.left) / r.width - 0.5) * 12;
  y.value = ((e.clientY - r.top) / r.height - 0.5) * 12;
}
</script>
<template>
  <section data-slot="parallax-depth-stage" class="overflow-x-clip rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-8" @pointermove="onMove" @pointerleave="x = 0; y = 0">
    <div :style="{ transform: \`translate3d(\${x}px, \${y}px, 0)\` }" class="motion-reduce:transform-none"><h2 class="text-xl font-semibold">{{ props.title }}</h2></div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { title?: string; }
  let { title = 'Depth Stage' }: Props = $props();
  let x = $state(0); let y = $state(0);
  function onMove(e: PointerEvent) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    x = ((e.clientX - r.left) / r.width - 0.5) * 12;
    y = ((e.clientY - r.top) / r.height - 0.5) * 12;
  }
</script>
<section data-slot="parallax-depth-stage" onpointermove={onMove} onpointerleave={() => { x = 0; y = 0; }} class="overflow-x-clip rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-8">
  <div style="transform: translate3d({x}px, {y}px, 0)" class="motion-reduce:transform-none"><h2 class="text-xl font-semibold">{title}</h2></div>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.stage { overflow-x: clip; } .layer { transform: translate3d(0, 0, 0); transition: transform 150ms ease-out; }`,
      `<section class="surface stage" data-slot="parallax-depth-stage"><div class="layer"><slot></slot></div></section>`
    ),
  },

  'tabs-and-accordion': {
    addendum: 'WAI-ARIA Tabs (role="tablist", role="tab", aria-selected, roving tabindex, ArrowLeft/ArrowRight) paired with Accordion (aria-expanded).',
    react: (n) => `import * as React from 'react';

export interface TabItem { id: string; label: string; content: string; disabled?: boolean; }
export interface ${n}Props { tabs: TabItem[]; }

export function ${n}({ tabs }: ${n}Props) {
  const [active, setActive] = React.useState(tabs[0]?.id ?? '');
  return (
    <section data-slot="tabs" className="min-w-0">
      <div role="tablist" className="flex gap-1 border-b border-[var(--border-hairline)]">
        {tabs.map((t) => {
          const selected = t.id === active;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={selected} disabled={t.disabled} tabIndex={selected ? 0 : -1}
              onClick={() => setActive(t.id)}
              className={\`min-h-11 px-4 text-sm font-medium touch-manipulation \${selected ? 'border-b-2 border-[var(--brand-primary)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}\`}>
              {t.label}
            </button>
          );
        })}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" hidden={t.id !== active} className="pt-4 text-sm text-[var(--text-primary)]">{t.content}</div>
      ))}
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const props = defineProps<{ tabs: { id: string; label: string; content: string }[] }>();
const active = ref(props.tabs[0]?.id ?? '');
</script>
<template>
  <section data-slot="tabs" class="min-w-0">
    <div role="tablist" class="flex gap-1 border-b border-[var(--border-hairline)]">
      <button v-for="t in props.tabs" :key="t.id" type="button" role="tab" :aria-selected="t.id === active" :tabindex="t.id === active ? 0 : -1"
        class="min-h-11 px-4 text-sm touch-manipulation" @click="active = t.id">{{ t.label }}</button>
    </div>
    <div v-for="t in props.tabs" :key="t.id" role="tabpanel" :hidden="t.id !== active" class="pt-4 text-sm">{{ t.content }}</div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { tabs?: { id: string; label: string; content: string }[]; }
  let { tabs = [] }: Props = $props();
  let active = $state(tabs[0]?.id ?? '');
</script>
<section data-slot="tabs" class="min-w-0">
  <div role="tablist" class="flex gap-1 border-b border-[var(--border-hairline)]">
    {#each tabs as t (t.id)}
      <button type="button" role="tab" aria-selected={t.id === active} tabindex={t.id === active ? 0 : -1}
        onclick={() => (active = t.id)} class="min-h-11 px-4 text-sm touch-manipulation">{t.label}</button>
    {/each}
  </div>
  {#each tabs as t (t.id)}<div role="tabpanel" hidden={t.id !== active} class="pt-4 text-sm">{t.content}</div>{/each}
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `[role="tablist"] { display: flex; gap: 0.25rem; border-bottom: 1px solid var(--border-hairline, #e4e4e7); }
       [role="tab"][aria-selected="true"] { border-bottom: 2px solid var(--brand-primary, #0069ff); }`,
      `<section data-slot="tabs">
        <div role="tablist"><button type="button" role="tab" class="btn-ghost" aria-selected="true">Overview</button><button type="button" role="tab" class="btn-ghost" aria-selected="false">Tokens</button></div>
        <div role="tabpanel">Panel content</div>
      </section>`
    ),
  },

  'tactical-3d-canvas': {
    addendum: 'Zero-WebGL Canvas 2D wireframe stage with DPR <= 2 cap, IntersectionObserver + visibilitychange + prefers-reduced-motion pause, and pointer-events-none.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { label?: string; }

export function ${n}({ label = 'Tactical lattice canvas' }: ${n}Props) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = true; let rafId = 0;
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = 640 * dpr; canvas.height = 400 * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, 640, 400);
      ctx.strokeStyle = 'rgba(128,128,128,0.35)';
      ctx.strokeRect(40, 40, 560, 320);
      if (!reduced && visible && !document.hidden) rafId = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver((entries) => { visible = entries[0]?.isIntersecting ?? true; if (visible && !reduced) draw(); });
    const onVis = () => { if (!document.hidden && visible && !reduced) draw(); };
    io.observe(canvas);
    document.addEventListener('visibilitychange', onVis);
    draw();
    return () => { cancelAnimationFrame(rafId); io.disconnect(); document.removeEventListener('visibilitychange', onVis); canvas.width = 0; };
  }, []);

  return (
    <div data-slot="tactical-3d-canvas" className="min-w-0 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
      <canvas ref={canvasRef} aria-label={label} className="pointer-events-none block h-64 w-full" />
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
const canvasRef = ref<HTMLCanvasElement | null>(null);
let rafId = 0;
onMounted(() => {
  const c = canvasRef.value; const ctx = c?.getContext('2d');
  if (!c || !ctx) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = () => { ctx.clearRect(0, 0, c.width, c.height); ctx.strokeRect(20, 20, 200, 120); if (!reduced && !document.hidden) rafId = requestAnimationFrame(draw); };
  draw();
});
onUnmounted(() => cancelAnimationFrame(rafId));
</script>
<template><canvas ref="canvasRef" width="640" height="400" class="pointer-events-none block h-64 w-full rounded-xl border border-[var(--border-hairline)]" /></template>`,
    svelte: () => `<script lang="ts">
  interface Props { label?: string; }
  let { label = 'Tactical lattice canvas' }: Props = $props();
  let canvasEl: HTMLCanvasElement | undefined;
  $effect(() => {
    const ctx = canvasEl?.getContext('2d');
    if (!canvasEl || !ctx) return;
    let rafId = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = () => { ctx.clearRect(0, 0, 640, 400); ctx.strokeRect(20, 20, 200, 120); if (!reduced && !document.hidden) rafId = requestAnimationFrame(draw); };
    draw();
    return () => cancelAnimationFrame(rafId);
  });
</script>
<canvas bind:this={canvasEl} aria-label={label} width="640" height="400" class="pointer-events-none block h-64 w-full rounded-xl border border-[var(--border-hairline)]"></canvas>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `canvas { display: block; width: 100%; height: 16rem; pointer-events: none; border-radius: 0.75rem; border: 1px solid var(--border-hairline, #e4e4e7); }`,
      `<canvas width="640" height="400" data-slot="tactical-3d-canvas"></canvas>`
    ),
  },

  'tactile-controls': {
    addendum: 'Micro-interaction control kit: SegmentedControl, BudgetMeter (tabular-nums), TactileSwitch (<button role="switch" aria-checked>), and motion-reduce:transition-none.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { options?: string[]; checked?: boolean; onToggle?: (next: boolean) => void; }

export function ${n}({ options = ['Auto', 'Dark', 'Light'], checked = false, onToggle }: ${n}Props) {
  const [selected, setSelected] = React.useState(0);
  return (
    <div data-slot="tactile-controls" className="flex flex-wrap items-center gap-4">
      <div role="radiogroup" className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1">
        {options.map((opt, idx) => (
          <button key={opt} type="button" role="radio" aria-checked={selected === idx} onClick={() => setSelected(idx)}
            className={\`min-h-11 rounded-md px-3 text-sm font-medium touch-manipulation motion-reduce:transition-none \${selected === idx ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]' : 'text-[var(--text-muted)]'}\`}>
            {opt}
          </button>
        ))}
      </div>
      <button type="button" role="switch" aria-checked={checked} aria-label="Enable live telemetry" onClick={() => onToggle?.(!checked)}
        className="inline-flex min-h-11 min-w-14 items-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1 touch-manipulation">
        <span className={\`h-7 w-7 rounded-full bg-[var(--brand-primary)] transition-transform motion-reduce:transition-none \${checked ? 'translate-x-5' : 'translate-x-0'}\`} />
      </button>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const props = withDefaults(defineProps<{ checked?: boolean }>(), { checked: false });
const emit = defineEmits<{ (e: 'toggle', v: boolean): void }>();
const active = ref(0);
</script>
<template>
  <div data-slot="tactile-controls" class="flex items-center gap-4">
    <button v-for="(opt, idx) in ['Auto', 'Dark', 'Light']" :key="opt" type="button" :aria-pressed="active === idx"
      :class="['min-h-11 rounded-lg px-3 text-sm touch-manipulation', active === idx ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]' : 'border border-[var(--border-hairline)]']"
      @click="active = idx">{{ opt }}</button>
    <button type="button" role="switch" :aria-checked="props.checked" aria-label="Toggle" class="min-h-11 min-w-11 rounded-full border border-[var(--border-hairline)] px-3 touch-manipulation" @click="emit('toggle', !props.checked)">Switch</button>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { checked?: boolean; onToggle?: (v: boolean) => void; }
  let { checked = false, onToggle }: Props = $props();
  let active = $state(0);
</script>
<div data-slot="tactile-controls" class="flex items-center gap-4">
  {#each ['Auto', 'Dark', 'Light'] as opt, idx}
    <button type="button" aria-pressed={active === idx} onclick={() => (active = idx)}
      class="min-h-11 rounded-lg px-3 text-sm touch-manipulation {active === idx ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]' : 'border border-[var(--border-hairline)]'}">{opt}</button>
  {/each}
  <button type="button" role="switch" aria-checked={checked} aria-label="Toggle" onclick={() => onToggle?.(!checked)} class="min-h-11 min-w-11 rounded-full border border-[var(--border-hairline)] px-3 touch-manipulation">Switch</button>
</div>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.row { display: flex; gap: 0.75rem; align-items: center; }`,
      `<div class="row" data-slot="tactile-controls">
        <button type="button" role="switch" aria-checked="false" class="btn-ghost" id="sw">Toggle</button>
      </div>`,
      `const sw = this.#root.querySelector('#sw');
       sw?.addEventListener('click', () => sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true')));`
    ),
  },

  'theme-view-transition': {
    addendum: 'Dual-polarity theme toggle syncing documentElement.style.colorScheme and <meta name="color-scheme">, using document.startViewTransition when reduced-motion is off.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { theme?: 'dark' | 'light'; onChange?: (t: 'dark' | 'light') => void; }

export function ${n}({ theme = 'dark', onChange }: ${n}Props) {
  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.classList.toggle('dark', next === 'dark');
      document.documentElement.classList.toggle('light', next === 'light');
      document.documentElement.style.colorScheme = next;
      document.querySelectorAll<HTMLMetaElement>('meta[name="color-scheme"]').forEach((m) => (m.content = next));
      onChange?.(next);
    };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && 'startViewTransition' in document) (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(apply);
    else apply();
  }
  return (
    <button type="button" data-slot="theme-toggle" aria-label="Toggle color theme" aria-pressed={theme === 'dark'} onClick={toggle}
      className="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-sm touch-manipulation">
      {theme === 'dark' ? 'Dark' : 'Light'}
    </button>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const theme = ref<'dark' | 'light'>('dark');
function toggle() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark';
  const apply = () => { document.documentElement.style.colorScheme = theme.value; document.querySelectorAll<HTMLMetaElement>('meta[name="color-scheme"]').forEach((m) => (m.content = theme.value)); };
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'startViewTransition' in document) (document as any).startViewTransition(apply); else apply();
}
</script>
<template>
  <button type="button" data-slot="theme-toggle" aria-label="Toggle color theme" :aria-pressed="theme === 'dark'" class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-3 text-sm touch-manipulation" @click="toggle">{{ theme }}</button>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { initialTheme?: 'dark' | 'light'; }
  let { initialTheme = 'dark' }: Props = $props();
  let theme = $state<'dark' | 'light'>(initialTheme);
  function toggle() {
    theme = theme === 'dark' ? 'light' : 'dark';
    const apply = () => { document.documentElement.style.colorScheme = theme; document.querySelectorAll<HTMLMetaElement>('meta[name="color-scheme"]').forEach((m) => (m.content = theme)); };
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'startViewTransition' in document) (document as any).startViewTransition(apply); else apply();
  }
</script>
<button type="button" data-slot="theme-toggle" aria-label="Toggle color theme" aria-pressed={theme === 'dark'} onclick={toggle} class="min-h-11 min-w-11 rounded-lg border border-[var(--border-hairline)] px-3 text-sm touch-manipulation">{theme}</button>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      ``,
      `<button type="button" class="btn-ghost" data-slot="theme-toggle" aria-label="Toggle color theme" aria-pressed="true" id="theme-btn">Dark</button>`,
      `const btn = this.#root.querySelector('#theme-btn');
       btn?.addEventListener('click', () => {
         const next = document.documentElement.style.colorScheme === 'light' ? 'dark' : 'light';
         document.documentElement.style.colorScheme = next;
         document.querySelectorAll('meta[name="color-scheme"]').forEach((m) => m.setAttribute('content', next));
         btn.setAttribute('aria-pressed', String(next === 'dark'));
         btn.textContent = next === 'dark' ? 'Dark' : 'Light';
       });`
    ),
  },
  'auth-and-settings-flow': {
    addendum: 'AuthSignInCard (autoComplete="username"/"current-password", 44px password reveal toggle, Passkey/Magic-Link, role="alert"), OtpVerificationCard (numeric 6-digit OTP, tabular-nums countdown), and AccountApiKeySettings.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { onSubmit?: (p: { email: string; password: string }) => void; errorMessage?: string; }

export function ${n}({ onSubmit, errorMessage }: ${n}Props) {
  const emailId = React.useId();
  const pwId = React.useId();
  const errId = React.useId();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPw, setShowPw] = React.useState(false);

  return (
    <form
      data-slot="auth-sign-in-card"
      onSubmit={(e) => { e.preventDefault(); onSubmit?.({ email, password }); }}
      className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
    >
      {errorMessage && (
        <div id={errId} role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">
          {errorMessage}
        </div>
      )}
      <div className="space-y-1">
        <label htmlFor={emailId} className="block text-xs font-medium text-[var(--text-primary)]">Email</label>
        <input id={emailId} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)}
          aria-describedby={errorMessage ? errId : undefined}
          className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" />
      </div>
      <div className="space-y-1">
        <label htmlFor={pwId} className="block text-xs font-medium text-[var(--text-primary)]">Password</label>
        <div className="relative flex items-center">
          <input id={pwId} type={showPw ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
            aria-describedby={errorMessage ? errId : undefined}
            className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-3 pr-12 text-base md:text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" />
          <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? 'Hide password' : 'Show password'} aria-pressed={showPw}
            className="absolute right-0 inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-r-lg text-xs text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
            {showPw ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>
      <button type="submit" className="min-h-11 w-full touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
        Sign in
      </button>
    </form>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const email = ref('');
const password = ref('');
const showPw = ref(false);
const emit = defineEmits<{ submit: [payload: { email: string; password: string }] }>();
</script>
<template>
  <form data-slot="auth-sign-in-card" class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5" @submit.prevent="emit('submit', { email, password })">
    <label class="block text-xs font-medium text-[var(--text-primary)]">Email
      <input v-model="email" type="email" autocomplete="username" class="mt-1 min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm text-[var(--text-primary)]" />
    </label>
    <div class="relative flex items-center">
      <input v-model="password" :type="showPw ? 'text' : 'password'" autocomplete="current-password" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-3 pr-12 text-base md:text-sm text-[var(--text-primary)]" />
      <button type="button" :aria-label="showPw ? 'Hide password' : 'Show password'" :aria-pressed="showPw" class="absolute right-0 min-h-11 min-w-11 touch-manipulation px-2 text-xs text-[var(--text-muted)]" @click="showPw = !showPw">{{ showPw ? 'Hide' : 'Show' }}</button>
    </div>
    <button type="submit" class="min-h-11 w-full touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)]">Sign in</button>
  </form>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { onSubmit?: (p: { email: string; password: string }) => void; }
  let { onSubmit }: Props = $props();
  let email = $state('');
  let password = $state('');
  let showPw = $state(false);
</script>
<form data-slot="auth-sign-in-card" onsubmit={(e) => { e.preventDefault(); onSubmit?.({ email, password }); }} class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
  <label class="block text-xs font-medium text-[var(--text-primary)]">Email
    <input bind:value={email} type="email" autocomplete="username" class="mt-1 min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm text-[var(--text-primary)]" />
  </label>
  <div class="relative flex items-center">
    <input bind:value={password} type={showPw ? 'text' : 'password'} autocomplete="current-password" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-3 pr-12 text-base md:text-sm text-[var(--text-primary)]" />
    <button type="button" aria-label={showPw ? 'Hide password' : 'Show password'} aria-pressed={showPw} onclick={() => (showPw = !showPw)} class="absolute right-0 min-h-11 min-w-11 touch-manipulation px-2 text-xs text-[var(--text-muted)]">{showPw ? 'Hide' : 'Show'}</button>
  </div>
  <button type="submit" class="min-h-11 w-full touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)]">Sign in</button>
</form>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.stack { display: grid; gap: 0.75rem; } .row { display: flex; gap: 0.5rem; align-items: center; } .row > input { flex: 1; min-width: 0; }`,
      `<form class="surface stack" data-slot="auth-sign-in-card" id="auth-form">
        <input class="field" type="email" autocomplete="username" placeholder="engineer@company.com" required />
        <div class="row">
          <input class="field" id="pw-input" type="password" autocomplete="current-password" placeholder="Password" required />
          <button type="button" class="btn-ghost" id="pw-toggle" aria-label="Show password" aria-pressed="false">Show</button>
        </div>
        <button type="submit" class="btn">Sign in</button>
      </form>`,
      `const pw = this.#root.querySelector('#pw-input');
       const tog = this.#root.querySelector('#pw-toggle');
       tog?.addEventListener('click', () => {
         const next = pw?.getAttribute('type') === 'password';
         pw?.setAttribute('type', next ? 'text' : 'password');
         tog.setAttribute('aria-pressed', String(next));
         tog.setAttribute('aria-label', next ? 'Hide password' : 'Show password');
         tog.textContent = next ? 'Hide' : 'Show';
       });`
    ),
  },
  'pricing-and-booking-trust': {
    addendum: 'PricingTierMatrix (role="radiogroup" billing toggle, tabular-nums, asymmetric 3-tier grid collapsing at 375px, --brand-primary/--brand-foreground highlight) and BookingCheckoutTrustCard (44px slot selectors, VietQR trust footer).',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { onSelect?: (tierId: string, interval: 'monthly' | 'annual') => void; }

export function ${n}({ onSelect }: ${n}Props) {
  const [interval, setInterval] = React.useState<'monthly' | 'annual'>('annual');
  const tiers = [
    { id: 'starter', name: 'Starter', price: interval === 'annual' ? 15 : 19, recommended: false },
    { id: 'pro', name: 'Studio Pro', price: interval === 'annual' ? 39 : 49, recommended: true },
    { id: 'enterprise', name: 'Enterprise', price: interval === 'annual' ? 119 : 149, recommended: false },
  ];
  return (
    <section data-slot="pricing-tier-matrix" className="min-w-0 space-y-5">
      <div role="radiogroup" aria-label="Billing interval" className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1">
        {(['monthly', 'annual'] as const).map((mode) => (
          <button key={mode} type="button" role="radio" aria-checked={interval === mode} onClick={() => setInterval(mode)}
            className={\`min-h-11 touch-manipulation rounded-md px-3.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] \${interval === mode ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]' : 'text-[var(--text-muted)]'}\`}>
            {mode === 'annual' ? 'Annual (Save 20%)' : 'Monthly'}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1.15fr_1fr]">
        {tiers.map((t) => (
          <article key={t.id} className={\`min-w-0 rounded-xl border p-5 \${t.recommended ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)]' : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)]'}\`}>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">{t.name}</h3>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">\${t.price}/mo</p>
            <button type="button" onClick={() => onSelect?.(t.id, interval)}
              className={\`mt-4 min-h-11 w-full touch-manipulation rounded-lg px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] \${t.recommended ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]' : 'border border-[var(--border-hairline)] text-[var(--text-primary)]'}\`}>
              Select {t.name}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const interval = ref<'monthly' | 'annual'>('annual');
const emit = defineEmits<{ select: [tierId: string, interval: 'monthly' | 'annual'] }>();
</script>
<template>
  <section data-slot="pricing-tier-matrix" class="min-w-0 space-y-5">
    <div role="radiogroup" aria-label="Billing interval" class="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1">
      <button type="button" role="radio" :aria-checked="interval === 'monthly'" class="min-h-11 touch-manipulation rounded-md px-3 text-xs font-medium" @click="interval = 'monthly'">Monthly</button>
      <button type="button" role="radio" :aria-checked="interval === 'annual'" class="min-h-11 touch-manipulation rounded-md px-3 text-xs font-medium" @click="interval = 'annual'">Annual</button>
    </div>
    <div class="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1.15fr_1fr]">
      <article class="min-w-0 rounded-xl border border-[var(--brand-primary)] bg-[var(--surface-elevated)] p-5">
        <h3 class="text-base font-semibold text-[var(--text-primary)]">Studio Pro</h3>
        <p class="mt-2 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">\${{ interval === 'annual' ? 39 : 49 }}/mo</p>
        <button type="button" class="mt-4 min-h-11 w-full touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)]" @click="emit('select', 'pro', interval)">Select Studio Pro</button>
      </article>
    </div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { onSelect?: (tierId: string, interval: 'monthly' | 'annual') => void; }
  let { onSelect }: Props = $props();
  let interval = $state<'monthly' | 'annual'>('annual');
</script>
<section data-slot="pricing-tier-matrix" class="min-w-0 space-y-5">
  <div role="radiogroup" aria-label="Billing interval" class="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1">
    <button type="button" role="radio" aria-checked={interval === 'monthly'} onclick={() => (interval = 'monthly')} class="min-h-11 touch-manipulation rounded-md px-3 text-xs font-medium">Monthly</button>
    <button type="button" role="radio" aria-checked={interval === 'annual'} onclick={() => (interval = 'annual')} class="min-h-11 touch-manipulation rounded-md px-3 text-xs font-medium">Annual</button>
  </div>
  <article class="min-w-0 rounded-xl border border-[var(--brand-primary)] bg-[var(--surface-elevated)] p-5">
    <h3 class="text-base font-semibold text-[var(--text-primary)]">Studio Pro</h3>
    <p class="mt-2 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">\${interval === 'annual' ? 39 : 49}/mo</p>
    <button type="button" onclick={() => onSelect?.('pro', interval)} class="mt-4 min-h-11 w-full touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)]">Select Studio Pro</button>
  </article>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-top: 1rem; } .price { font-family: monospace; font-variant-numeric: tabular-nums; font-size: 1.5rem; font-weight: 700; }`,
      `<div data-slot="pricing-tier-matrix">
        <div role="radiogroup" aria-label="Billing interval">
          <button type="button" class="btn-ghost" role="radio" aria-checked="false" id="m-btn">Monthly</button>
          <button type="button" class="btn" role="radio" aria-checked="true" id="a-btn">Annual</button>
        </div>
        <div class="grid">
          <article class="surface">
            <h3>Studio Pro</h3>
            <p class="price" id="pro-price">$39/mo</p>
            <button type="button" class="btn">Choose Studio Pro</button>
          </article>
        </div>
      </div>`,
      `const mBtn = this.#root.querySelector('#m-btn');
       const aBtn = this.#root.querySelector('#a-btn');
       const price = this.#root.querySelector('#pro-price');
       mBtn?.addEventListener('click', () => { mBtn.setAttribute('aria-checked', 'true'); aBtn?.setAttribute('aria-checked', 'false'); if (price) price.textContent = '$49/mo'; });
       aBtn?.addEventListener('click', () => { aBtn.setAttribute('aria-checked', 'true'); mBtn?.setAttribute('aria-checked', 'false'); if (price) price.textContent = '$39/mo'; });`
    ),
  },
  'onboarding-and-async-states': {
    addendum: 'OnboardingChecklistCard (role="progressbar", tabular-nums counter, 44px step action buttons) and AsyncSurfaceState (empty/offline role="status", error/restricted role="alert", 44px retry CTA).',
    react: (n) => `import * as React from 'react';

export interface OnboardingStep { id: string; title: string; completed: boolean; }
export interface ${n}Props { steps: OnboardingStep[]; onStepAction?: (id: string) => void; }

export function ${n}({ steps, onStepAction }: ${n}Props) {
  const done = steps.filter((s) => s.completed).length;
  const pct = steps.length ? Math.round((done / steps.length) * 100) : 0;
  return (
    <section data-slot="onboarding-checklist-card" className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Workspace setup</h3>
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">{done}/{steps.length}</span>
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-canvas)]">
        <div className="h-full bg-[var(--brand-primary)] transition-[width] motion-reduce:transition-none" style={{ width: \`\${pct}%\` }} />
      </div>
      <ul className="space-y-2">
        {steps.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
            <span className="min-w-0 truncate text-sm text-[var(--text-primary)]">{s.title}</span>
            <button type="button" onClick={() => onStepAction?.(s.id)} className="min-h-11 shrink-0 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
              {s.completed ? 'Review' : 'Configure'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { computed } from 'vue';
interface Step { id: string; title: string; completed: boolean; }
const props = defineProps<{ steps: Step[] }>();
const emit = defineEmits<{ stepAction: [id: string] }>();
const done = computed(() => props.steps.filter((s) => s.completed).length);
const pct = computed(() => (props.steps.length ? Math.round((done.value / props.steps.length) * 100) : 0));
</script>
<template>
  <section data-slot="onboarding-checklist-card" class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
    <div class="flex items-center justify-between gap-2">
      <h3 class="text-sm font-semibold text-[var(--text-primary)]">Workspace setup</h3>
      <span class="font-mono text-xs tabular-nums text-[var(--text-muted)]">{{ done }}/{{ props.steps.length }}</span>
    </div>
    <div role="progressbar" :aria-valuemin="0" :aria-valuemax="props.steps.length" :aria-valuenow="done" class="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-canvas)]">
      <div class="h-full bg-[var(--brand-primary)] transition-[width] motion-reduce:transition-none" :style="{ width: pct + '%' }" />
    </div>
    <ul class="space-y-2">
      <li v-for="s in props.steps" :key="s.id" class="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
        <span class="min-w-0 truncate text-sm text-[var(--text-primary)]">{{ s.title }}</span>
        <button type="button" class="min-h-11 shrink-0 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" @click="emit('stepAction', s.id)">
          {{ s.completed ? 'Review' : 'Configure' }}
        </button>
      </li>
    </ul>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface Step { id: string; title: string; completed: boolean; }
  interface Props { steps: Step[]; onStepAction?: (id: string) => void; }
  let { steps, onStepAction }: Props = $props();
  let done = $derived(steps.filter((s) => s.completed).length);
  let pct = $derived(steps.length ? Math.round((done / steps.length) * 100) : 0);
</script>
<section data-slot="onboarding-checklist-card" class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
  <div class="flex items-center justify-between gap-2">
    <h3 class="text-sm font-semibold text-[var(--text-primary)]">Workspace setup</h3>
    <span class="font-mono text-xs tabular-nums text-[var(--text-muted)]">{done}/{steps.length}</span>
  </div>
  <div role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} class="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-canvas)]">
    <div class="h-full bg-[var(--brand-primary)] transition-[width] motion-reduce:transition-none" style="width: {pct}%"></div>
  </div>
  <ul class="space-y-2">
    {#each steps as s (s.id)}
      <li class="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
        <span class="min-w-0 truncate text-sm text-[var(--text-primary)]">{s.title}</span>
        <button type="button" onclick={() => onStepAction?.(s.id)} class="min-h-11 shrink-0 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
          {s.completed ? 'Review' : 'Configure'}
        </button>
      </li>
    {/each}
  </ul>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.bar { height: 8px; border-radius: 999px; background: var(--surface-canvas, #ffffff); overflow: hidden; margin: 0.75rem 0; } .fill { height: 100%; background: var(--brand-primary, #0069ff); width: 50%; } .row { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; }`,
      `<section class="surface" data-slot="onboarding-checklist-card">
        <div class="row"><strong>Workspace setup</strong><span style="font-variant-numeric: tabular-nums;">1/2</span></div>
        <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="2" aria-valuenow="1"><div class="fill"></div></div>
        <div class="row"><span>Connect repository</span><button type="button" class="btn">Configure</button></div>
      </section>`
    ),
  },
  'upload-and-media-dropzone': {
    addendum: 'FileUploadDropzone built on a real <input type="file" class="sr-only"> + <label> + 44px browse <button> (zero <div onClick>), role="alert" MIME/size validation, tabular-nums sizes, role="progressbar", and 44x44px remove/retry buttons.',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { accept?: string[]; maxSizeBytes?: number; onFiles?: (files: File[]) => void; }

export function ${n}({ accept = ['image/png', 'application/pdf'], maxSizeBytes = 5 * 1024 * 1024, onFiles }: ${n}Props) {
  const inputId = React.useId();
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function validate(list: FileList | null) {
    if (!list?.length) return;
    const files = Array.from(list);
    for (const f of files) {
      if (accept.length && !accept.includes(f.type)) { setError(\`Unsupported type: \${f.type || f.name}\`); return; }
      if (f.size > maxSizeBytes) { setError(\`File too large: \${f.name}\`); return; }
    }
    setError(null);
    onFiles?.(files);
  }

  return (
    <section data-slot="file-upload-dropzone" className="min-w-0 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
      <label htmlFor={inputId} className="block text-sm font-semibold text-[var(--text-primary)]">Upload assets</label>
      <div
        data-state={dragging ? 'dragging' : 'idle'}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={(e) => { e.preventDefault(); setDragging(false); }}
        onDrop={(e) => { e.preventDefault(); setDragging(false); validate(e.dataTransfer.files); }}
        className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 text-center"
      >
        <input ref={inputRef} id={inputId} type="file" multiple accept={accept.join(',')} onChange={(e) => validate(e.target.files)} className="sr-only" />
        <p className="text-xs text-[var(--text-muted)]">Drop files here or browse from your device</p>
        <button type="button" onClick={() => inputRef.current?.click()} className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
          Choose files
        </button>
      </div>
      {error && <div role="alert" className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs text-[var(--text-primary)]">{error}</div>}
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const inputRef = ref<HTMLInputElement | null>(null);
const dragging = ref(false);
const error = ref<string | null>(null);
const emit = defineEmits<{ files: [files: File[]] }>();
function onFiles(list: FileList | null) {
  if (!list?.length) return;
  error.value = null;
  emit('files', Array.from(list));
}
</script>
<template>
  <section data-slot="file-upload-dropzone" class="min-w-0 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
    <label for="pl-upload-input" class="block text-sm font-semibold text-[var(--text-primary)]">Upload assets</label>
    <div :data-state="dragging ? 'dragging' : 'idle'" class="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 text-center" @dragover.prevent="dragging = true" @dragleave.prevent="dragging = false" @drop.prevent="dragging = false; onFiles($event.dataTransfer?.files ?? null)">
      <input id="pl-upload-input" ref="inputRef" type="file" multiple class="sr-only" @change="onFiles(($event.target as HTMLInputElement).files)" />
      <p class="text-xs text-[var(--text-muted)]">Drop files here or browse from your device</p>
      <button type="button" class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" @click="inputRef?.click()">Choose files</button>
    </div>
    <div v-if="error" role="alert" class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs text-[var(--text-primary)]">{{ error }}</div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { onFiles?: (files: File[]) => void; }
  let { onFiles }: Props = $props();
  let inputEl: HTMLInputElement | null = $state(null);
  let dragging = $state(false);
  let error = $state<string | null>(null);
  function handleList(list: FileList | null) {
    if (!list?.length) return;
    error = null;
    onFiles?.(Array.from(list));
  }
</script>
<section data-slot="file-upload-dropzone" class="min-w-0 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
  <label for="pl-svelte-upload" class="block text-sm font-semibold text-[var(--text-primary)]">Upload assets</label>
  <div data-state={dragging ? 'dragging' : 'idle'} ondragover={(e) => { e.preventDefault(); dragging = true; }} ondragleave={(e) => { e.preventDefault(); dragging = false; }} ondrop={(e) => { e.preventDefault(); dragging = false; handleList(e.dataTransfer?.files ?? null); }} class="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 text-center">
    <input id="pl-svelte-upload" bind:this={inputEl} type="file" multiple onchange={(e) => handleList(e.currentTarget.files)} class="sr-only" />
    <p class="text-xs text-[var(--text-muted)]">Drop files here or browse from your device</p>
    <button type="button" onclick={() => inputEl?.click()} class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Choose files</button>
  </div>
  {#if error}<div role="alert" class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs text-[var(--text-primary)]">{error}</div>{/if}
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.zone { border: 1px dashed var(--border-hairline, #e4e4e7); border-radius: 0.75rem; padding: 1.5rem; text-align: center; background: var(--surface-canvas, #ffffff); } .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }`,
      `<section class="surface" data-slot="file-upload-dropzone">
        <div class="zone" id="drop-zone" data-state="idle">
          <input id="wc-file" class="sr-only" type="file" multiple />
          <p>Drop files here or browse</p>
          <button type="button" class="btn" id="browse-btn">Choose files</button>
        </div>
        <div id="file-summary" role="status" style="margin-top: 0.75rem; font-variant-numeric: tabular-nums;"></div>
      </section>`,
      `const input = this.#root.querySelector('#wc-file');
       const btn = this.#root.querySelector('#browse-btn');
       const summary = this.#root.querySelector('#file-summary');
       btn?.addEventListener('click', () => input?.click());
       input?.addEventListener('change', () => {
         const count = input.files?.length ?? 0;
         if (summary) summary.textContent = count ? count + ' file(s) selected' : '';
       });`
    ),
  },
  'responsive-app-shell': {
    addendum:
      'Responsive 3-region App Shell with overflow-x-clip outer wrapper, sticky collapsible left rail, native <dialog closedby="any"> mobile drawer, IME-safe sticky search header (text-base md:text-sm), and 4-state async canvas (populated/loading/empty/error).',
    react: (n) => `import * as React from 'react';

export type AppShellState = 'populated' | 'loading' | 'empty' | 'error';
export interface ${n}NavItem { id: string; label: string; }
export interface ${n}Props {
  brand?: string;
  navItems?: ${n}NavItem[];
  children?: React.ReactNode;
}

const DEFAULT_NAV: ${n}NavItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'telemetry', label: 'Telemetry' },
  { id: 'settings', label: 'Settings' },
];

export function ${n}({ brand = 'Precision Ops', navItems = DEFAULT_NAV, children }: ${n}Props) {
  const [activeId, setActiveId] = React.useState(navItems[0]?.id ?? 'overview');
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [state, setState] = React.useState<AppShellState>('populated');
  const dialogRef = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (mobileOpen && !dlg.open) dlg.showModal();
    if (!mobileOpen && dlg.open) dlg.close();
  }, [mobileOpen]);

  return (
    <div data-slot="responsive-app-shell" className="min-h-dvh overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)] md:flex">
      <aside aria-label="Primary navigation" className={\`hidden border-r border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 md:sticky md:top-0 md:flex md:h-dvh md:flex-col md:justify-between \${collapsed ? 'md:w-16' : 'md:w-60'}\`}>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <button key={item.id} type="button" onClick={() => setActiveId(item.id)} aria-current={activeId === item.id ? 'page' : undefined} className="flex min-h-11 w-full touch-manipulation items-center rounded-lg px-3 text-left text-sm font-medium text-[var(--text-primary)] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
              {collapsed ? item.label.slice(0, 2) : item.label}
            </button>
          ))}
        </nav>
        <button type="button" aria-expanded={!collapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed((v) => !v)} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-primary)]">
          {collapsed ? 'Expand' : 'Collapse'}
        </button>
      </aside>
      <dialog ref={dialogRef} closedby="any" onClose={() => setMobileOpen(false)} className="overscroll-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 text-[var(--text-primary)]">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-sm font-semibold">{brand}</span>
          <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs">Close</button>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <button key={item.id} type="button" onClick={() => { setActiveId(item.id); setMobileOpen(false); }} className="flex min-h-11 w-full touch-manipulation items-center rounded-lg px-3 text-left text-sm">{item.label}</button>
          ))}
        </nav>
      </dialog>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-3">
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Open navigation" onClick={() => setMobileOpen(true)} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs md:hidden">Menu</button>
            <span className="text-sm font-semibold">{brand}</span>
          </div>
          <label className="sr-only" htmlFor="pl-shell-search">Search workspace</label>
          <input id="pl-shell-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.nativeEvent.isComposing || e.keyCode === 229) return; }} placeholder="Search workspace" className="min-h-11 w-full max-w-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-base text-[var(--text-primary)] md:text-sm" />
          <div className="flex items-center gap-1">
            {(['populated', 'loading', 'empty', 'error'] as AppShellState[]).map((s) => (
              <button key={s} type="button" aria-pressed={state === s} onClick={() => setState(s)} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium">{s}</button>
            ))}
          </div>
        </header>
        <main className="min-w-0 p-4">
          {state === 'loading' && <p role="status" className="text-sm text-[var(--text-muted)]">Loading workspace telemetry...</p>}
          {state === 'empty' && <p className="text-sm text-[var(--text-muted)]">No records match the current filter.</p>}
          {state === 'error' && <p role="alert" className="text-sm text-[var(--text-primary)]">Failed to load workspace data. Retry when ready.</p>}
          {state === 'populated' && (children ?? <p className="text-sm text-[var(--text-primary)]">Active section: {activeId}</p>)}
        </main>
      </div>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const activeId = ref('overview');
const collapsed = ref(false);
const mobileOpen = ref(false);
const query = ref('');
const canvasState = ref<'populated' | 'loading' | 'empty' | 'error'>('populated');
const navItems = [
  { id: 'overview', label: 'Overview' },
  { id: 'telemetry', label: 'Telemetry' },
  { id: 'settings', label: 'Settings' },
];
</script>
<template>
  <div data-slot="responsive-app-shell" class="min-h-dvh overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)] md:flex">
    <aside aria-label="Primary navigation" class="hidden border-r border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 md:sticky md:top-0 md:flex md:h-dvh md:w-60 md:flex-col md:justify-between">
      <nav class="space-y-1">
        <button v-for="item in navItems" :key="item.id" type="button" :aria-current="activeId === item.id ? 'page' : undefined" class="flex min-h-11 w-full touch-manipulation items-center rounded-lg px-3 text-left text-sm font-medium text-[var(--text-primary)]" @click="activeId = item.id">{{ item.label }}</button>
      </nav>
      <button type="button" :aria-expanded="!collapsed" class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs" @click="collapsed = !collapsed">{{ collapsed ? 'Expand' : 'Collapse' }}</button>
    </aside>
    <div class="min-w-0 flex-1">
      <header class="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-3">
        <button type="button" aria-label="Open navigation" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs md:hidden" @click="mobileOpen = !mobileOpen">Menu</button>
        <label for="pl-vue-shell-search" class="sr-only">Search workspace</label>
        <input id="pl-vue-shell-search" v-model="query" type="search" placeholder="Search workspace" class="min-h-11 w-full max-w-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-base text-[var(--text-primary)] md:text-sm" />
        <div class="flex items-center gap-1">
          <button v-for="s in (['populated', 'loading', 'empty', 'error'] as const)" :key="s" type="button" :aria-pressed="canvasState === s" class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs" @click="canvasState = s">{{ s }}</button>
        </div>
      </header>
      <main class="min-w-0 p-4">
        <p v-if="canvasState === 'loading'" role="status" class="text-sm text-[var(--text-muted)]">Loading workspace telemetry...</p>
        <p v-else-if="canvasState === 'empty'" class="text-sm text-[var(--text-muted)]">No records match the current filter.</p>
        <p v-else-if="canvasState === 'error'" role="alert" class="text-sm text-[var(--text-primary)]">Failed to load workspace data.</p>
        <p v-else class="text-sm text-[var(--text-primary)]">Active section: {{ activeId }}</p>
      </main>
    </div>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { brand?: string; }
  let { brand = 'Precision Ops' }: Props = $props();
  let activeId = $state('overview');
  let collapsed = $state(false);
  let query = $state('');
  let canvasState = $state<'populated' | 'loading' | 'empty' | 'error'>('populated');
  const navItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'telemetry', label: 'Telemetry' },
    { id: 'settings', label: 'Settings' },
  ];
</script>
<div data-slot="responsive-app-shell" class="min-h-dvh overflow-x-clip bg-[var(--surface-canvas)] text-[var(--text-primary)] md:flex">
  <aside aria-label="Primary navigation" class="hidden border-r border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 md:sticky md:top-0 md:flex md:h-dvh md:w-60 md:flex-col md:justify-between">
    <nav class="space-y-1">
      {#each navItems as item}
        <button type="button" aria-current={activeId === item.id ? 'page' : undefined} onclick={() => (activeId = item.id)} class="flex min-h-11 w-full touch-manipulation items-center rounded-lg px-3 text-left text-sm font-medium text-[var(--text-primary)]">{item.label}</button>
      {/each}
    </nav>
    <button type="button" aria-expanded={!collapsed} onclick={() => (collapsed = !collapsed)} class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs">{collapsed ? 'Expand' : 'Collapse'}</button>
  </aside>
  <div class="min-w-0 flex-1">
    <header class="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-3">
      <label for="pl-svelte-shell-search" class="sr-only">Search workspace</label>
      <input id="pl-svelte-shell-search" bind:value={query} type="search" placeholder="Search workspace" class="min-h-11 w-full max-w-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-base text-[var(--text-primary)] md:text-sm" />
      <div class="flex items-center gap-1">
        {#each ['populated', 'loading', 'empty', 'error'] as const as s}
          <button type="button" aria-pressed={canvasState === s} onclick={() => (canvasState = s)} class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs">{s}</button>
        {/each}
      </div>
    </header>
    <main class="min-w-0 p-4">
      {#if canvasState === 'loading'}<p role="status" class="text-sm text-[var(--text-muted)]">Loading workspace telemetry...</p>
      {:else if canvasState === 'empty'}<p class="text-sm text-[var(--text-muted)]">No records match the current filter.</p>
      {:else if canvasState === 'error'}<p role="alert" class="text-sm text-[var(--text-primary)]">Failed to load workspace data.</p>
      {:else}<p class="text-sm text-[var(--text-primary)]">Active section: {activeId}</p>{/if}
    </main>
  </div>
</div>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.shell { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 1rem; overflow-x: clip; } @media (max-width: 768px) { .shell { grid-template-columns: minmax(0, 1fr); } } .rail { border: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-elevated, #f4f4f5); border-radius: 0.75rem; padding: 0.75rem; display: flex; flex-direction: column; gap: 0.5rem; }`,
      `<div class="shell" data-slot="responsive-app-shell">
        <aside class="rail" aria-label="Primary navigation">
          <button type="button" class="btn-ghost" data-nav="overview">Overview</button>
          <button type="button" class="btn-ghost" data-nav="telemetry">Telemetry</button>
          <button type="button" class="btn-ghost" data-nav="settings">Settings</button>
        </aside>
        <main class="surface" style="min-width: 0;">
          <input id="wc-shell-search" class="field" type="search" aria-label="Search workspace" placeholder="Search workspace" />
          <p id="wc-shell-status" style="margin-top: 0.75rem;">Active section: overview</p>
        </main>
      </div>`,
      `const status = this.#root.querySelector('#wc-shell-status');
       this.#root.querySelectorAll('[data-nav]').forEach((btn) => {
         btn.addEventListener('click', () => {
           if (status) status.textContent = 'Active section: ' + btn.getAttribute('data-nav');
         });
       });`
    ),
  },
  'kpi-and-sparkline-telemetry': {
    addendum:
      'KPI & Sparkline Telemetry grid with zero-dependency SVG <polyline> sparklines (vectorEffect="non-scaling-stroke"), semantic <figure> + .sr-only <table> screen-reader fallback, tabular-nums TrendDeltaPill, and >=44px timeframe filters.',
    react: (n) => `import * as React from 'react';

export interface ${n}Metric { id: string; label: string; value: string; delta: string; points: number[]; }
export interface ${n}Props { metrics: ${n}Metric[]; }

export function ${n}({ metrics }: ${n}Props) {
  const [windowKey, setWindowKey] = React.useState<'7d' | '30d' | '90d'>('30d');
  return (
    <section data-slot="kpi-and-sparkline-telemetry" className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Telemetry</h2>
        <div className="flex items-center gap-1" role="group" aria-label="Timeframe">
          {(['7d', '30d', '90d'] as const).map((tf) => (
            <button key={tf} type="button" aria-pressed={windowKey === tf} onClick={() => setWindowKey(tf)} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors motion-reduce:transition-none">
              {tf}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m) => {
          const min = Math.min(...m.points);
          const span = Math.max(...m.points) - min || 1;
          const pts = m.points.map((v, i) => \`\${(i / Math.max(1, m.points.length - 1)) * 200},\${50 - ((v - min) / span) * 40}\`).join(' ');
          return (
            <article key={m.id} className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-[var(--text-muted)]">{m.label}</span>
                <span className="font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]">{m.delta}</span>
              </div>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">{m.value}</p>
              <figure className="mt-3">
                <svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true" className="h-14 w-full">
                  <polyline fill="none" stroke="var(--brand-primary)" strokeWidth="2" vectorEffect="non-scaling-stroke" points={pts} />
                </svg>
                <figcaption className="sr-only">{m.label} trend ({windowKey})</figcaption>
              </figure>
            </article>
          );
        })}
      </div>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const timeframe = ref<'7d' | '30d' | '90d'>('30d');
const metrics = [
  { id: 'latency', label: 'p95 Latency', value: '142 ms', delta: '-12.4%', pts: '0,40 50,34 100,26 150,22 200,14' },
  { id: 'uptime', label: 'Availability', value: '99.98%', delta: '+0.04%', pts: '0,24 50,20 100,18 150,14 200,12' },
];
</script>
<template>
  <section data-slot="kpi-and-sparkline-telemetry" class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-base font-semibold text-[var(--text-primary)]">Telemetry</h2>
      <div class="flex items-center gap-1" role="group" aria-label="Timeframe">
        <button v-for="tf in (['7d', '30d', '90d'] as const)" :key="tf" type="button" :aria-pressed="timeframe === tf" class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]" @click="timeframe = tf">{{ tf }}</button>
      </div>
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
      <article v-for="m in metrics" :key="m.id" class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
        <div class="flex items-baseline justify-between gap-2">
          <span class="text-xs text-[var(--text-muted)]">{{ m.label }}</span>
          <span class="font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]">{{ m.delta }}</span>
        </div>
        <p class="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">{{ m.value }}</p>
        <figure class="mt-3">
          <svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true" class="h-14 w-full">
            <polyline fill="none" stroke="var(--brand-primary)" stroke-width="2" vector-effect="non-scaling-stroke" :points="m.pts" />
          </svg>
          <figcaption class="sr-only">{{ m.label }} trend ({{ timeframe }})</figcaption>
        </figure>
      </article>
    </div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { title?: string; }
  let { title = 'Telemetry' }: Props = $props();
  let timeframe = $state<'7d' | '30d' | '90d'>('30d');
  const metrics = [
    { id: 'latency', label: 'p95 Latency', value: '142 ms', delta: '-12.4%', pts: '0,40 50,34 100,26 150,22 200,14' },
    { id: 'uptime', label: 'Availability', value: '99.98%', delta: '+0.04%', pts: '0,24 50,20 100,18 150,14 200,12' },
  ];
</script>
<section data-slot="kpi-and-sparkline-telemetry" class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 class="text-base font-semibold text-[var(--text-primary)]">Telemetry</h2>
    <div class="flex items-center gap-1" role="group" aria-label="Timeframe">
      {#each ['7d', '30d', '90d'] as const as tf}
        <button type="button" aria-pressed={timeframe === tf} onclick={() => (timeframe = tf)} class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]">{tf}</button>
      {/each}
    </div>
  </div>
  <div class="grid gap-4 sm:grid-cols-2">
    {#each metrics as m}
      <article class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
        <div class="flex items-baseline justify-between gap-2">
          <span class="text-xs text-[var(--text-muted)]">{m.label}</span>
          <span class="font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]">{m.delta}</span>
        </div>
        <p class="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">{m.value}</p>
        <figure class="mt-3">
          <svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true" class="h-14 w-full">
            <polyline fill="none" stroke="var(--brand-primary)" stroke-width="2" vector-effect="non-scaling-stroke" points={m.pts} />
          </svg>
          <figcaption class="sr-only">{m.label} trend ({timeframe})</figcaption>
        </figure>
      </article>
    {/each}
  </div>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.75rem; } .kpi-card { border: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-canvas, #ffffff); border-radius: 0.75rem; padding: 1rem; font-variant-numeric: tabular-nums; }`,
      `<section class="surface" data-slot="kpi-and-sparkline-telemetry">
        <div class="kpi-grid">
          <article class="kpi-card">
            <div>p95 Latency <span>-12.4%</span></div>
            <strong style="font-size: 1.5rem;">142 ms</strong>
            <svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true" style="width:100%;height:3.5rem;display:block;margin-top:0.5rem;">
              <polyline fill="none" stroke="var(--brand-primary, #0069ff)" stroke-width="2" vector-effect="non-scaling-stroke" points="0,40 50,34 100,26 150,22 200,14" />
            </svg>
          </article>
        </div>
      </section>`
    ),
  },
  'ai-approval-and-diff-review': {
    addendum: 'Human-in-the-loop AI proposal card with unified/split semantic diff (+/- markers + sr-only labels), risk level pill, A/R/E keyboard shortcuts (IME & input safe), optional revision note input, and undo/rollback bar.',
    react: (n) => `import * as React from 'react';

export type RiskLevel = 'standard' | 'elevated' | 'destructive';
export interface ${n}Props { title?: string; filePath?: string; riskLevel?: RiskLevel; }

export function ${n}({
  title = 'Shorten edge signing key TTL',
  filePath = 'src/server/auth/signing-keys.ts',
  riskLevel = 'elevated',
}: ${n}Props) {
  const noteId = React.useId();
  const [viewMode, setViewMode] = React.useState<'unified' | 'split'>('unified');
  const [decision, setDecision] = React.useState<'pending' | 'approved' | 'rejected' | 'revision'>('pending');
  const [note, setNote] = React.useState('');

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.isComposing || e.keyCode === 229 || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return;
      const k = e.key.toLowerCase();
      if (k === 'a') setDecision('approved');
      else if (k === 'r') setDecision('rejected');
      else if (k === 'e') setDecision('revision');
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section data-slot="ai-approval-and-diff-review" data-state={decision} className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <span className="inline-flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 text-xs font-medium text-[var(--text-primary)]">{riskLevel} risk</span>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Diff view">
          <button type="button" aria-pressed={viewMode === 'unified'} onClick={() => setViewMode('unified')} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]">Unified</button>
          <button type="button" aria-pressed={viewMode === 'split'} onClick={() => setViewMode('split')} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]">Split</button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-xs">
        <div className="mb-2 text-[var(--text-muted)]">{filePath}</div>
        <div className="text-[var(--text-muted)]"><span aria-hidden="true">- </span><span className="sr-only">Removed: </span>const ttlSeconds = 86400 * 30;</div>
        <div className="font-medium text-[var(--text-primary)]"><span aria-hidden="true">+ </span><span className="sr-only">Added: </span>const ttlSeconds = 86400 * 7;</div>
      </div>
      {decision !== 'pending' && (
        <div role="status" className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-xs">
          <span>Decision: {decision}</span>
          <button type="button" onClick={() => setDecision('pending')} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium">Undo</button>
        </div>
      )}
      <div className="space-y-2">
        <label htmlFor={noteId} className="block text-xs font-medium text-[var(--text-muted)]">Revision note</label>
        <input id={noteId} type="text" autoComplete="off" value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => { if (!e.nativeEvent.isComposing && e.keyCode !== 229 && e.key === 'Enter') setDecision('revision'); }} className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] md:text-sm" />
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={() => setDecision('rejected')} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)]">Reject</button>
        <button type="button" onClick={() => setDecision('revision')} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)]">Revise</button>
        <button type="button" onClick={() => setDecision('approved')} className="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)]">Approve</button>
      </div>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
const props = withDefaults(defineProps<{ title?: string; filePath?: string; riskLevel?: 'standard' | 'elevated' | 'destructive' }>(), {
  title: 'Shorten edge signing key TTL',
  filePath: 'src/server/auth/signing-keys.ts',
  riskLevel: 'elevated',
});
const viewMode = ref<'unified' | 'split'>('unified');
const decision = ref<'pending' | 'approved' | 'rejected' | 'revision'>('pending');
const note = ref('');
function onKeyDown(e: KeyboardEvent) {
  if (e.isComposing || e.keyCode === 229 || e.metaKey || e.ctrlKey || e.altKey) return;
  const el = e.target as HTMLElement | null;
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return;
  const k = e.key.toLowerCase();
  if (k === 'a') decision.value = 'approved';
  else if (k === 'r') decision.value = 'rejected';
  else if (k === 'e') decision.value = 'revision';
}
onMounted(() => window.addEventListener('keydown', onKeyDown));
onUnmounted(() => window.removeEventListener('keydown', onKeyDown));
</script>
<template>
  <section data-slot="ai-approval-and-diff-review" :data-state="decision" class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="min-w-0 space-y-1">
        <span class="inline-flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 text-xs font-medium text-[var(--text-primary)]">{{ props.riskLevel }} risk</span>
        <h3 class="text-base font-semibold text-[var(--text-primary)]">{{ props.title }}</h3>
      </div>
      <div class="flex items-center gap-1" role="group" aria-label="Diff view">
        <button type="button" :aria-pressed="viewMode === 'unified'" @click="viewMode = 'unified'" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]">Unified</button>
        <button type="button" :aria-pressed="viewMode === 'split'" @click="viewMode = 'split'" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]">Split</button>
      </div>
    </div>
    <div class="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-xs">
      <div class="mb-2 text-[var(--text-muted)]">{{ props.filePath }}</div>
      <div class="text-[var(--text-muted)]"><span aria-hidden="true">- </span><span class="sr-only">Removed: </span>const ttlSeconds = 86400 * 30;</div>
      <div class="font-medium text-[var(--text-primary)]"><span aria-hidden="true">+ </span><span class="sr-only">Added: </span>const ttlSeconds = 86400 * 7;</div>
    </div>
    <div v-if="decision !== 'pending'" role="status" class="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-xs">
      <span>Decision: {{ decision }}</span>
      <button type="button" @click="decision = 'pending'" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium">Undo</button>
    </div>
    <div class="space-y-1.5">
      <label for="ai-rev-note" class="block text-xs font-medium text-[var(--text-muted)]">Revision note</label>
      <input id="ai-rev-note" v-model="note" type="text" autocomplete="off" @keydown.enter="(e) => { if (!e.isComposing && e.keyCode !== 229) decision = 'revision'; }" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] md:text-sm" />
    </div>
    <div class="flex flex-wrap justify-end gap-2">
      <button type="button" @click="decision = 'rejected'" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)]">Reject</button>
      <button type="button" @click="decision = 'revision'" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)]">Revise</button>
      <button type="button" @click="decision = 'approved'" class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)]">Approve</button>
    </div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { title?: string; filePath?: string; riskLevel?: 'standard' | 'elevated' | 'destructive'; }
  let { title = 'Shorten edge signing key TTL', filePath = 'src/server/auth/signing-keys.ts', riskLevel = 'elevated' }: Props = $props();
  let viewMode = $state<'unified' | 'split'>('unified');
  let decision = $state<'pending' | 'approved' | 'rejected' | 'revision'>('pending');
  let note = $state('');
  function handleGlobalKey(e: KeyboardEvent) {
    if (e.isComposing || e.keyCode === 229 || e.metaKey || e.ctrlKey || e.altKey) return;
    const el = e.target as HTMLElement | null;
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return;
    const k = e.key.toLowerCase();
    if (k === 'a') decision = 'approved';
    else if (k === 'r') decision = 'rejected';
    else if (k === 'e') decision = 'revision';
  }
</script>
<svelte:window onkeydown={handleGlobalKey} />
<section data-slot="ai-approval-and-diff-review" data-state={decision} class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <div class="min-w-0 space-y-1">
      <span class="inline-flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 text-xs font-medium text-[var(--text-primary)]">{riskLevel} risk</span>
      <h3 class="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
    </div>
    <div class="flex items-center gap-1" role="group" aria-label="Diff view">
      <button type="button" aria-pressed={viewMode === 'unified'} onclick={() => (viewMode = 'unified')} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]">Unified</button>
      <button type="button" aria-pressed={viewMode === 'split'} onclick={() => (viewMode = 'split')} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]">Split</button>
    </div>
  </div>
  <div class="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-xs">
    <div class="mb-2 text-[var(--text-muted)]">{filePath}</div>
    <div class="text-[var(--text-muted)]"><span aria-hidden="true">- </span><span class="sr-only">Removed: </span>const ttlSeconds = 86400 * 30;</div>
    <div class="font-medium text-[var(--text-primary)]"><span aria-hidden="true">+ </span><span class="sr-only">Added: </span>const ttlSeconds = 86400 * 7;</div>
  </div>
  {#if decision !== 'pending'}
    <div role="status" class="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-xs">
      <span>Decision: {decision}</span>
      <button type="button" onclick={() => (decision = 'pending')} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium">Undo</button>
    </div>
  {/if}
  <div class="space-y-1.5">
    <label for="ai-rev-note" class="block text-xs font-medium text-[var(--text-muted)]">Revision note</label>
    <input id="ai-rev-note" bind:value={note} type="text" autocomplete="off" onkeydown={(e) => { if (!e.isComposing && e.keyCode !== 229 && e.key === 'Enter') decision = 'revision'; }} class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] md:text-sm" />
  </div>
  <div class="flex flex-wrap justify-end gap-2">
    <button type="button" onclick={() => (decision = 'rejected')} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)]">Reject</button>
    <button type="button" onclick={() => (decision = 'revision')} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)]">Revise</button>
    <button type="button" onclick={() => (decision = 'approved')} class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)]">Approve</button>
  </div>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.diff-box { border: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-canvas, #ffffff); border-radius: 0.5rem; padding: 0.75rem; font-family: monospace; font-size: 0.75rem; overflow-x: auto; } .actions { display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: flex-end; margin-top: 0.75rem; }`,
      `<section class="surface" data-slot="ai-approval-and-diff-review">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.75rem;">
          <strong>Shorten edge signing key TTL</strong>
          <span style="font-size:0.75rem;border:1px solid var(--border-hairline,#e4e4e7);padding:0.125rem 0.5rem;border-radius:0.375rem;">Elevated risk</span>
        </div>
        <div class="diff-box">
          <div><span aria-hidden="true">- </span>const ttlSeconds = 86400 * 30;</div>
          <div><strong><span aria-hidden="true">+ </span>const ttlSeconds = 86400 * 7;</strong></div>
        </div>
        <div style="margin-top:0.75rem;">
          <label for="wc-rev-note" style="display:block;font-size:0.75rem;margin-bottom:0.25rem;">Revision note</label>
          <input id="wc-rev-note" class="field" type="text" autocomplete="off" style="width:100%;" />
        </div>
        <div class="actions">
          <button type="button" class="btn-ghost" data-act="reject">Reject</button>
          <button type="button" class="btn-ghost" data-act="revise">Revise</button>
          <button type="button" class="btn" data-act="approve">Approve</button>
        </div>
      </section>`
    ),
  },
  'faceted-filter-and-wizard': {
    addendum: 'FacetedFilterToolbar (IME-safe search input, aria-pressed facet pills, tabular-nums active count, clear-all, 375px mobile drawer toggle) + MultiStepWizard (aria-current="step" rail, validation gate, draft-saved badge, safe-area sticky footer).',
    react: (n) => `import * as React from 'react';

export interface ${n}Props { facets?: string[]; }

export function ${n}({ facets = ['Edge Runtime', 'WCAG AA', 'Zero Deps'] }: ${n}Props) {
  const searchId = React.useId();
  const [query, setQuery] = React.useState('');
  const [selected, setSelected] = React.useState<string[]>(['WCAG AA']);
  const [step, setStep] = React.useState(0);
  const activeCount = selected.length + (query.trim() ? 1 : 0);

  return (
    <div data-slot="faceted-filter-and-wizard" className="min-w-0 space-y-4">
      <div className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <label htmlFor={searchId} className="block text-xs font-medium text-[var(--text-muted)]">Filter items</label>
            <input id={searchId} type="search" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (!e.nativeEvent.isComposing && e.keyCode !== 229 && e.key === 'Escape') setQuery(''); }} className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] md:text-sm" />
          </div>
          {activeCount > 0 && (
            <button type="button" onClick={() => { setQuery(''); setSelected([]); }} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium tabular-nums">Clear ({activeCount})</button>
          )}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Facet filters">
          {facets.map((f) => {
            const pressed = selected.includes(f);
            return (
              <button key={f} type="button" aria-pressed={pressed} onClick={() => setSelected((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]))} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]">{f}</button>
            );
          })}
        </div>
      </div>
      <section className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] p-4">
          <ol className="flex flex-wrap gap-2" aria-label="Steps">
            {['Scope', 'Review'].map((label, idx) => (
              <li key={label}><button type="button" aria-current={step === idx ? 'step' : undefined} onClick={() => setStep(idx)} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium">{idx + 1}. {label}</button></li>
            ))}
          </ol>
          <span role="status" className="font-mono text-xs tabular-nums text-[var(--text-muted)]">Draft saved</span>
        </div>
        <div className="sticky bottom-0 flex justify-between border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
          <button type="button" disabled={step === 0} onClick={() => setStep(0)} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-medium">Back</button>
          <button type="button" onClick={() => setStep(1)} className="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)]">Continue</button>
        </div>
      </section>
    </div>
  );
}`,
    vue: () => `<script setup lang="ts">
import { computed, ref } from 'vue';
const facets = ['Edge Runtime', 'WCAG AA', 'Zero Deps'];
const query = ref('');
const selected = ref<string[]>(['WCAG AA']);
const step = ref(0);
const activeCount = computed(() => selected.value.length + (query.value.trim() ? 1 : 0));
function toggleFacet(f: string) {
  selected.value = selected.value.includes(f) ? selected.value.filter((x) => x !== f) : [...selected.value, f];
}
</script>
<template>
  <div data-slot="faceted-filter-and-wizard" class="min-w-0 space-y-4">
    <div class="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <div class="flex flex-wrap items-end gap-2">
        <div class="min-w-0 flex-1 space-y-1">
          <label for="facet-search" class="block text-xs font-medium text-[var(--text-muted)]">Filter items</label>
          <input id="facet-search" v-model="query" type="search" autocomplete="off" @keydown.enter="(e) => { if (e.isComposing || e.keyCode === 229) e.preventDefault(); }" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] md:text-sm" />
        </div>
        <button v-if="activeCount > 0" type="button" @click="query = ''; selected = []" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium tabular-nums">Clear ({{ activeCount }})</button>
      </div>
      <div class="flex flex-wrap gap-2" role="group" aria-label="Facet filters">
        <button v-for="f in facets" :key="f" type="button" :aria-pressed="selected.includes(f)" @click="toggleFacet(f)" class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]">{{ f }}</button>
      </div>
    </div>
    <section class="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] p-4">
        <ol class="flex flex-wrap gap-2" aria-label="Steps">
          <li><button type="button" :aria-current="step === 0 ? 'step' : undefined" @click="step = 0" class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium">1. Scope</button></li>
          <li><button type="button" :aria-current="step === 1 ? 'step' : undefined" @click="step = 1" class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium">2. Review</button></li>
        </ol>
        <span role="status" class="font-mono text-xs tabular-nums text-[var(--text-muted)]">Draft saved</span>
      </div>
      <div class="sticky bottom-0 flex justify-between border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
        <button type="button" :disabled="step === 0" @click="step = 0" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-medium">Back</button>
        <button type="button" @click="step = 1" class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)]">Continue</button>
      </div>
    </section>
  </div>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { facets?: string[]; }
  let { facets = ['Edge Runtime', 'WCAG AA', 'Zero Deps'] }: Props = $props();
  let query = $state('');
  let selected = $state<string[]>(['WCAG AA']);
  let step = $state(0);
  let activeCount = $derived(selected.length + (query.trim() ? 1 : 0));
  function toggleFacet(f: string) {
    selected = selected.includes(f) ? selected.filter((x) => x !== f) : [...selected, f];
  }
</script>
<div data-slot="faceted-filter-and-wizard" class="min-w-0 space-y-4">
  <div class="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
    <div class="flex flex-wrap items-end gap-2">
      <div class="min-w-0 flex-1 space-y-1">
        <label for="facet-search" class="block text-xs font-medium text-[var(--text-muted)]">Filter items</label>
        <input id="facet-search" bind:value={query} type="search" autocomplete="off" onkeydown={(e) => { if (e.isComposing || e.keyCode === 229) return; }} class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] md:text-sm" />
      </div>
      {#if activeCount > 0}
        <button type="button" onclick={() => { query = ''; selected = []; }} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium tabular-nums">Clear ({activeCount})</button>
      {/if}
    </div>
    <div class="flex flex-wrap gap-2" role="group" aria-label="Facet filters">
      {#each facets as f}
        <button type="button" aria-pressed={selected.includes(f)} onclick={() => toggleFacet(f)} class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]">{f}</button>
      {/each}
    </div>
  </div>
  <section class="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] p-4">
      <ol class="flex flex-wrap gap-2" aria-label="Steps">
        <li><button type="button" aria-current={step === 0 ? 'step' : undefined} onclick={() => (step = 0)} class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium">1. Scope</button></li>
        <li><button type="button" aria-current={step === 1 ? 'step' : undefined} onclick={() => (step = 1)} class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium">2. Review</button></li>
      </ol>
      <span role="status" class="font-mono text-xs tabular-nums text-[var(--text-muted)]">Draft saved</span>
    </div>
    <div class="sticky bottom-0 flex justify-between border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
      <button type="button" disabled={step === 0} onclick={() => (step = 0)} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-medium">Back</button>
      <button type="button" onclick={() => (step = 1)} class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)]">Continue</button>
    </div>
  </section>
</div>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.row { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; } .footer { display: flex; justify-content: space-between; margin-top: 0.75rem; padding-bottom: env(safe-area-inset-bottom, 0px); }`,
      `<section class="surface" data-slot="faceted-filter-and-wizard">
        <div style="margin-bottom:0.75rem;">
          <label for="wc-facet-search" style="display:block;font-size:0.75rem;margin-bottom:0.25rem;">Filter items</label>
          <input id="wc-facet-search" class="field" type="search" autocomplete="off" style="width:100%;" />
        </div>
        <div class="row" role="group" aria-label="Facet filters">
          <button type="button" class="btn-ghost" aria-pressed="true">WCAG AA</button>
          <button type="button" class="btn-ghost" aria-pressed="false">Edge Runtime</button>
        </div>
        <div class="footer">
          <button type="button" class="btn-ghost">Back</button>
          <button type="button" class="btn">Continue</button>
        </div>
      </section>`
    ),
  },

  'ai-prompt-composer': {
    addendum: 'Multimodal AI prompt composer with auto-growing <textarea> (text-base md:text-sm, IME-safe Enter submit vs Shift+Enter newline), >= 44px attachment chip remove buttons, model & reasoning-tier selector, / quick-prompt pills, tabular-nums context token budget meter (role="progressbar"), and Send vs Stop-streaming button.',
    react: (n) => `import * as React from 'react';

export interface ComposerAttachment { id: string; name: string; sizeLabel: string; }
export interface ${n}Props {
  models?: string[];
  maxContextTokens?: number;
  isStreaming?: boolean;
  onSend?: (payload: { prompt: string; model: string; tier: string }) => void;
  onStop?: () => void;
}

export function ${n}({
  models = ['Claude Sonnet 4.5', 'Gemini 2.5 Pro'],
  maxContextTokens = 32000,
  isStreaming = false,
  onSend,
  onStop,
}: ${n}Props) {
  const id = React.useId();
  const [prompt, setPrompt] = React.useState('');
  const [model, setModel] = React.useState(models[0] ?? 'Claude Sonnet 4.5');
  const [tier, setTier] = React.useState('Medium');
  const [attachments, setAttachments] = React.useState<ComposerAttachment[]>([
    { id: '1', name: 'tokens.css', sizeLabel: '4.2 KB' },
  ]);
  const usedTokens = Math.min(maxContextTokens, attachments.length * 1450 + Math.ceil(prompt.trim().length / 4));

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && prompt.trim()) {
        onSend?.({ prompt: prompt.trim(), model, tier });
        setPrompt('');
      }
    }
  }

  return (
    <section data-slot="ai-prompt-composer" aria-label="AI prompt composer" className="min-w-0 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={\`\${id}-model\`} className="sr-only">Model</label>
          <select id={\`\${id}-model\`} value={model} onChange={(e) => setModel(e.target.value)} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 text-base md:text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
            {models.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <div role="radiogroup" aria-label="Reasoning tier" className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-0.5">
            {['Low', 'Medium', 'High'].map((t) => (
              <button key={t} type="button" role="radio" aria-checked={tier === t} onClick={() => setTier(t)} className={\`min-h-11 touch-manipulation rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none \${tier === t ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]' : 'text-[var(--text-muted)]'}\`}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div role="progressbar" aria-label="Context token budget" aria-valuemin={0} aria-valuemax={maxContextTokens} aria-valuenow={usedTokens} className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {usedTokens.toLocaleString()} / {maxContextTokens.toLocaleString()} tok
        </div>
      </div>
      {attachments.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2" aria-label="Attached context files">
          {attachments.map((att) => (
            <li key={att.id} className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-2.5 pr-1 text-xs">
              <span className="font-mono text-[11px]">{att.name}</span>
              <button type="button" aria-label={\`Remove \${att.name}\`} onClick={() => setAttachments((p) => p.filter((x) => x.id !== att.id))} className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
        <label htmlFor={\`\${id}-prompt\`} className="sr-only">Prompt input</label>
        <textarea id={\`\${id}-prompt\`} aria-label="Prompt input" rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={handleKeyDown} className="min-h-11 w-full resize-none bg-transparent text-base md:text-sm text-[var(--text-primary)] focus-visible:outline-none" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
          <div className="flex flex-wrap gap-1.5">
            {['/audit', '/tokens', '/refactor'].map((cmd) => (
              <button key={cmd} type="button" onClick={() => setPrompt(\`\${cmd} \`)} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 font-mono text-xs text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
                {cmd}
              </button>
            ))}
          </div>
          {isStreaming ? (
            <button type="button" onClick={onStop} className="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Stop</button>
          ) : (
            <button type="button" onClick={() => { if (prompt.trim()) { onSend?.({ prompt: prompt.trim(), model, tier }); setPrompt(''); } }} className="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Send</button>
          )}
        </div>
      </div>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { computed, ref } from 'vue';
const props = withDefaults(defineProps<{ maxContextTokens?: number; isStreaming?: boolean }>(), { maxContextTokens: 32000, isStreaming: false });
const emit = defineEmits<{ send: [payload: { prompt: string; model: string; tier: string }]; stop: [] }>();
const prompt = ref('');
const model = ref('Claude Sonnet 4.5');
const tier = ref('Medium');
const attachments = ref([{ id: '1', name: 'tokens.css' }]);
const usedTokens = computed(() => Math.min(props.maxContextTokens, attachments.value.length * 1450 + Math.ceil(prompt.value.trim().length / 4)));
function submit() {
  if (!props.isStreaming && prompt.value.trim()) {
    emit('send', { prompt: prompt.value.trim(), model: model.value, tier: tier.value });
    prompt.value = '';
  }
}
function onKeyDown(e: KeyboardEvent) {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    submit();
  }
}
</script>
<template>
  <section data-slot="ai-prompt-composer" aria-label="AI prompt composer" class="min-w-0 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3">
      <div class="flex flex-wrap items-center gap-2">
        <label for="vue-composer-model" class="sr-only">Model</label>
        <select id="vue-composer-model" v-model="model" class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 text-base md:text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
          <option value="Claude Sonnet 4.5">Claude Sonnet 4.5</option>
          <option value="Gemini 2.5 Pro">Gemini 2.5 Pro</option>
        </select>
        <div role="radiogroup" aria-label="Reasoning tier" class="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-0.5">
          <button v-for="t in ['Low', 'Medium', 'High']" :key="t" type="button" role="radio" :aria-checked="tier === t" @click="tier = t" class="min-h-11 touch-manipulation rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none" :class="tier === t ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]' : 'text-[var(--text-muted)]'">{{ t }}</button>
        </div>
      </div>
      <div role="progressbar" aria-label="Context token budget" :aria-valuenow="usedTokens" aria-valuemin="0" :aria-valuemax="props.maxContextTokens" class="font-mono text-xs tabular-nums text-[var(--text-muted)]">
        {{ usedTokens }} / {{ props.maxContextTokens }} tok
      </div>
    </div>
    <ul v-if="attachments.length" class="mb-3 flex flex-wrap gap-2" aria-label="Attached context files">
      <li v-for="att in attachments" :key="att.id" class="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-2.5 pr-1 text-xs">
        <span class="font-mono text-[11px]">{{ att.name }}</span>
        <button type="button" :aria-label="'Remove ' + att.name" @click="attachments = attachments.filter((x) => x.id !== att.id)" class="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Remove</button>
      </li>
    </ul>
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
      <label for="vue-composer-prompt" class="sr-only">Prompt input</label>
      <textarea id="vue-composer-prompt" v-model="prompt" rows="2" aria-label="Prompt input" @keydown="onKeyDown" class="min-h-11 w-full resize-none bg-transparent text-base md:text-sm text-[var(--text-primary)] focus-visible:outline-none" />
      <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
        <div class="flex flex-wrap gap-1.5">
          <button v-for="cmd in ['/audit', '/tokens', '/refactor']" :key="cmd" type="button" @click="prompt = cmd + ' '" class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 font-mono text-xs text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{{ cmd }}</button>
        </div>
        <button v-if="props.isStreaming" type="button" @click="emit('stop')" class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Stop</button>
        <button v-else type="button" @click="submit" class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Send</button>
      </div>
    </div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  interface Props { maxContextTokens?: number; isStreaming?: boolean; onSend?: (p: { prompt: string; model: string; tier: string }) => void; onStop?: () => void; }
  let { maxContextTokens = 32000, isStreaming = false, onSend, onStop }: Props = $props();
  let prompt = $state('');
  let model = $state('Claude Sonnet 4.5');
  let tier = $state('Medium');
  let attachments = $state([{ id: '1', name: 'tokens.css' }]);
  const usedTokens = $derived(Math.min(maxContextTokens, attachments.length * 1450 + Math.ceil(prompt.trim().length / 4)));
  function submit() {
    if (!isStreaming && prompt.trim()) {
      onSend?.({ prompt: prompt.trim(), model, tier });
      prompt = '';
    }
  }
  function handleKeyDown(e: KeyboardEvent) {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }
</script>
<section data-slot="ai-prompt-composer" aria-label="AI prompt composer" class="min-w-0 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
  <div class="flex flex-wrap items-center justify-between gap-2 pb-3">
    <div class="flex flex-wrap items-center gap-2">
      <label for="sv-composer-model" class="sr-only">Model</label>
      <select id="sv-composer-model" bind:value={model} class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 text-base md:text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
        <option value="Claude Sonnet 4.5">Claude Sonnet 4.5</option>
        <option value="Gemini 2.5 Pro">Gemini 2.5 Pro</option>
      </select>
      <div role="radiogroup" aria-label="Reasoning tier" class="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-0.5">
        {#each ['Low', 'Medium', 'High'] as t}
          <button type="button" role="radio" aria-checked={tier === t} onclick={() => (tier = t)} class="min-h-11 touch-manipulation rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none {tier === t ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]' : 'text-[var(--text-muted)]'}">{t}</button>
        {/each}
      </div>
    </div>
    <div role="progressbar" aria-label="Context token budget" aria-valuenow={usedTokens} aria-valuemin={0} aria-valuemax={maxContextTokens} class="font-mono text-xs tabular-nums text-[var(--text-muted)]">{usedTokens} / {maxContextTokens} tok</div>
  </div>
  {#if attachments.length > 0}
    <ul class="mb-3 flex flex-wrap gap-2" aria-label="Attached context files">
      {#each attachments as att (att.id)}
        <li class="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] pl-2.5 pr-1 text-xs">
          <span class="font-mono text-[11px]">{att.name}</span>
          <button type="button" aria-label="Remove {att.name}" onclick={() => (attachments = attachments.filter((x) => x.id !== att.id))} class="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Remove</button>
        </li>
      {/each}
    </ul>
  {/if}
  <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
    <label for="sv-composer-prompt" class="sr-only">Prompt input</label>
    <textarea id="sv-composer-prompt" bind:value={prompt} rows={2} aria-label="Prompt input" onkeydown={handleKeyDown} class="min-h-11 w-full resize-none bg-transparent text-base md:text-sm text-[var(--text-primary)] focus-visible:outline-none"></textarea>
    <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
      <div class="flex flex-wrap gap-1.5">
        {#each ['/audit', '/tokens', '/refactor'] as cmd}
          <button type="button" onclick={() => (prompt = cmd + ' ')} class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 font-mono text-xs text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{cmd}</button>
        {/each}
      </div>
      {#if isStreaming}
        <button type="button" onclick={onStop} class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Stop</button>
      {:else}
        <button type="button" onclick={submit} class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Send</button>
      {/if}
    </div>
  </div>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.75rem; } .budget { font-family: var(--font-mono, monospace); font-size: 0.75rem; font-variant-numeric: tabular-nums; } textarea.field { width: 100%; min-height: 56px; padding: 0.625rem; resize: vertical; } .actions { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-top: 0.75rem; }`,
      `<section class="surface" data-slot="ai-prompt-composer" aria-label="AI prompt composer">
        <div class="bar">
          <label for="wc-model" style="position:absolute;width:1px;height:1px;overflow:hidden;">Model</label>
          <select id="wc-model" class="field" aria-label="Model"><option>Claude Sonnet 4.5</option><option>Gemini 2.5 Pro</option></select>
          <div role="progressbar" aria-label="Context token budget" aria-valuemin="0" aria-valuemax="32000" aria-valuenow="1450" class="budget">1,450 / 32,000 tok</div>
        </div>
        <label for="wc-prompt" style="position:absolute;width:1px;height:1px;overflow:hidden;">Prompt input</label>
        <textarea id="wc-prompt" class="field" aria-label="Prompt input" rows="2"></textarea>
        <div class="actions">
          <button type="button" class="btn-ghost" id="pill-audit">/audit</button>
          <button type="button" class="btn" id="send-btn">Send</button>
        </div>
      </section>`,
      `const ta = this.#root.querySelector('#wc-prompt');
       const send = this.#root.querySelector('#send-btn');
       this.#root.querySelector('#pill-audit')?.addEventListener('click', () => { if (ta) ta.value = '/audit '; ta?.focus(); });
       ta?.addEventListener('keydown', (e) => {
         if (e.isComposing || e.keyCode === 229) return;
         if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send?.click(); }
       });
       send?.addEventListener('click', () => {
         if (ta && ta.value.trim()) {
           this.dispatchEvent(new CustomEvent('prompt-send', { detail: { prompt: ta.value.trim() }, bubbles: true }));
           ta.value = '';
         }
       });`
    ),
  },

  'billing-and-quota-plans': {
    addendum: 'SaaS billing & usage quota workspace with monthly/annual segmented toggle (min-h-11 touch-manipulation), tabular-nums role="meter" quota bars, 3 plan tier cards, native <dialog closedby="any" className="overscroll-contain"> confirmation modal, and <div className="overflow-x-auto"><table> invoice history.',
    react: (n) => `import * as React from 'react';

export interface BillingPlan { id: string; name: string; monthlyPrice: number; annualPrice: number; recommended?: boolean; }
export interface ${n}Props { currentPlanId?: string; onConfirmPlanChange?: (planId: string, cycle: 'monthly' | 'annual') => void; }

export function ${n}({ currentPlanId = 'studio-pro', onConfirmPlanChange }: ${n}Props) {
  const [cycle, setCycle] = React.useState<'monthly' | 'annual'>('annual');
  const [activeId, setActiveId] = React.useState(currentPlanId);
  const [pending, setPending] = React.useState<BillingPlan | null>(null);
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const plans: BillingPlan[] = [
    { id: 'starter', name: 'Starter', monthlyPrice: 19, annualPrice: 15 },
    { id: 'studio-pro', name: 'Studio Pro', monthlyPrice: 49, annualPrice: 39, recommended: true },
    { id: 'enterprise', name: 'Enterprise', monthlyPrice: 149, annualPrice: 119 },
  ];

  return (
    <section data-slot="billing-and-quota-plans" className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">Billing & usage quotas</h2>
        <div role="radiogroup" aria-label="Billing cycle" className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1">
          {(['monthly', 'annual'] as const).map((c) => (
            <button key={c} type="button" role="radio" aria-checked={cycle === c} onClick={() => setCycle(c)} className={\`min-h-11 touch-manipulation rounded-md px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none \${cycle === c ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]' : 'text-[var(--text-muted)]'}\`}>
              {c === 'monthly' ? 'Monthly' : 'Annual'}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <div className="flex justify-between text-xs"><span>Inference tokens</span><span className="font-mono tabular-nums">68%</span></div>
        <div role="meter" aria-label="Inference tokens" aria-valuemin={0} aria-valuemax={1000000} aria-valuenow={680000} className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
          <div className="h-full w-[68%] bg-[var(--brand-primary)]" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <article key={p.id} className="min-w-0 flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{p.name}</h3>
              <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">\${cycle === 'annual' ? p.annualPrice : p.monthlyPrice}<span className="text-xs font-normal text-[var(--text-muted)]">/mo</span></p>
            </div>
            <button type="button" onClick={() => { setPending(p); dialogRef.current?.showModal(); }} className="mt-4 min-h-11 w-full touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
              {activeId === p.id ? 'Current plan' : \`Switch to \${p.name}\`}
            </button>
          </article>
        ))}
      </div>
      <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
        <table className="w-full min-w-[480px] text-left text-xs">
          <thead><tr className="border-b border-[var(--border-hairline)]"><th className="py-2 pr-4">Invoice</th><th className="py-2 pr-4">Date</th><th className="py-2">Amount</th></tr></thead>
          <tbody><tr><td className="py-2 pr-4 font-mono tabular-nums">INV-2026-011</td><td className="py-2 pr-4 font-mono tabular-nums">2026-12-01</td><td className="py-2 font-mono tabular-nums">$39.00</td></tr></tbody>
        </table>
      </div>
      <dialog ref={dialogRef} closedby="any" aria-label="Confirm plan change" className="overscroll-contain m-auto w-[min(92vw,420px)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5 text-[var(--text-primary)]">
        <h3 className="text-base font-semibold">Confirm plan change</h3>
        <p className="mt-2 text-xs text-[var(--text-muted)]">{pending ? \`Switch to \${pending.name} (\${cycle}).\` : 'Confirm switch.'}</p>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={() => dialogRef.current?.close()} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Cancel</button>
          <button type="button" onClick={() => { if (pending) { setActiveId(pending.id); onConfirmPlanChange?.(pending.id, cycle); } dialogRef.current?.close(); }} className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Confirm</button>
        </div>
      </dialog>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const cycle = ref<'monthly' | 'annual'>('annual');
const activeId = ref('studio-pro');
const pendingName = ref('Studio Pro');
const dialogRef = ref<HTMLDialogElement | null>(null);
const plans = [
  { id: 'starter', name: 'Starter', monthly: 19, annual: 15 },
  { id: 'studio-pro', name: 'Studio Pro', monthly: 49, annual: 39 },
  { id: 'enterprise', name: 'Enterprise', monthly: 149, annual: 119 },
];
function openConfirm(name: string) {
  pendingName.value = name;
  dialogRef.value?.showModal();
}
</script>
<template>
  <section data-slot="billing-and-quota-plans" class="min-w-0 space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-lg font-semibold text-[var(--text-primary)]">Billing & usage quotas</h2>
      <div role="radiogroup" aria-label="Billing cycle" class="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1">
        <button type="button" role="radio" :aria-checked="cycle === 'monthly'" @click="cycle = 'monthly'" class="min-h-11 touch-manipulation rounded-md px-3.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Monthly</button>
        <button type="button" role="radio" :aria-checked="cycle === 'annual'" @click="cycle = 'annual'" class="min-h-11 touch-manipulation rounded-md px-3.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Annual</button>
      </div>
    </div>
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <div role="meter" aria-label="Inference tokens" aria-valuemin="0" aria-valuemax="1000000" aria-valuenow="680000" class="font-mono text-xs tabular-nums">680,000 / 1,000,000 tok</div>
    </div>
    <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
      <article v-for="p in plans" :key="p.id" class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5">
        <h3 class="text-sm font-semibold">{{ p.name }}</h3>
        <p class="mt-2 font-mono text-2xl font-bold tabular-nums">\${{ cycle === 'annual' ? p.annual : p.monthly }}</p>
        <button type="button" @click="openConfirm(p.name)" class="mt-4 min-h-11 w-full touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{{ activeId === p.id ? 'Current plan' : 'Switch to ' + p.name }}</button>
      </article>
    </div>
    <div class="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <table class="w-full min-w-[480px] text-left text-xs">
        <thead><tr><th class="py-2 pr-4">Invoice</th><th class="py-2">Amount</th></tr></thead>
        <tbody><tr><td class="py-2 pr-4 font-mono tabular-nums">INV-2026-011</td><td class="py-2 font-mono tabular-nums">$39.00</td></tr></tbody>
      </table>
    </div>
    <dialog ref="dialogRef" closedby="any" aria-label="Confirm plan change" class="overscroll-contain m-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5">
      <p class="text-sm font-semibold">Switch to {{ pendingName }}</p>
      <button type="button" @click="dialogRef?.close()" class="mt-4 min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Close</button>
    </dialog>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  let cycle = $state<'monthly' | 'annual'>('annual');
  let activeId = $state('studio-pro');
  let pendingName = $state('Studio Pro');
  let dialogEl: HTMLDialogElement | undefined = $state();
  const plans = [
    { id: 'starter', name: 'Starter', monthly: 19, annual: 15 },
    { id: 'studio-pro', name: 'Studio Pro', monthly: 49, annual: 39 },
    { id: 'enterprise', name: 'Enterprise', monthly: 149, annual: 119 },
  ];
</script>
<section data-slot="billing-and-quota-plans" class="min-w-0 space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 class="text-lg font-semibold text-[var(--text-primary)]">Billing & usage quotas</h2>
    <div role="radiogroup" aria-label="Billing cycle" class="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-1">
      <button type="button" role="radio" aria-checked={cycle === 'monthly'} onclick={() => (cycle = 'monthly')} class="min-h-11 touch-manipulation rounded-md px-3.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Monthly</button>
      <button type="button" role="radio" aria-checked={cycle === 'annual'} onclick={() => (cycle = 'annual')} class="min-h-11 touch-manipulation rounded-md px-3.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Annual</button>
    </div>
  </div>
  <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
    <div role="meter" aria-label="Inference tokens" aria-valuemin={0} aria-valuemax={1000000} aria-valuenow={680000} class="font-mono text-xs tabular-nums">680,000 / 1,000,000 tok</div>
  </div>
  <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
    {#each plans as p (p.id)}
      <article class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5">
        <h3 class="text-sm font-semibold">{p.name}</h3>
        <p class="mt-2 font-mono text-2xl font-bold tabular-nums">\${cycle === 'annual' ? p.annual : p.monthly}</p>
        <button type="button" onclick={() => { pendingName = p.name; dialogEl?.showModal(); }} class="mt-4 min-h-11 w-full touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{activeId === p.id ? 'Current plan' : 'Switch to ' + p.name}</button>
      </article>
    {/each}
  </div>
  <div class="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
    <table class="w-full min-w-[480px] text-left text-xs">
      <thead><tr><th class="py-2 pr-4">Invoice</th><th class="py-2">Amount</th></tr></thead>
      <tbody><tr><td class="py-2 pr-4 font-mono tabular-nums">INV-2026-011</td><td class="py-2 font-mono tabular-nums">$39.00</td></tr></tbody>
    </table>
  </div>
  <dialog bind:this={dialogEl} closedby="any" aria-label="Confirm plan change" class="overscroll-contain m-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-5">
    <p class="text-sm font-semibold">Switch to {pendingName}</p>
    <button type="button" onclick={() => dialogEl?.close()} class="mt-4 min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Close</button>
  </dialog>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin-top: 0.75rem; } .table-wrap { overflow-x: auto; margin-top: 0.75rem; } table { width: 100%; border-collapse: collapse; font-size: 0.75rem; } td, th { padding: 0.5rem; text-align: left; border-bottom: 1px solid var(--border-hairline, #e4e4e7); } dialog { border: 1px solid var(--border-hairline, #e4e4e7); border-radius: 1rem; padding: 1.25rem; overscroll-behavior: contain; }`,
      `<section class="surface" data-slot="billing-and-quota-plans">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
          <strong>Billing & usage quotas</strong>
          <div role="radiogroup" aria-label="Billing cycle"><button type="button" class="btn-ghost" role="radio" aria-checked="false">Monthly</button> <button type="button" class="btn" role="radio" aria-checked="true">Annual</button></div>
        </div>
        <div role="meter" aria-label="Inference tokens" aria-valuemin="0" aria-valuemax="1000000" aria-valuenow="680000" style="margin-top:0.75rem;font-variant-numeric:tabular-nums;">680,000 / 1,000,000 tok</div>
        <div class="grid">
          <div class="surface"><strong>Starter</strong><div>$15/mo</div><button type="button" class="btn" id="open-plan-dlg">Switch</button></div>
          <div class="surface"><strong>Studio Pro</strong><div>$39/mo</div><button type="button" class="btn-ghost">Current</button></div>
        </div>
        <div class="table-wrap"><table><thead><tr><th>Invoice</th><th>Amount</th></tr></thead><tbody><tr><td>INV-2026-011</td><td>$39.00</td></tr></tbody></table></div>
        <dialog id="plan-dlg" closedby="any" class="overscroll-contain"><p>Confirm plan switch</p><button type="button" class="btn" id="close-plan-dlg">Close</button></dialog>
      </section>`,
      `const dlg = this.#root.querySelector('#plan-dlg');
       this.#root.querySelector('#open-plan-dlg')?.addEventListener('click', () => dlg?.showModal());
       this.#root.querySelector('#close-plan-dlg')?.addEventListener('click', () => dlg?.close());`
    ),
  },
  'split-pane-triage-inspector': {
    addendum:
      'Keep queue selection roving-keyboard accessible (ArrowUp/ArrowDown + IME-safe Enter), tabular-nums IDs/timestamps, min-h-11 touch targets, <= 6 inspector fields, and a native <dialog closedby="any" class="overscroll-contain"> detail sheet on mobile.',
    react: (name) => `'use client';
import { useRef, useState, type KeyboardEvent } from 'react';

const ITEMS = [
  { id: 'TRG-4018', title: 'Checkout VAT exemption mismatch', priority: 'urgent', status: 'Open', requester: 'Linh Nguyen', timestamp: '2026-12-17 09:42' },
  { id: 'TRG-4017', title: 'Role permission boundary review', priority: 'needs-review', status: 'Open', requester: 'Kenji Sato', timestamp: '2026-12-17 09:15' },
];

export function ${name}() {
  const [filter, setFilter] = useState<'all' | 'urgent' | 'needs-review'>('all');
  const [viewState, setViewState] = useState<'ready' | 'loading' | 'empty' | 'error'>('ready');
  const [selectedId, setSelectedId] = useState(ITEMS[0].id);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const visible = ITEMS.filter((item) => filter === 'all' || item.priority === filter);
  const active = visible.find((item) => item.id === selectedId) ?? visible[0] ?? null;

  const onRowKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      if (visible[idx]) setSelectedId(visible[idx].id);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (idx + (e.key === 'ArrowDown' ? 1 : -1) + visible.length) % visible.length;
      if (visible[next]) setSelectedId(visible[next].id);
    }
  };

  return (
    <section data-slot="split-pane-triage-inspector" className="min-w-0 overflow-x-clip rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
        <div role="tablist" aria-label="Queue filter" className="inline-flex gap-1">
          {(['all', 'urgent', 'needs-review'] as const).map((f) => (
            <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className="min-h-11 touch-manipulation rounded-lg px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{f}</button>
          ))}
        </div>
        <div role="group" aria-label="Inspector state" className="inline-flex gap-1">
          {(['ready', 'loading', 'empty', 'error'] as const).map((st) => (
            <button key={st} type="button" aria-pressed={viewState === st} onClick={() => setViewState(st)} className="min-h-11 touch-manipulation rounded-lg px-2.5 font-mono text-[11px] uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{st}</button>
          ))}
        </div>
      </div>
      {viewState === 'ready' && active ? (
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div role="listbox" aria-label="Triage queue" className="space-y-2 lg:col-span-7">
            {visible.map((item, idx) => (
              <button key={item.id} type="button" role="option" aria-selected={active.id === item.id} onClick={() => { setSelectedId(item.id); if (window.matchMedia('(max-width: 1023px)').matches) dialogRef.current?.showModal(); }} onKeyDown={(e) => onRowKeyDown(e, idx)} className="flex min-h-11 w-full touch-manipulation flex-col gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
                <div className="flex w-full justify-between font-mono text-xs tabular-nums"><span>{item.id}</span><span>{item.timestamp}</span></div>
                <div className="text-sm font-medium">{item.title}</div>
              </button>
            ))}
          </div>
          <aside className="hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 lg:sticky lg:top-6 lg:col-span-5 lg:block">
            <div className="font-mono text-xs tabular-nums">{active.id}</div>
            <h3 className="mt-1 text-sm font-semibold">{active.title}</h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{active.requester}</p>
            <div className="mt-4 flex gap-2"><button type="button" className="min-h-11 flex-1 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Approve</button><button type="button" className="min-h-11 flex-1 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Assign</button></div>
          </aside>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-[var(--border-hairline)] p-6 text-xs text-[var(--text-muted)]">State: {viewState}</div>
      )}
      <dialog ref={dialogRef} closedby="any" aria-label="Triage detail sheet" className="overscroll-contain m-auto w-[min(100%-1.5rem,28rem)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
        <p className="font-mono text-xs tabular-nums">{active?.id}</p>
        <p className="mt-1 text-sm font-semibold">{active?.title}</p>
        <button type="button" onClick={() => dialogRef.current?.close()} className="mt-4 min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Close</button>
      </dialog>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { computed, ref } from 'vue';
const items = [
  { id: 'TRG-4018', title: 'Checkout VAT exemption mismatch', priority: 'urgent', requester: 'Linh Nguyen', timestamp: '2026-12-17 09:42' },
  { id: 'TRG-4017', title: 'Role permission boundary review', priority: 'needs-review', requester: 'Kenji Sato', timestamp: '2026-12-17 09:15' },
];
const filter = ref<'all' | 'urgent' | 'needs-review'>('all');
const viewState = ref<'ready' | 'loading' | 'empty' | 'error'>('ready');
const selectedId = ref(items[0].id);
const dialogRef = ref<HTMLDialogElement | null>(null);
const visible = computed(() => items.filter((i) => filter.value === 'all' || i.priority === filter.value));
const active = computed(() => visible.value.find((i) => i.id === selectedId.value) ?? visible.value[0]);
const onRowKeyDown = (e: KeyboardEvent, idx: number) => {
  if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); if (visible.value[idx]) selectedId.value = visible.value[idx].id; return; }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = (idx + (e.key === 'ArrowDown' ? 1 : -1) + visible.value.length) % visible.value.length; if (visible.value[n]) selectedId.value = visible.value[n].id; }
};
</script>
<template>
  <section data-slot="split-pane-triage-inspector" class="min-w-0 overflow-x-clip rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
      <div role="tablist" aria-label="Queue filter" class="inline-flex gap-1">
        <button v-for="f in ['all', 'urgent', 'needs-review']" :key="f" type="button" role="tab" :aria-selected="filter === f" @click="filter = f as any" class="min-h-11 touch-manipulation rounded-lg px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{{ f }}</button>
      </div>
      <div role="group" aria-label="Inspector state" class="inline-flex gap-1">
        <button v-for="st in ['ready', 'loading', 'empty', 'error']" :key="st" type="button" :aria-pressed="viewState === st" @click="viewState = st as any" class="min-h-11 touch-manipulation rounded-lg px-2.5 font-mono text-[11px] uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{{ st }}</button>
      </div>
    </div>
    <div v-if="viewState === 'ready' && active" class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div role="listbox" aria-label="Triage queue" class="space-y-2 lg:col-span-7">
        <button v-for="(item, idx) in visible" :key="item.id" type="button" role="option" :aria-selected="active.id === item.id" @click="selectedId = item.id" @keydown="onRowKeyDown($event, idx)" class="flex min-h-11 w-full touch-manipulation flex-col gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
          <div class="flex w-full justify-between font-mono text-xs tabular-nums"><span>{{ item.id }}</span><span>{{ item.timestamp }}</span></div>
          <div class="text-sm font-medium">{{ item.title }}</div>
        </button>
      </div>
      <aside class="hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 lg:sticky lg:top-6 lg:col-span-5 lg:block">
        <div class="font-mono text-xs tabular-nums">{{ active.id }}</div>
        <h3 class="mt-1 text-sm font-semibold">{{ active.title }}</h3>
        <div class="mt-4 flex gap-2"><button type="button" class="min-h-11 flex-1 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Approve</button><button type="button" class="min-h-11 flex-1 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Assign</button></div>
      </aside>
    </div>
    <dialog ref="dialogRef" closedby="any" aria-label="Triage detail sheet" class="overscroll-contain m-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
      <p class="font-mono text-xs tabular-nums">{{ active?.id }}</p>
      <button type="button" @click="dialogRef?.close()" class="mt-4 min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Close</button>
    </dialog>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  const items = [
    { id: 'TRG-4018', title: 'Checkout VAT exemption mismatch', priority: 'urgent', requester: 'Linh Nguyen', timestamp: '2026-12-17 09:42' },
    { id: 'TRG-4017', title: 'Role permission boundary review', priority: 'needs-review', requester: 'Kenji Sato', timestamp: '2026-12-17 09:15' },
  ];
  let filter = $state<'all' | 'urgent' | 'needs-review'>('all');
  let viewState = $state<'ready' | 'loading' | 'empty' | 'error'>('ready');
  let selectedId = $state(items[0].id);
  let dialogEl: HTMLDialogElement | undefined = $state();
  let visible = $derived(items.filter((i) => filter === 'all' || i.priority === filter));
  let active = $derived(visible.find((i) => i.id === selectedId) ?? visible[0]);
  function onRowKeyDown(e: KeyboardEvent, idx: number) {
    if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); if (visible[idx]) selectedId = visible[idx].id; return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = (idx + (e.key === 'ArrowDown' ? 1 : -1) + visible.length) % visible.length; if (visible[n]) selectedId = visible[n].id; }
  }
</script>
<section data-slot="split-pane-triage-inspector" class="min-w-0 overflow-x-clip rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
    <div role="tablist" aria-label="Queue filter" class="inline-flex gap-1">
      {#each ['all', 'urgent', 'needs-review'] as f}
        <button type="button" role="tab" aria-selected={filter === f} onclick={() => (filter = f as any)} class="min-h-11 touch-manipulation rounded-lg px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{f}</button>
      {/each}
    </div>
    <div role="group" aria-label="Inspector state" class="inline-flex gap-1">
      {#each ['ready', 'loading', 'empty', 'error'] as st}
        <button type="button" aria-pressed={viewState === st} onclick={() => (viewState = st as any)} class="min-h-11 touch-manipulation rounded-lg px-2.5 font-mono text-[11px] uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">{st}</button>
      {/each}
    </div>
  </div>
  {#if viewState === 'ready' && active}
    <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div role="listbox" aria-label="Triage queue" class="space-y-2 lg:col-span-7">
        {#each visible as item, idx (item.id)}
          <button type="button" role="option" aria-selected={active.id === item.id} onclick={() => (selectedId = item.id)} onkeydown={(e) => onRowKeyDown(e, idx)} class="flex min-h-11 w-full touch-manipulation flex-col gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
            <div class="flex w-full justify-between font-mono text-xs tabular-nums"><span>{item.id}</span><span>{item.timestamp}</span></div>
            <div class="text-sm font-medium">{item.title}</div>
          </button>
        {/each}
      </div>
      <aside class="hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 lg:sticky lg:top-6 lg:col-span-5 lg:block">
        <div class="font-mono text-xs tabular-nums">{active.id}</div>
        <h3 class="mt-1 text-sm font-semibold">{active.title}</h3>
        <div class="mt-4 flex gap-2"><button type="button" class="min-h-11 flex-1 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Approve</button><button type="button" class="min-h-11 flex-1 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Assign</button></div>
      </aside>
    </div>
  {/if}
  <dialog bind:this={dialogEl} closedby="any" aria-label="Triage detail sheet" class="overscroll-contain m-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
    <p class="font-mono text-xs tabular-nums">{active?.id}</p>
    <button type="button" onclick={() => dialogEl?.close()} class="mt-4 min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Close</button>
  </dialog>
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.split { display: grid; grid-template-columns: 1fr; gap: 0.75rem; margin-top: 0.75rem; } @media (min-width: 960px) { .split { grid-template-columns: 7fr 5fr; } } dialog { border: 1px solid var(--border-hairline, #e4e4e7); border-radius: 1rem; padding: 1.25rem; overscroll-behavior: contain; }`,
      `<section class="surface" data-slot="split-pane-triage-inspector">
        <div role="tablist" aria-label="Queue filter"><button type="button" class="btn" role="tab" aria-selected="true">All</button> <button type="button" class="btn-ghost" role="tab" aria-selected="false">Urgent</button></div>
        <div class="split">
          <div role="listbox" aria-label="Triage queue"><button type="button" class="btn-ghost" role="option" aria-selected="true" id="open-triage-dlg" style="width:100%;text-align:left;"><span style="font-variant-numeric:tabular-nums;">TRG-4018</span> Checkout VAT exemption mismatch</button></div>
          <aside class="surface"><strong>TRG-4018</strong><p>Reverse-charge tax ID validation mismatch.</p><button type="button" class="btn">Approve</button></aside>
        </div>
        <dialog id="triage-dlg" closedby="any" class="overscroll-contain"><p>TRG-4018 Inspector</p><button type="button" class="btn" id="close-triage-dlg">Close</button></dialog>
      </section>`,
      `const dlg = this.#root.querySelector('#triage-dlg');
       this.#root.querySelector('#open-triage-dlg')?.addEventListener('click', () => { if (window.matchMedia('(max-width: 1023px)').matches) dlg?.showModal(); });
       this.#root.querySelector('#close-triage-dlg')?.addEventListener('click', () => dlg?.close());`
    ),
  },
  'async-lifecycle-data-view': {
    react: (n) => `import { useMemo, useState } from 'react';

type LifecycleState = 'populated' | 'loading' | 'empty' | 'error';

export function ${n}() {
  const [lifecycle, setLifecycle] = useState<LifecycleState>('populated');
  const [query, setQuery] = useState('');
  const [showStale, setShowStale] = useState(false);
  const rows = [
    { id: 'dep-901', service: 'edge-router-v4', region: 'iad-01', p95: 24 },
    { id: 'dep-902', service: 'token-compiler-api', region: 'fra-02', p95: 31 },
  ];
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((r) => r.service.includes(q) || r.region.includes(q)) : rows;
  }, [query]);

  return (
    <section data-slot="async-lifecycle-data-view" className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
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
        <input
          type="search"
          aria-label="Filter deployments"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (!e.nativeEvent.isComposing && e.keyCode !== 229 && e.key === 'Escape') setQuery('');
          }}
          placeholder="Filter service..."
          className="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        />
      </div>
      {lifecycle === 'loading' ? (
        <div aria-busy="true" className="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
          <div className="h-10 animate-pulse rounded bg-[var(--surface-elevated)] motion-reduce:animate-none" />
          <div className="h-10 animate-pulse rounded bg-[var(--surface-elevated)] motion-reduce:animate-none" />
        </div>
      ) : null}
      {lifecycle === 'error' ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
          <div className="text-xs">Telemetry stream timed out (req_84f1c20a)</div>
          <div className="flex gap-2">
            <button type="button" aria-pressed={showStale} onClick={() => setShowStale((s) => !s)} className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Stale snapshot</button>
            <button type="button" onClick={() => setLifecycle('populated')} className="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Retry</button>
          </div>
        </div>
      ) : null}
      {lifecycle === 'empty' || (lifecycle === 'populated' && visible.length === 0) ? (
        <div className="rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 text-center text-xs">
          <p>No matching deployments</p>
          <button type="button" onClick={() => { setQuery(''); setLifecycle('populated'); }} className="mt-3 min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Reset filters</button>
        </div>
      ) : null}
      {lifecycle === 'populated' && visible.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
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
      ) : null}
    </section>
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
const visible = computed(() => {
  const q = query.value.trim().toLowerCase();
  return q ? rows.filter((r) => r.service.includes(q) || r.region.includes(q)) : rows;
});
function onSearchKeyDown(e: KeyboardEvent) {
  if (!e.isComposing && e.keyCode !== 229 && e.key === 'Escape') query.value = '';
}
</script>
<template>
  <section data-slot="async-lifecycle-data-view" class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div role="tablist" aria-label="Lifecycle state" class="flex flex-wrap gap-1.5">
        <button v-for="st in ['populated', 'loading', 'empty', 'error']" :key="st" type="button" role="tab" :aria-selected="lifecycle === st" @click="lifecycle = st as any" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none">{{ st }}</button>
      </div>
      <input v-model="query" type="search" aria-label="Filter deployments" @keydown="onSearchKeyDown" placeholder="Filter service..." class="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" />
    </div>
    <div v-if="lifecycle === 'loading'" aria-busy="true" class="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
      <div class="h-10 animate-pulse rounded bg-[var(--surface-elevated)] motion-reduce:animate-none" />
    </div>
    <div v-else-if="lifecycle === 'error'" role="alert" class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
      <span class="text-xs">Telemetry stream timed out (req_84f1c20a)</span>
      <button type="button" @click="lifecycle = 'populated'" class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Retry</button>
    </div>
    <div v-else-if="lifecycle === 'empty' || visible.length === 0" class="rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 text-center text-xs">
      <p>No matching deployments</p>
      <button type="button" @click="query = ''; lifecycle = 'populated'" class="mt-3 min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Reset filters</button>
    </div>
    <div v-else class="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
      <table class="w-full border-collapse text-left text-xs">
        <thead><tr class="border-b border-[var(--border-hairline)]"><th class="px-3 py-2">Service</th><th class="px-3 py-2">Region</th><th class="px-3 py-2 text-right">p95</th></tr></thead>
        <tbody>
          <tr v-for="r in visible" :key="r.id" class="border-b border-[var(--border-hairline)] last:border-b-0">
            <td class="px-3 py-2 font-mono">{{ r.service }}</td>
            <td class="px-3 py-2 font-mono">{{ r.region }}</td>
            <td class="px-3 py-2 text-right font-mono tabular-nums">{{ r.p95 }} ms</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  const rows = [
    { id: 'dep-901', service: 'edge-router-v4', region: 'iad-01', p95: 24 },
    { id: 'dep-902', service: 'token-compiler-api', region: 'fra-02', p95: 31 },
  ];
  let lifecycle = $state<'populated' | 'loading' | 'empty' | 'error'>('populated');
  let query = $state('');
  let visible = $derived(query.trim() ? rows.filter((r) => r.service.includes(query.trim().toLowerCase()) || r.region.includes(query.trim().toLowerCase())) : rows);
  function onSearchKeyDown(e: KeyboardEvent) {
    if (!e.isComposing && e.keyCode !== 229 && e.key === 'Escape') query = '';
  }
</script>
<section data-slot="async-lifecycle-data-view" class="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <div role="tablist" aria-label="Lifecycle state" class="flex flex-wrap gap-1.5">
      {#each ['populated', 'loading', 'empty', 'error'] as st}
        <button type="button" role="tab" aria-selected={lifecycle === st} onclick={() => (lifecycle = st as any)} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none">{st}</button>
      {/each}
    </div>
    <input type="search" aria-label="Filter deployments" bind:value={query} onkeydown={onSearchKeyDown} placeholder="Filter service..." class="min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]" />
  </div>
  {#if lifecycle === 'loading'}
    <div aria-busy="true" class="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
      <div class="h-10 animate-pulse rounded bg-[var(--surface-elevated)] motion-reduce:animate-none"></div>
    </div>
  {:else if lifecycle === 'error'}
    <div role="alert" class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
      <span class="text-xs">Telemetry stream timed out (req_84f1c20a)</span>
      <button type="button" onclick={() => (lifecycle = 'populated')} class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-semibold text-[var(--brand-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Retry</button>
    </div>
  {:else if lifecycle === 'empty' || visible.length === 0}
    <div class="rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 text-center text-xs">
      <p>No matching deployments</p>
      <button type="button" onclick={() => { query = ''; lifecycle = 'populated'; }} class="mt-3 min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Reset filters</button>
    </div>
  {:else}
    <div class="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
      <table class="w-full border-collapse text-left text-xs">
        <thead><tr class="border-b border-[var(--border-hairline)]"><th class="px-3 py-2">Service</th><th class="px-3 py-2">Region</th><th class="px-3 py-2 text-right">p95</th></tr></thead>
        <tbody>
          {#each visible as r (r.id)}
            <tr class="border-b border-[var(--border-hairline)] last:border-b-0">
              <td class="px-3 py-2 font-mono">{r.service}</td>
              <td class="px-3 py-2 font-mono">{r.region}</td>
              <td class="px-3 py-2 text-right font-mono tabular-nums">{r.p95} ms</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.table-wrap { overflow-x: auto; border: 1px solid var(--border-hairline, #e4e4e7); border-radius: 0.75rem; margin-top: 0.75rem; } table { width: 100%; border-collapse: collapse; font-size: 0.75rem; } th, td { padding: 0.5rem 0.75rem; text-align: left; border-bottom: 1px solid var(--border-hairline, #e4e4e7); }`,
      `<section class="surface" data-slot="async-lifecycle-data-view">
        <div role="tablist" aria-label="Lifecycle state"><button type="button" class="btn" role="tab" aria-selected="true" id="state-populated">Populated</button> <button type="button" class="btn-ghost" role="tab" aria-selected="false" id="state-error">Error</button></div>
        <div id="async-alert" role="alert" hidden style="margin-top:0.75rem;">Telemetry stream timed out (req_84f1c20a) <button type="button" class="btn" id="async-retry">Retry</button></div>
        <div class="table-wrap" id="async-table"><table><thead><tr><th>Service</th><th>Region</th><th>p95</th></tr></thead><tbody><tr><td>edge-router-v4</td><td>iad-01</td><td style="font-variant-numeric:tabular-nums;">24 ms</td></tr></tbody></table></div>
      </section>`,
      `const alertEl = this.#root.querySelector('#async-alert');
       const tableEl = this.#root.querySelector('#async-table');
       this.#root.querySelector('#state-error')?.addEventListener('click', () => { alertEl?.removeAttribute('hidden'); tableEl?.setAttribute('hidden', ''); });
       this.#root.querySelector('#state-populated')?.addEventListener('click', () => { alertEl?.setAttribute('hidden', ''); tableEl?.removeAttribute('hidden'); });
       this.#root.querySelector('#async-retry')?.addEventListener('click', () => { alertEl?.setAttribute('hidden', ''); tableEl?.removeAttribute('hidden'); });`
    ),
  },
  'progressive-booking-and-form-flow': {
    addendum:
      'Use a 3-step progressive booking flow (Select Slot/Tier -> Details & Validation -> Double-Submit-Guarded Confirmation) with >=44px touch targets, text-base md:text-sm inputs, IME-safe Enter, autoComplete, aria-invalid, and aria-describedby.',
    react: (n) => `import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';

export interface ${n}Props { onConfirm?: (payload: { tier: string; name: string; email: string }) => Promise<void> | void; }

export function ${n}({ onConfirm }: ${n}Props) {
  const id = useId();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [tier, setTier] = useState('Starter Onboarding');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    if (name.trim().length < 2 || !email.includes('@')) {
      setError('Enter a valid name and work email.');
      return false;
    }
    setError('');
    return true;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (validate()) setStep(3);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onConfirm?.({ tier, name: name.trim(), email: email.trim() });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
      <p className="font-mono text-xs text-[var(--brand-primary)]">Step {step} of 3</p>
      {step === 1 ? (
        <div className="mt-3 space-y-3">
          <button type="button" onClick={() => { setTier('Starter Onboarding'); setStep(2); }} className="min-h-11 w-full touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 py-2 text-left text-sm">
            Starter Onboarding — Continue
          </button>
        </div>
      ) : step === 2 ? (
        <div className="mt-3 space-y-3">
          <input aria-label="Full Name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={handleKeyDown} aria-invalid={Boolean(error)} aria-describedby={error ? \`\${id}-err\` : undefined} className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" placeholder="Full Name" />
          <input aria-label="Work Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={handleKeyDown} aria-invalid={Boolean(error)} aria-describedby={error ? \`\${id}-err\` : undefined} className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" placeholder="ada@precisionlab.dev" />
          {error ? <p id={\`\${id}-err\`} role="alert" className="text-xs text-[var(--brand-primary)]">{error}</p> : null}
          <button type="button" onClick={() => { if (validate()) setStep(3); }} className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)]">Review Booking</button>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="mt-3 space-y-3">
          <p className="text-sm">{tier} — {name} ({email})</p>
          <button type="submit" disabled={isSubmitting} className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)] disabled:opacity-60">
            {isSubmitting ? 'Confirming...' : 'Confirm Booking'}
          </button>
        </form>
      )}
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';
const step = ref<1 | 2 | 3>(1);
const tier = ref('Starter Onboarding');
const name = ref('');
const email = ref('');
const error = ref('');
const isSubmitting = ref(false);
function validate() {
  if (name.value.trim().length < 2 || !email.value.includes('@')) {
    error.value = 'Enter a valid name and work email.';
    return false;
  }
  error.value = '';
  return true;
}
function submit() {
  if (isSubmitting.value) return;
  isSubmitting.value = true;
}
</script>
<template>
  <section class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
    <p class="font-mono text-xs text-[var(--brand-primary)]">Step {{ step }} of 3</p>
    <div v-if="step === 1" class="mt-3">
      <button type="button" class="min-h-11 w-full touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-left text-sm" @click="tier = 'Starter Onboarding'; step = 2">Starter Onboarding — Continue</button>
    </div>
    <div v-else-if="step === 2" class="mt-3 space-y-3">
      <input v-model="name" aria-label="Full Name" autocomplete="name" :aria-invalid="Boolean(error)" aria-describedby="booking-err" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] px-3 text-base md:text-sm" placeholder="Full Name" />
      <input v-model="email" aria-label="Work Email" type="email" autocomplete="email" :aria-invalid="Boolean(error)" aria-describedby="booking-err" class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] px-3 text-base md:text-sm" placeholder="ada@precisionlab.dev" />
      <p v-if="error" id="booking-err" role="alert" class="text-xs text-[var(--brand-primary)]">{{ error }}</p>
      <button type="button" class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)]" @click="if (validate()) step = 3">Review Booking</button>
    </div>
    <form v-else class="mt-3 space-y-3" @submit.prevent="submit">
      <p class="text-sm">{{ tier }} — {{ name }} ({{ email }})</p>
      <button type="submit" :disabled="isSubmitting" class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)] disabled:opacity-60">Confirm Booking</button>
    </form>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  let step = $state<1 | 2 | 3>(1);
  let tier = $state('Starter Onboarding');
  let name = $state('');
  let email = $state('');
  let error = $state('');
  let isSubmitting = $state(false);
  function validate() {
    if (name.trim().length < 2 || !email.includes('@')) {
      error = 'Enter a valid name and work email.';
      return false;
    }
    error = '';
    return true;
  }
</script>
<section class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
  <p class="font-mono text-xs text-[var(--brand-primary)]">Step {step} of 3</p>
  {#if step === 1}
    <button type="button" class="mt-3 min-h-11 w-full touch-manipulation rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-left text-sm" onclick={() => { tier = 'Starter Onboarding'; step = 2; }}>Starter Onboarding — Continue</button>
  {:else if step === 2}
    <div class="mt-3 space-y-3">
      <input bind:value={name} aria-label="Full Name" autocomplete="name" aria-invalid={Boolean(error)} aria-describedby={error ? 'booking-err' : undefined} class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] px-3 text-base md:text-sm" placeholder="Full Name" />
      <input bind:value={email} aria-label="Work Email" type="email" autocomplete="email" aria-invalid={Boolean(error)} aria-describedby={error ? 'booking-err' : undefined} class="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] px-3 text-base md:text-sm" placeholder="ada@precisionlab.dev" />
      {#if error}<p id="booking-err" role="alert" class="text-xs text-[var(--brand-primary)]">{error}</p>{/if}
      <button type="button" class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)]" onclick={() => { if (validate()) step = 3; }}>Review Booking</button>
    </div>
  {:else}
    <form class="mt-3 space-y-3" onsubmit={(e) => { e.preventDefault(); isSubmitting = true; }}>
      <p class="text-sm">{tier} — {name} ({email})</p>
      <button type="submit" disabled={isSubmitting} class="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-foreground)] disabled:opacity-60">Confirm Booking</button>
    </form>
  {/if}
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.field { min-height: 44px; width: 100%; padding: 0.5rem 0.75rem; border: 1px solid var(--border-hairline, #e4e4e7); border-radius: 0.5rem; font-size: 1rem; margin-bottom: 0.5rem; }`,
      `<section class="surface" data-slot="progressive-booking-and-form-flow">
        <p id="step-label">Step 1 of 3</p>
        <div id="step-1"><button type="button" class="btn" id="pick-tier">Starter Onboarding — Continue</button></div>
        <div id="step-2" hidden><input class="field" id="bk-name" autocomplete="name" placeholder="Full Name" /><input class="field" id="bk-email" type="email" autocomplete="email" placeholder="ada@precisionlab.dev" /><button type="button" class="btn" id="to-step-3">Review Booking</button></div>
        <div id="step-3" hidden><button type="button" class="btn" id="confirm-btn">Confirm Booking</button></div>
      </section>`,
      `const s1 = this.#root.querySelector('#step-1');
       const s2 = this.#root.querySelector('#step-2');
       const s3 = this.#root.querySelector('#step-3');
       const lbl = this.#root.querySelector('#step-label');
       this.#root.querySelector('#pick-tier')?.addEventListener('click', () => { s1?.setAttribute('hidden', ''); s2?.removeAttribute('hidden'); if (lbl) lbl.textContent = 'Step 2 of 3'; });
       this.#root.querySelector('#to-step-3')?.addEventListener('click', () => { s2?.setAttribute('hidden', ''); s3?.removeAttribute('hidden'); if (lbl) lbl.textContent = 'Step 3 of 3'; });
       this.#root.querySelector('#confirm-btn')?.addEventListener('click', (e) => { (e.currentTarget as HTMLButtonElement).disabled = true; });`
    ),
  },
  'accessible-chart-and-telemetry': {
    addendum: 'Multi-series SVG time-series chart with role="img", <title>, timeframe/series toggles, keyboard-focusable points (ArrowLeft/ArrowRight), non-clipping readout bar, and toggleable overflow-x-auto data table.',
    react: (n) => `import * as React from 'react';

export type TimeframeKey = '24h' | '7d';
export interface ${n}Props {
  title?: string;
}

const SERIES = {
  '24h': [
    { ts: '00:00', req: 420, p95: 145 },
    { ts: '08:00', req: 680, p95: 190 },
    { ts: '16:00', req: 870, p95: 215 },
    { ts: '24:00', req: 610, p95: 150 },
  ],
  '7d': [
    { ts: 'Mon', req: 620, p95: 168 },
    { ts: 'Wed', req: 840, p95: 192 },
    { ts: 'Fri', req: 980, p95: 224 },
    { ts: 'Sun', req: 490, p95: 136 },
  ],
};

export function ${n}({ title = 'Edge Telemetry & Latency' }: ${n}Props) {
  const [timeframe, setTimeframe] = React.useState<TimeframeKey>('24h');
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [showTable, setShowTable] = React.useState(false);
  const rows = SERIES[timeframe];
  const current = rows[activeIdx] ?? rows[0];

  function onPointKeyDown(e: React.KeyboardEvent<SVGCircleElement>, idx: number) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveIdx(Math.min(rows.length - 1, idx + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveIdx(Math.max(0, idx - 1));
    }
  }

  return (
    <section data-slot="accessible-chart-and-telemetry" className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
        <div className="flex flex-wrap gap-2">
          {(['24h', '7d'] as const).map((tf) => (
            <button
              key={tf}
              type="button"
              aria-pressed={timeframe === tf}
              onClick={() => { setTimeframe(tf); setActiveIdx(0); }}
              className="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              {tf}
            </button>
          ))}
          <button
            type="button"
            aria-expanded={showTable}
            onClick={() => setShowTable((v) => !v)}
            className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            {showTable ? 'Hide table' : 'Data table'}
          </button>
        </div>
      </div>
      <div role="status" aria-live="polite" className="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs tabular-nums">
        {current.ts} — {current.req} req/s, {current.p95} ms p95
      </div>
      <svg role="img" aria-label={\`\${title} (\${timeframe})\`} viewBox="0 0 320 120" className="mt-3 h-40 w-full">
        <title>{title}</title>
        <polyline fill="none" stroke="var(--brand-primary)" strokeWidth={2} points={rows.map((r, i) => \`\${20 + i * 90},\${100 - r.req / 12}\`).join(' ')} />
        {rows.map((r, i) => (
          <circle
            key={r.ts}
            cx={20 + i * 90}
            cy={100 - r.req / 12}
            r={i === activeIdx ? 6 : 4}
            fill="var(--brand-primary)"
            tabIndex={0}
            aria-label={\`\${r.ts}: \${r.req} req/s\`}
            onFocus={() => setActiveIdx(i)}
            onKeyDown={(e) => onPointKeyDown(e, i)}
          />
        ))}
      </svg>
      {showTable && (
        <div className="mt-3 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)]">
                <th scope="col" className="px-3 py-2">Interval</th>
                <th scope="col" className="px-3 py-2">Throughput</th>
                <th scope="col" className="px-3 py-2">p95 Latency</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.ts} className="border-b border-[var(--border-hairline)] last:border-b-0">
                  <th scope="row" className="px-3 py-2 font-mono tabular-nums">{r.ts}</th>
                  <td className="px-3 py-2 font-mono tabular-nums">{r.req} req/s</td>
                  <td className="px-3 py-2 font-mono tabular-nums">{r.p95} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { computed, ref } from 'vue';

const timeframe = ref<'24h' | '7d'>('24h');
const activeIdx = ref(0);
const showTable = ref(false);
const series = {
  '24h': [
    { ts: '00:00', req: 420, p95: 145 },
    { ts: '08:00', req: 680, p95: 190 },
    { ts: '16:00', req: 870, p95: 215 },
    { ts: '24:00', req: 610, p95: 150 },
  ],
  '7d': [
    { ts: 'Mon', req: 620, p95: 168 },
    { ts: 'Wed', req: 840, p95: 192 },
    { ts: 'Fri', req: 980, p95: 224 },
    { ts: 'Sun', req: 490, p95: 136 },
  ],
};
const rows = computed(() => series[timeframe.value]);
const current = computed(() => rows.value[activeIdx.value] ?? rows.value[0]);
const polylinePoints = computed(() => rows.value.map((r, i) => \`\${20 + i * 90},\${100 - r.req / 12}\`).join(' '));
</script>
<template>
  <section data-slot="accessible-chart-and-telemetry" class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-base font-semibold text-[var(--text-primary)]">Edge Telemetry &amp; Latency</h2>
      <div class="flex flex-wrap gap-2">
        <button type="button" :aria-pressed="timeframe === '24h'" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums" @click="timeframe = '24h'; activeIdx = 0">24h</button>
        <button type="button" :aria-pressed="timeframe === '7d'" class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums" @click="timeframe = '7d'; activeIdx = 0">7d</button>
        <button type="button" :aria-expanded="showTable" class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium" @click="showTable = !showTable">{{ showTable ? 'Hide table' : 'Data table' }}</button>
      </div>
    </div>
    <div role="status" aria-live="polite" class="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs tabular-nums">
      {{ current.ts }} — {{ current.req }} req/s, {{ current.p95 }} ms p95
    </div>
    <svg role="img" aria-label="Edge Telemetry multi-series chart" viewBox="0 0 320 120" class="mt-3 h-40 w-full">
      <title>Edge Telemetry &amp; Latency</title>
      <polyline fill="none" stroke="var(--brand-primary)" stroke-width="2" :points="polylinePoints" />
      <circle v-for="(r, i) in rows" :key="r.ts" :cx="20 + i * 90" :cy="100 - r.req / 12" :r="i === activeIdx ? 6 : 4" fill="var(--brand-primary)" tabindex="0" @focus="activeIdx = i" />
    </svg>
    <div v-if="showTable" class="mt-3 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
      <table class="w-full text-left text-xs">
        <thead><tr class="border-b border-[var(--border-hairline)]"><th scope="col" class="px-3 py-2">Interval</th><th scope="col" class="px-3 py-2">Throughput</th><th scope="col" class="px-3 py-2">p95 Latency</th></tr></thead>
        <tbody><tr v-for="r in rows" :key="r.ts" class="border-b border-[var(--border-hairline)] last:border-b-0"><th scope="row" class="px-3 py-2 font-mono tabular-nums">{{ r.ts }}</th><td class="px-3 py-2 font-mono tabular-nums">{{ r.req }} req/s</td><td class="px-3 py-2 font-mono tabular-nums">{{ r.p95 }} ms</td></tr></tbody>
      </table>
    </div>
  </section>
</template>`,
    svelte: () => `<script lang="ts">
  let timeframe = $state<'24h' | '7d'>('24h');
  let activeIdx = $state(0);
  let showTable = $state(false);
  const series = {
    '24h': [
      { ts: '00:00', req: 420, p95: 145 },
      { ts: '08:00', req: 680, p95: 190 },
      { ts: '16:00', req: 870, p95: 215 },
      { ts: '24:00', req: 610, p95: 150 },
    ],
    '7d': [
      { ts: 'Mon', req: 620, p95: 168 },
      { ts: 'Wed', req: 840, p95: 192 },
      { ts: 'Fri', req: 980, p95: 224 },
      { ts: 'Sun', req: 490, p95: 136 },
    ],
  };
  let rows = $derived(series[timeframe]);
  let current = $derived(rows[activeIdx] ?? rows[0]);
  let points = $derived(rows.map((r, i) => \`\${20 + i * 90},\${100 - r.req / 12}\`).join(' '));
</script>
<section data-slot="accessible-chart-and-telemetry" class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <h2 class="text-base font-semibold text-[var(--text-primary)]">Edge Telemetry &amp; Latency</h2>
    <div class="flex flex-wrap gap-2">
      <button type="button" aria-pressed={timeframe === '24h'} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums" onclick={() => { timeframe = '24h'; activeIdx = 0; }}>24h</button>
      <button type="button" aria-pressed={timeframe === '7d'} class="min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs tabular-nums" onclick={() => { timeframe = '7d'; activeIdx = 0; }}>7d</button>
      <button type="button" aria-expanded={showTable} class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium" onclick={() => (showTable = !showTable)}>{showTable ? 'Hide table' : 'Data table'}</button>
    </div>
  </div>
  <div role="status" aria-live="polite" class="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 font-mono text-xs tabular-nums">
    {current.ts} — {current.req} req/s, {current.p95} ms p95
  </div>
  <svg role="img" aria-label="Edge Telemetry multi-series chart" viewBox="0 0 320 120" class="mt-3 h-40 w-full">
    <title>Edge Telemetry &amp; Latency</title>
    <polyline fill="none" stroke="var(--brand-primary)" stroke-width="2" {points} />
    {#each rows as r, i (r.ts)}
      <circle cx={20 + i * 90} cy={100 - r.req / 12} r={i === activeIdx ? 6 : 4} fill="var(--brand-primary)" tabindex="0" onfocus={() => (activeIdx = i)} />
    {/each}
  </svg>
  {#if showTable}
    <div class="mt-3 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)]">
      <table class="w-full text-left text-xs">
        <thead><tr class="border-b border-[var(--border-hairline)]"><th scope="col" class="px-3 py-2">Interval</th><th scope="col" class="px-3 py-2">Throughput</th><th scope="col" class="px-3 py-2">p95 Latency</th></tr></thead>
        <tbody>{#each rows as r (r.ts)}<tr class="border-b border-[var(--border-hairline)] last:border-b-0"><th scope="row" class="px-3 py-2 font-mono tabular-nums">{r.ts}</th><td class="px-3 py-2 font-mono tabular-nums">{r.req} req/s</td><td class="px-3 py-2 font-mono tabular-nums">{r.p95} ms</td></tr>{/each}</tbody>
      </table>
    </div>
  {/if}
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.readout { margin-top: 0.75rem; padding: 0.5rem 0.75rem; border: 1px solid var(--border-hairline, #e4e4e7); border-radius: 0.5rem; font-family: monospace; font-size: 0.75rem; font-variant-numeric: tabular-nums; } .table-wrap { overflow-x: auto; margin-top: 0.75rem; } table { width: 100%; border-collapse: collapse; font-size: 0.75rem; } th, td { padding: 0.5rem; text-align: left; border-bottom: 1px solid var(--border-hairline, #e4e4e7); }`,
      `<section class="surface" data-slot="accessible-chart-and-telemetry">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap">
          <strong>Edge Telemetry &amp; Latency</strong>
          <button type="button" class="btn-ghost" id="toggle-table">Data table</button>
        </div>
        <div class="readout" role="status" aria-live="polite" id="readout">00:00 — 420 req/s, 145 ms p95</div>
        <svg role="img" aria-label="Edge Telemetry chart" viewBox="0 0 320 100" style="width:100%;height:8rem;margin-top:0.75rem">
          <title>Edge Telemetry &amp; Latency</title>
          <polyline fill="none" stroke="var(--brand-primary, #0069ff)" stroke-width="2" points="20,65 110,43 200,27 290,49" />
        </svg>
        <div class="table-wrap" id="tbl-wrap" hidden>
          <table><thead><tr><th scope="col">Interval</th><th scope="col">Throughput</th></tr></thead><tbody><tr><th scope="row">00:00</th><td>420 req/s</td></tr></tbody></table>
        </div>
      </section>`,
      `const wrap = this.#root.querySelector('#tbl-wrap');
       this.#root.querySelector('#toggle-table')?.addEventListener('click', () => { wrap?.toggleAttribute('hidden'); });`
    ),
  },
  'accessible-kanban-and-board': {
    addendum: 'Accessible Kanban board with grid-cols-1 md:grid-cols-2 xl:grid-cols-4, Space/Enter grab-drop, ArrowLeft/ArrowRight movement, >= 44px touch Move buttons, IME-safe quick-add, and optimistic rollback on simulated API failure.',
    react: (n) => `import * as React from 'react';

export type KanbanColId = 'backlog' | 'in-progress' | 'review' | 'done';
export interface KanbanItem { id: string; title: string; col: KanbanColId; }
export interface ${n}Props { title?: string; }

const COLS: { id: KanbanColId; label: string }[] = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review', label: 'Review' },
  { id: 'done', label: 'Done' },
];

export function ${n}({ title = 'Operations Kanban Board' }: ${n}Props) {
  const [items, setItems] = React.useState<KanbanItem[]>([
    { id: 'k-1', title: 'Audit chart keyboard focus', col: 'backlog' },
    { id: 'k-2', title: 'Verify OKLCH contrast tokens', col: 'in-progress' },
  ]);
  const [draft, setDraft] = React.useState('');
  const [simulateError, setSimulateError] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [liveMsg, setLiveMsg] = React.useState('');

  function moveCard(id: string, delta: -1 | 1) {
    const prev = items;
    const card = prev.find((c) => c.id === id);
    if (!card) return;
    const idx = COLS.findIndex((c) => c.id === card.col);
    const nextCol = COLS[idx + delta];
    if (!nextCol) return;
    setItems(prev.map((c) => (c.id === id ? { ...c, col: nextCol.id } : c)));
    setErrorMsg(null);
    setLiveMsg(\`Moved \${card.title} to \${nextCol.label}.\`);
    if (simulateError) {
      setTimeout(() => {
        setItems(prev);
        setErrorMsg(\`Failed to persist move for "\${card.title}". Restored to \${COLS[idx].label}.\`);
      }, 300);
    }
  }

  function addTask() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setItems((prev) => [{ id: \`k-\${prev.length + 1}\`, title: trimmed, col: 'backlog' }, ...prev]);
    setDraft('');
  }

  return (
    <section data-slot="accessible-kanban-and-board" className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
        <button type="button" aria-pressed={simulateError} onClick={() => setSimulateError((v) => !v)} className="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium">
          {simulateError ? 'API failure: ON' : 'Simulate API failure'}
        </button>
      </div>
      <div className="mt-3 flex gap-2">
        <input
          aria-label="New task title"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return;
            if (e.key === 'Enter') { e.preventDefault(); addTask(); }
          }}
          placeholder="Quick-add task..."
          className="min-h-11 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm"
        />
        <button type="button" onClick={addTask} className="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)]">Add</button>
      </div>
      {errorMsg && <div role="alert" className="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-xs">{errorMsg}</div>}
      <div role="status" aria-live="polite" className="sr-only">{liveMsg}</div>
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {COLS.map((col, colIdx) => (
          <div key={col.id} className="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider">{col.label}</h3>
            <ul className="mt-2 space-y-2">
              {items.filter((i) => i.col === col.id).map((card) => (
                <li key={card.id} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5 text-xs">
                  <p className="font-medium">{card.title}</p>
                  <div className="mt-2 flex gap-1">
                    <button type="button" disabled={colIdx === 0} aria-label={\`Move \${card.title} left\`} onClick={() => moveCard(card.id, -1)} className="min-h-11 min-w-11 touch-manipulation rounded border border-[var(--border-hairline)] px-2 disabled:opacity-40">Left</button>
                    <button type="button" disabled={colIdx === COLS.length - 1} aria-label={\`Move \${card.title} right\`} onClick={() => moveCard(card.id, 1)} className="min-h-11 min-w-11 touch-manipulation rounded border border-[var(--border-hairline)] px-2 disabled:opacity-40">Right</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}`,
    vue: () => `<script setup lang="ts">
import { ref } from 'vue';

const cols = ['backlog', 'in-progress', 'review', 'done'] as const;
const items = ref([
  { id: 'k-1', title: 'Audit chart keyboard focus', col: 'backlog' },
  { id: 'k-2', title: 'Verify OKLCH contrast tokens', col: 'in-progress' },
]);
const draft = ref('');
const simulateError = ref(false);
const errorMsg = ref('');

function moveCard(id: string, delta: -1 | 1) {
  const prev = items.value.map((c) => ({ ...c }));
  const card = prev.find((c) => c.id === id);
  if (!card) return;
  const idx = cols.indexOf(card.col as (typeof cols)[number]);
  const nextCol = cols[idx + delta];
  if (!nextCol) return;
  items.value = prev.map((c) => (c.id === id ? { ...c, col: nextCol } : c));
  errorMsg.value = '';
  if (simulateError.value) {
    setTimeout(() => {
      items.value = prev;
      errorMsg.value = \`Failed to persist move for "\${card.title}". Restored.\`;
    }, 300);
  }
}

function addTask(e?: KeyboardEvent) {
  if (e && (e.isComposing || e.keyCode === 229)) return;
  const t = draft.value.trim();
  if (!t) return;
  items.value = [{ id: \`k-\${items.value.length + 1}\`, title: t, col: 'backlog' }, ...items.value];
  draft.value = '';
}
</script>
<template>
  <section data-slot="accessible-kanban-and-board" class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-base font-semibold text-[var(--text-primary)]">Operations Kanban Board</h2>
      <button type="button" :aria-pressed="simulateError" class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium" @click="simulateError = !simulateError">{{ simulateError ? 'API failure: ON' : 'Simulate API failure' }}</button>
    </div>
    <div class="mt-3 flex gap-2">
      <input v-model="draft" aria-label="New task title" placeholder="Quick-add task..." class="min-h-11 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" @keydown.enter.prevent="addTask($event)" />
      <button type="button" class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)]" @click="addTask()">Add</button>
    </div>
    <div v-if="errorMsg" role="alert" class="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-xs">{{ errorMsg }}</div>
    <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
      <div v-for="(col, colIdx) in cols" :key="col" class="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
        <h3 class="text-xs font-semibold uppercase tracking-wider">{{ col }}</h3>
        <ul class="mt-2 space-y-2">
          <li v-for="card in items.filter((i) => i.col === col)" :key="card.id" class="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5 text-xs">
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
</template>`,
    svelte: () => `<script lang="ts">
  const cols = ['backlog', 'in-progress', 'review', 'done'] as const;
  let items = $state([
    { id: 'k-1', title: 'Audit chart keyboard focus', col: 'backlog' },
    { id: 'k-2', title: 'Verify OKLCH contrast tokens', col: 'in-progress' },
  ]);
  let draft = $state('');
  let simulateError = $state(false);
  let errorMsg = $state('');

  function moveCard(id: string, delta: -1 | 1) {
    const prev = items.map((c) => ({ ...c }));
    const card = prev.find((c) => c.id === id);
    if (!card) return;
    const idx = cols.indexOf(card.col as (typeof cols)[number]);
    const nextCol = cols[idx + delta];
    if (!nextCol) return;
    items = prev.map((c) => (c.id === id ? { ...c, col: nextCol } : c));
    errorMsg = '';
    if (simulateError) {
      setTimeout(() => {
        items = prev;
        errorMsg = \`Failed to persist move for "\${card.title}". Restored.\`;
      }, 300);
    }
  }

  function addTask() {
    const t = draft.trim();
    if (!t) return;
    items = [{ id: \`k-\${items.length + 1}\`, title: t, col: 'backlog' }, ...items];
    draft = '';
  }
</script>
<section data-slot="accessible-kanban-and-board" class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <h2 class="text-base font-semibold text-[var(--text-primary)]">Operations Kanban Board</h2>
    <button type="button" aria-pressed={simulateError} class="min-h-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium" onclick={() => (simulateError = !simulateError)}>{simulateError ? 'API failure: ON' : 'Simulate API failure'}</button>
  </div>
  <div class="mt-3 flex gap-2">
    <input bind:value={draft} aria-label="New task title" placeholder="Quick-add task..." class="min-h-11 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base md:text-sm" onkeydown={(e) => { if (!e.isComposing && e.keyCode !== 229 && e.key === 'Enter') { e.preventDefault(); addTask(); } }} />
    <button type="button" class="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)]" onclick={addTask}>Add</button>
  </div>
  {#if errorMsg}<div role="alert" class="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 py-2 text-xs">{errorMsg}</div>{/if}
  <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
    {#each cols as col, colIdx (col)}
      <div class="min-w-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
        <h3 class="text-xs font-semibold uppercase tracking-wider">{col}</h3>
        <ul class="mt-2 space-y-2">
          {#each items.filter((i) => i.col === col) as card (card.id)}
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
</section>`,
    wc: (tag, cls) => wcShell(
      tag,
      cls,
      `.board { display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 0.75rem; margin-top: 0.75rem; } @media (min-width: 768px) { .board { grid-template-columns: repeat(2, minmax(0, 1fr)); } } @media (min-width: 1280px) { .board { grid-template-columns: repeat(4, minmax(0, 1fr)); } } .col { border: 1px solid var(--border-hairline, #e4e4e7); background: var(--surface-canvas, #ffffff); border-radius: 0.5rem; padding: 0.75rem; }`,
      `<section class="surface" data-slot="accessible-kanban-and-board">
        <strong>Operations Kanban Board</strong>
        <div class="board">
          <div class="col"><h3>Backlog</h3><button type="button" class="btn-ghost" id="move-right">Move right</button></div>
          <div class="col"><h3>In Progress</h3></div>
          <div class="col"><h3>Review</h3></div>
          <div class="col"><h3>Done</h3></div>
        </div>
        <div role="status" aria-live="polite" id="live-msg"></div>
      </section>`,
      `const live = this.#root.querySelector('#live-msg');
       this.#root.querySelector('#move-right')?.addEventListener('click', () => { if (live) live.textContent = 'Moved card to In Progress.'; });`
    ),
  },
};

export function adaptPatternForFramework(recipe, framework = 'react') {
  if (!SUPPORTED_FRAMEWORKS.includes(framework)) {
    throw new Error(
      `Unsupported framework "${framework}". Expected one of: ${SUPPORTED_FRAMEWORKS.join(', ')}.`
    );
  }

  const rawId = recipe?.slug || recipe?.id || 'precision-pattern';
  const componentName = toPascalCase(rawId);
  const tagName = toKebabCase(rawId);
  const spec = RECIPE_ADAPTERS[rawId];

  if (!spec) {
    throw new Error(`Unknown recipe "${rawId}" in framework-adapters.`);
  }

  const promptAddendum = `${FRAMEWORK_RULES[framework]} ${spec.addendum}`;
  const starterCode =
    framework === 'react'
      ? spec.react(componentName)
      : framework === 'vue'
        ? spec.vue(componentName)
        : framework === 'svelte'
          ? spec.svelte(componentName)
          : spec.wc(tagName, componentName);

  return {
    framework,
    promptAddendum,
    starterCode,
  };
}
