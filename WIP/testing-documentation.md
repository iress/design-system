# Testing Documentation in Storybook

> Generated: 2026-06-01
> **Status: ✅ Complete** (Phases 1–3 done as of 2026-06-12; Phase 4 done via
> `renderTestMetaFromArray` in `scripts/translate/components.ts`, which writes
> `#### Test selectors` under `### Testing` in `.ai/` only)

## Summary of Completed Work

- [x] **Phase 1:** Converted 21 components from `testIds` → `testMeta` format
- [x] **Phase 2:** Authored `testMeta` for all remaining components (47 total with testMeta in meta/)
- [x] **Phase 3:** Added `testMeta` to patterns (Breadcrumbs, ContextualMenu, DropdownMenu, Form, FormField, FormValidationSummary, HookForm, Loading, SideNav)
- [x] All sub-component stories also have inline `testMeta` (26 sub-components)
- [x] Renamed `role` field to `query` (matching Testing Library priority)
- [x] Renamed table column from "By Role" to "Recommended Query"
- [x] Reviewed all queries against actual `.test.tsx` files for accuracy
- [x] Added contextual query guidance (e.g. Alert shows different role per status prop)
- [x] Added missing testable parts (Table rows/cells/headers, etc.)
- [x] Wired `idsConfig: { testMeta }` into all story meta parameters
- [x] `TestComponentMeta` interface updated: `role` → `query` (ReactNode)
- [x] storybook-config rebuilt with updated type

## Changes to `TestComponentMeta` interface

```tsx
// packages/components/src/helpers/meta/types.ts
// (TestTable re-exports it from @iress-oss/ids-components/meta)
export interface TestComponentMeta {
  part: string;
  description: string;
  query?: ReactNode; // Renamed from 'role' — shows best Testing Library query
  testId: string;
}
```

---

## Interface

The `TestComponentMeta` interface (from `packages/components/src/helpers/meta/types.ts`;
`TestTable` re-exports it from `@iress-oss/ids-components/meta`):

```tsx
interface TestComponentMeta {
  part: string; // Logical name of the element (e.g. "main", "heading", "footer")
  description: string; // What this element represents
  query?: ReactNode; // Recommended Testing Library query (e.g. getByRole('button'))
  testId: string; // The data-testid value (e.g. 'alert__heading')
}
```

The `TestTable` renders a table with columns: Part, Description, Recommended Query, By Test ID.

---

## Plan

### Phase 1: Convert existing `testIds` to `testMeta` (22 components)

For each component that already has `testIds: TestId[]`:

1. **Convert** the `testIds` array to `testMeta: TestComponentMeta[]` format:
   - `suffix` → `testId` (prefix with component name + `__`, e.g. `'heading'` suffix → `'modal__heading'` testId)
   - `description` → `description` (keep as-is)
   - Add `part` (derive from suffix, e.g. `'hidden-input'` → `'hidden input'`)
   - Add `role` where applicable (check the component source for ARIA roles)
2. **Add** `testMeta` to the component's default export in `meta/index.tsx`
3. **Wire up** in the stories file: add `idsConfig: { testMeta: componentMeta.testMeta }` to the meta `parameters`
4. **Remove** the unused `testIds` named export and `TestId` import (unless used elsewhere)

#### Components in this phase:

| #   | Component            | Has roles to document?                   |
| --- | -------------------- | ---------------------------------------- |
| 1   | Autocomplete         | Yes — combobox, listbox, option          |
| 2   | ButtonGroup          | No — layout only                         |
| 3   | Card                 | No — structural                          |
| 4   | Checkbox             | Yes — checkbox role                      |
| 5   | Expander             | Yes — button (trigger), region (content) |
| 6   | Field                | Yes — group role                         |
| 7   | Label                | Yes — label element                      |
| 8   | Menu                 | Yes — menu, menuitem roles               |
| 9   | Modal                | Yes — dialog role                        |
| 10  | Popover              | No — generic                             |
| 11  | Radio                | Yes — radio role                         |
| 12  | Readonly             | No                                       |
| 13  | Select               | Yes — combobox, listbox, option          |
| 14  | Slideout             | Yes — dialog role                        |
| 15  | Slider               | Yes — slider role                        |
| 16  | Table                | Yes — table, row, cell roles             |
| 17  | TabSet               | Yes — tablist, tab, tabpanel             |
| 18  | Tag                  | No                                       |
| 19  | Toggle               | Yes — switch role                        |
| 20  | Tooltip              | Yes — tooltip role                       |
| 21  | ValidationMessage    | Yes — alert role                         |
| 22  | (Alert already done) | —                                        |

### Phase 2: Author `testMeta` for remaining components

For components that have NO existing test metadata, read the component source to identify:

- The root element's `data-testid` propagation
- Any `propagateTestid()` calls for sub-elements
- ARIA roles assigned to elements

Then create `testMeta` in their `meta/index.tsx` and wire up in stories.

#### Components in this phase:

