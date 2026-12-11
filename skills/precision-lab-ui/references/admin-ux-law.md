# Admin Ops UX Law

Structural, behavioral, and visual rules for internal dashboards, CRUD surfaces, and operational consoles.

---

## 1. Five Structural & Behavioral Laws

1. **Object-First, Not Feature-First:**
   Organize around core domain objects (e.g., Projects, Contacts, Orders, Users). Object detail pages use tabs as lenses (`2px` bottom border active indicator) rather than navigating out to separate pages for related sub-data.
2. **Edit-Affordance Ladder:**
   Always pick the lightest rung that matches the field shape:
   - **Rung 1 — Inline Text:** Click-to-edit text; saves optimistically on blur or `Enter`, reverts on `Escape`.
   - **Rung 2 — Inline Native Control:** Date picker, numeric stepper, or `<select>` directly in the row/header.
   - **Rung 3 — Popover Composite:** 2–4 sub-choices forming one logical line; dims nothing.
   - **Rung 4 — Modal:** Multi-field object creation or collection editing; dims page with backdrop.
3. **Defaults Beat Configuration:**
   - Keep create/edit forms to **<= 6 visible fields**; place secondary fields behind one `"More options"` disclosure.
   - Use a **single-column** layout (`max-width: 640px`). Never use multi-step wizards for editing existing objects.
4. **Plain Language & Vocabulary:**
   Never leak engine/internal terms (`workflow`, `trigger`, `webhook`, `agent`, `prompt`, `cron`, raw template placeholders, raw JSON) into non-technical user copy. Use human domain nouns and clear action verbs.
5. **No Forbidden Surface Gradients:**
   Soft brand gradients belong on hero/action cards ONLY — **never** on data tables, form inputs, sidebars, page backgrounds, or body rows.

---

## 2. Admin Surface Primitives

| Component | Visual & Structural Contract |
| :--- | :--- |
| **`AdminCard`** | `bg-white dark:bg-[#111115]`, `border-[#E4E4E7] dark:border-white/10`, `rounded-xl`. Optional `interactive` state adds primary-blue border hover. |
| **`AdminPageHeader`** | `font-display` H1, optional mono `badge` pill, `subtitle`, and right-aligned `actions` slot separated by `pb-6 mb-6 border-b`. |
| **`AdminStatCard`** | Uppercase `text-xs` label, `font-mono tabular-nums` value, semantic `delta` pill (`emerald` pass / `red` fail), optional `href`/`onClick` interactive wrapper. |
| **`AdminModal` & `ConfirmDialog`** | `role="dialog" aria-modal="true"`, `Escape` + backdrop dismissal, body scroll lock, `min-h-[44px] min-w-[44px]` close button. Use `danger` (`bg-red-600`) for destructive confirmations. |
| **`StickySaveBar`** | Renders only when `dirty === true`. `sticky bottom-4 z-30`, `4px` brand gradient top strip, reset button + primary save button with inline spinner. |
| **`AdminEmptyState`** | Dashed border container (`border-dashed`), centered Lucide icon box (no emojis), `font-display` title, concise 1-line description, and primary action button. |

---

## 3. Dense Tables & Responsive Fallbacks

- Wrap wide data tables in `overflow-x-auto overscroll-x-contain max-w-full` with an explicit `min-w-[650px]`–`min-w-[850px]` so columns never crush into illegible vertical strips.
- For primary mobile workflows, provide stacked mobile cards (`md:hidden`) paired with the desktop table (`hidden md:table`).
- Right-align numeric columns and apply `font-mono tabular-nums` so figures scan vertically.
