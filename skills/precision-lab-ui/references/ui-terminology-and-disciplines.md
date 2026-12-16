# UI Terminology & Design Disciplines SSOT

`assets/terminology.json` is the machine-readable single source of truth mapping everyday English and Vietnamese descriptions ("casual phrases") to canonical UI/UX component names, design disciplines, disambiguations, recipes, and MCP blueprints.

## 1. Lookup Workflow

When a user describes a UI element informally (for example, "the green dot pill in the footer" or "nút ba chấm dọc ở cuối bảng"):

1. Call the `lookup_ui_terminology` MCP tool (or inspect `assets/terminology.json`) with the phrase, discipline, or disambiguation ID.
2. Resolve the canonical `slug`, `recipeSlug` (in `assets/registry.json`), and `blueprintSurface` (in `get_interaction_blueprint`).
3. Check `confusedWith` and `disambiguations` before choosing between similar primitives (e.g., `toast` vs `snackbar` vs `banner`, or `tooltip` vs `popover` vs `modal-dialog`).

## 2. Thirteen Disciplines

`terminology.json` organizes Precision Lab UI decisions across 13 discipline profiles:

- **Visual & Structure:** `ui` (User Interface), `ia` (Information Architecture), `visual-hierarchy`, `design-tokens`
- **Interaction & Psychology:** `ux` (User Experience), `ixd` (Interaction Design), `laws-of-ux`, `motion`
- **Quality, Language & Systems:** `a11y` (WCAG 2.2 AA), `ax` (Agent Experience), `content-design`, `performance-ux`, `dx` (Developer Experience)

## 3. Fifteen Classic Disambiguations

Use the `disambiguations` matrix whenever two or three patterns overlap (53 canonical terms covering all 24 recipes):

- `toast-vs-snackbar-vs-banner` | `tooltip-vs-popover-vs-dialog` | `drawer-vs-sheet-vs-modal`
- `skip-to-content-vs-back-to-top` | `checkbox-vs-switch-vs-radio` | `tabs-vs-segmented-control`
- `select-vs-combobox-vs-dropdown` | `kebab-vs-meatball-vs-hamburger` | `badge-vs-tag-vs-pill`
- `skeleton-vs-spinner-vs-progress` | `breadcrumbs-vs-stepper-vs-pagination` | `inline-error-vs-banner-vs-empty-state`
- `empty-state-vs-error-retry-vs-skeleton` | `passkey-vs-otp-vs-api-key` | `file-dropzone-vs-form-field`