| #   | Component     | Notes                              |
| --- | ------------- | ---------------------------------- |
| 1   | Button        | Simple — root only                 |
| 2   | CloseButton   | Simple — root only                 |
| 3   | Col           | Layout — root only                 |
| 4   | Container     | Layout — root only                 |
| 5   | Divider       | Simple — root only, separator role |
| 6   | Hide          | Layout — root only                 |
| 7   | Icon          | img role                           |
| 8   | Image         | img role                           |
| 9   | Inline        | Layout — root only                 |
| 10  | Input         | textbox role, may have sub-parts   |
| 11  | InputCurrency | textbox role, may have sub-parts   |
| 12  | Link          | link role                          |
| 13  | Panel         | structural                         |
| 14  | Pill          | status role?                       |
| 15  | Placeholder   | structural                         |
| 16  | Progress      | progressbar role                   |
| 17  | Row           | Layout — root only                 |
| 18  | Skeleton      | structural                         |
| 19  | SkipLink      | link role                          |
| 20  | Spinner       | status role                        |
| 21  | Stack         | Layout — root only                 |
| 22  | Text          | structural                         |
| 23  | Toaster       | alert/status role                  |
| 24  | CheckboxGroup | group role                         |
| 25  | RadioGroup    | radiogroup role                    |

### Phase 3: Add `testMeta` for patterns (optional/lower priority)

Patterns (Form, Loading, Breadcrumbs, etc.) are compositions — they may not need individual test documentation since they compose components that already have it. Evaluate on a case-by-case basis.

---

## Implementation Steps (per component)

### Step 1: Read the component source

Identify all `propagateTestid()` calls and ARIA roles:

```bash
grep -n "propagateTestid\|role=" packages/components/src/components/<Name>/<Name>.tsx
```

### Step 2: Update `meta/index.tsx`

```tsx
import type { TestComponentMeta } from '@helpers/meta/types';

export const testMeta: TestComponentMeta[] = [
  {
    part: 'main',
    description: 'The root element',
    query: <code>getByRole('...')</code>,  // if applicable
    testId: '<component-name>',
  },
  // ... sub-parts from propagateTestid calls
];

export default {
  heading: '...',
  description: '...',
  tags: [...],
  testMeta,
  Thumbnail: lazy(() => import('./Thumbnail')),
} satisfies ComponentMeta;
```

### Step 3: Wire up in stories

Add to the meta/default export in `<Component>.stories.tsx`:

```tsx
parameters: {
  docs: {
    description: { component: componentMeta.description },
  },
  idsConfig: {
    testMeta: componentMeta.testMeta,
  },
},
```

### Step 4: Remove old `testIds` export (Phase 1 only)

Remove the `testIds` named export and `TestId` import if no longer used.

### Step 5: Verify in Storybook

Navigate to the component's docs page and confirm the "Testing" tab appears with the correct table.

---

## Verification

For each component:

1. [x] `testMeta` is defined in `meta/index.tsx`
2. [x] `testMeta` is included in the default export
3. [x] Stories file passes `testMeta` via `idsConfig` parameter
4. [x] "Testing" tab appears in Storybook docs page
5. [x] Table shows correct parts, descriptions, roles, and test IDs
6. [x] Old `testIds` export removed (if applicable)
7. [x] TypeScript compiles with no errors

---

## Phase 4: Translate `testMeta` to `.ai/` — Done

Built in `scripts/translate/components.ts` (`renderTestMetaFromArray`):

1. Imports `testMeta` from each component's `meta/index.tsx`
2. Renders a table (Part, Description, Recommended Query, Test ID)
3. Writes it as `#### Test selectors` under `### Testing` in the generated
   `.ai/` markdown

The table is generated into `.ai/` only. Guidelines MDX is not rewritten, so
there are no `AUTO-GENERATED` markers; the guidelines site shows hand-authored
testing prose.

### Why not `derive-ai-docs.ts`?

`derive-ai-docs.ts` was deleted in 910f686a; its logic was absorbed into
`translate.ts`.

### Serialization note

The `query` field in `testMeta` is `ReactNode` (for Storybook JSX rendering). When translating
to markdown for guidelines/`.ai/`, serialize it to plain text:

- `<code>getByRole('dialog')</code>` → `` `getByRole('dialog')` ``
- `<>...</>` fragments → concatenate text content

---

## Notes

- The `TestComponentMeta` type supports `query` as `ReactNode`, allowing JSX like `<code>getByRole('dialog')</code>` — use this for all components with meaningful ARIA roles
- For layout components (Col, Row, Stack, Inline, Container, Hide) that only pass through `data-testid` to the root, a single "main" entry is sufficient
- The `testId` field should show the full test ID pattern (e.g. `'modal__heading'`), not just the suffix — this is what consumers will use in `getByTestId()`
- Components that don't use `propagateTestid` at all (just pass through `data-testid`) should still get a "main" entry documenting the root element
- The `query` field in `testMeta` is `ReactNode` (for Storybook rendering) — when translating to markdown for guidelines/`.ai/`, serialize it to plain text (strip JSX tags, keep code backticks)
