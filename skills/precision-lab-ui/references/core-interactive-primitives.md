# Core Interactive Primitives (v5.0.0)

Token-pure, WCAG 2.2 AA interactive primitives with semantic `data-slot` / `data-state` hooks, IME-safe keyboard handling, `>= 44px` coarse-pointer hit targets, and zero hardcoded polarity hexes.

---

## 1. Token-Pure & Slot/State Contract

- **Semantic Surface Tokens Only:** Bind all backgrounds, borders, and foregrounds to `--surface-canvas`, `--surface-elevated`, `--surface-muted`, `--border-hairline`, `--text-primary`, `--text-muted`, `--brand-primary`, `--brand-foreground`, and `--on-brand-gradient`. Never hardcode `#E4E4E7`, `#111115`, `#09090B`, `bg-white`, or `neutral-*`.
- **Deterministic Hooks:** Expose `data-slot="<component-part>"` on root and sub-elements, paired with `data-state` (`open`/`closed`, `active`/`inactive`, `selected`/`unselected`, `checked`/`unchecked`/`indeterminate`, `valid`/`invalid`, `loading`/`idle`).
- **Mobile & IME Baseline:** Enforce `min-h-[44px]` (`min-w-[44px]` on icon triggers), `touch-manipulation`, `text-base md:text-sm` on every `<input>`/`<select>`/`<textarea>`, and `!e.nativeEvent.isComposing && e.keyCode !== 229` on custom `Enter`/`Escape` handlers.

---

## 2. Accessible Combobox (`accessible-combobox.tsx`)

- **WAI-ARIA 1.2 Wiring:** `<input role="combobox" aria-autocomplete="list" aria-expanded aria-controls aria-activedescendant>` linked to `<label htmlFor>` and `<ul role="listbox">`.
- **Keyboard Navigation:** `ArrowDown` / `ArrowUp` skip disabled options and wrap; `Enter` confirms the highlighted option only when `!e.nativeEvent.isComposing && e.keyCode !== 229`; `Escape` closes the listbox or clears when closed.
- **Order-Preserving Clear:** Clearing resets `value` and `query` without mutating or re-sorting the caller's `options` array, restoring focus to the input.

---

## 3. Admin Data Table (`admin-data-table.tsx`)

- **1px Hairlines & Zero Gradients:** Separate rows and headers with `border-[var(--border-hairline)]`; never apply surface gradients to `table`, `thead`, `tbody`, `tr`, `td`, `th`, or filter inputs.
- **Sortable Columns & Tabular Numerals:** Sortable `<th>` headers expose `aria-sort="ascending" | "descending" | "none"` with `>= 44px` trigger buttons; numeric cells use `font-mono tabular-nums text-right`.
- **Row Selection & Responsive Card-Stack:** Header select-all checkbox syncs `indeterminate` via `ref` inside a `44x44px` hit wrapper. Pair `hidden md:block overflow-x-auto overscroll-x-contain` desktop tables with `md:hidden` stacked mobile cards.

---

## 4. Tabs & Accordion (`tabs-and-accordion.tsx`)

- **`Tabs`:** `role="tablist"` with `overflow-x-auto overscroll-x-contain`, `role="tab"` (`aria-selected`, `aria-controls`, `2px` `--brand-primary` indicator), and `role="tabpanel"`. Roving `tabIndex` (`0` / `-1`) moves focus and selection on `ArrowRight`/`ArrowLeft` (or `ArrowUp`/`ArrowDown` when `orientation="vertical"`), `Home`, and `End`.
- **`Accordion`:** Supports `type="single" | "multiple"`. Native `<button aria-expanded aria-controls>` triggers expand CSS grid panels (`grid-rows-[1fr]` / `grid-rows-[0fr]`) with `invisible` focus-skip when collapsed and `motion-reduce:transition-none`.

---

## 5. Bottom Sheet (`bottom-sheet.tsx`)

- **Native Top-Layer:** Built on `<dialog closedby="any">` + `onPointerDown` backdrop fallback and `overscroll-contain`.
- **Dynamic Viewport & Keyboard Clearance:** Constrains height with `max-h-[85dvh]` (never `vh`), uses solid `var(--surface-elevated)` (zero mobile `backdrop-blur`), and listens to `window.visualViewport` (`resize` / `scroll`) while open to adjust bottom padding above mobile software keyboards alongside `env(safe-area-inset-bottom, 0px)`.

---

## 6. Form Validation & Alert Kit (`form-validation-kit.tsx`)

- **`FormField`:** Associates `<label htmlFor>`, `aria-invalid`, and `aria-describedby` (helper + `role="alert"` inline error), supporting both controlled inputs and render-prop children.
- **`Checkbox` & `RadioGroup`:** Wrap `peer sr-only` native inputs in `>= 44px` `touch-manipulation` rows with `focus-visible` ring tokens and `<fieldset>`/`<legend>` grouping.
- **`AlertBanner` & `ConfirmAlertDialog`:** Persistent inline/page banners (`role="alert"` / `role="status"`) vs transient toasts; `ConfirmAlertDialog` uses `role="alertdialog"`, locks `closedby="none"` while `loading` is true, and pairs destructive actions with WCAG AA `bg-red-700 text-red-50`.
