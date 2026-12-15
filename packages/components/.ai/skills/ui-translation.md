# Skill: UI Translation

## Purpose

Translate natural language UI descriptions into IDS (Iress Design System) component implementations using `@iress-oss/ids-components` and `@iress-oss/ids-tokens`.

## Translation Workflow

1. **Identify the UI elements** — Break the description into components: actions (buttons), inputs (fields), layout (stacks, grids), content (text, cards), overlays (modals, slideouts), navigation
2. **Map to IDS components** — Use the component mapping to find the right IDS component for each element

# IDS Component Mapping

## Actions

| Description                                                                     | IDS Component                               | Example                                                                                                                                                                       |
| ------------------------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Submit / primary action button                                                  | `IressButton mode="primary"`                | `<IressButton mode="primary">Submit</IressButton>`                                                                                                                            |
| Cancel / secondary action button                                                | `IressButton mode="secondary"`              | `<IressButton mode="secondary">Cancel</IressButton>`                                                                                                                          |
| Less prominent action                                                           | `IressButton mode="tertiary"`               | `<IressButton mode="tertiary">Details</IressButton>`                                                                                                                          |
| Icon-only action                                                                | `IressButton icon="edit" mode="muted"`      | `<IressButton mode="muted" icon="edit">Edit</IressButton>`                                                                                                                    |
| Danger / delete action                                                          | `IressButton status="danger"`               | `<IressButton mode="primary" status="danger">Delete</IressButton>`                                                                                                            |
| Link in text                                                                    | `IressLink`                                 | `<IressLink href="/about">About</IressLink>`                                                                                                                                  |
| Segmented control / view switcher (mutually exclusive views, e.g. List / Board) | `IressButtonGroup compact` + `IressButton`s | `<IressButtonGroup compact label="View" defaultSelected="list"><IressButton value="list">List</IressButton><IressButton value="board">Board</IressButton></IressButtonGroup>` |
| Dropdown/context menu trigger                                                   | `IressDropdownMenu`                         | See patterns docs                                                                                                                                                             |

## Form Inputs

| Description                       | IDS Component                       | Example                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Labelled text input               | `IressField` + `IressInput`         | See Form example below                                                                                                                                                                                                                                                                                                                                                        |
| Select dropdown (static or async) | `IressField` + `IressSelect`        | `<IressField label="Country"><IressSelect>...</IressSelect></IressField>` — supports static options and async loading via an `options` function. For async search field constraints or annotations, prefer `searchInputProps` (`className`, `data-testid`, `inputMode`, `maxLength`, `minLength`, `pattern`, `spellCheck`) instead of rebuilding the UI with `renderOptions`. |
| Freetext input with suggestions   | `IressField` + `IressAutocomplete`  | `<IressField label="Search"><IressAutocomplete /></IressField>` — allows any text input; suggestions are optional                                                                                                                                                                                                                                                             |
| Currency input                    | `IressField` + `IressInputCurrency` | `<IressField label="Amount"><IressInputCurrency /></IressField>`                                                                                                                                                                                                                                                                                                              |
| Checkbox                          | `IressCheckbox`                     | `<IressCheckbox value="agree">I agree</IressCheckbox>`                                                                                                                                                                                                                                                                                                                        |
| Checkbox group                    | `IressCheckboxGroup`                | `<IressField label="Options"><IressCheckboxGroup name="opts"><IressCheckbox value="a">A</IressCheckbox><IressCheckbox value="b">B</IressCheckbox></IressCheckboxGroup></IressField>`                                                                                                                                                                                          |
| Radio buttons                     | `IressRadioGroup` + `IressRadio`    | `<IressField label="Choice"><IressRadioGroup><IressRadio value="yes">Yes</IressRadio><IressRadio value="no">No</IressRadio></IressRadioGroup></IressField>`                                                                                                                                                                                                                   |
| Toggle switch                     | `IressToggle`                       | `<IressToggle>Enable</IressToggle>`                                                                                                                                                                                                                                                                                                                                           |
| Slider / range                    | `IressSlider`                       | `<IressSlider min={0} max={100} />`                                                                                                                                                                                                                                                                                                                                           |
| Read-only display                 | `IressReadonly`                     | `<IressReadonly label="Status" value="Active" />` — supports `actions` prop for inline action buttons (e.g. edit toggle). Use `variant="locked"` when the value is read-only due to permissions                                                                                                                                                                               |

### Select vs Autocomplete Decision Guide

- **Need to restrict to valid options?** → `IressSelect` — supports static options and async loading via an `options` function. For async selects, `searchInputProps` is only for safe passive search-input attributes; `IressSelect` still controls query state, placeholder text, and accessibility labels. Use this for most selection use cases. Always read the component doc to understand filtering behaviour for your use case.
- **Need freetext with optional suggestions?** → `IressAutocomplete` — allows any text input; suggestions are offered but not enforced.

## Layout

| Description                                  | IDS Component                                        | Example                                                                                                                   |
| -------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Vertical stack (items stacked top-to-bottom) | `IressStack`                                         | `<IressStack gap="md">...</IressStack>`                                                                                   |
| Horizontal row (items side-by-side)          | `IressInline`                                        | `<IressInline gap="sm">...</IressInline>`                                                                                 |
| Grid columns                                 | `IressRow` + `IressCol`                              | `<IressRow><IressCol span={{ xs: 12, md: 6 }}>...</IressCol><IressCol span={{ xs: 12, md: 6 }}>...</IressCol></IressRow>` |
| Container with max-width                     | `IressContainer`                                     | `<IressContainer>...</IressContainer>`                                                                                    |
| Divider / separator                          | `IressDivider`                                       | `<IressDivider />`                                                                                                        |
| Responsive visibility                        | `hideFrom`/`hideBelow` props or `useBreakpoint` hook | `<IressText hideBelow="md">Desktop only</IressText>`                                                                      |

## Content & Display

| Description          | IDS Component               | Example                                                                                                                                                                                    |
| -------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Text / paragraph     | `IressText`                 | `<IressText>Body text</IressText>`                                                                                                                                                         |
| Heading              | `IressText element="h2"`    | `<IressText element="h2">Heading</IressText>`                                                                                                                                              |
| Card / panel         | `IressCard` or `IressPanel` | `<IressCard heading={<h3>Title</h3>}>Content</IressCard>`                                                                                                                                  |
| Alert / notification | `IressAlert`                | `<IressAlert status="success">Saved!</IressAlert>`                                                                                                                                         |
| Loading spinner      | `IressSpinner`              | `<IressSpinner />`                                                                                                                                                                         |
| Skeleton loader      | `IressSkeleton`             | `<IressSkeleton height="20px" width="200px" />`                                                                                                                                            |
| Progress bar         | `IressProgress`             | `<IressProgress value={75} max={100} />`                                                                                                                                                   |
| Image                | `IressImage`                | `<IressImage src="..." alt="..." />`                                                                                                                                                       |
| Icon                 | `IressIcon`                 | `<IressIcon name="settings" />`                                                                                                                                                            |
| Tag / badge          | `IressTag`                  | `<IressTag>New</IressTag>`; use `bordered` for visible-border style; use `element="button"` for clickable tag, `element="a"` for link tag; `onClick` alone also auto-renders as `<button>` |
| Pill                 | `IressPill`                 | `<IressPill>Category</IressPill>`                                                                                                                                                          |
| Avatar               | `IressAvatar`               | `<IressAvatar aria-label="Jane Doe" mode={10}>JD</IressAvatar>`; use `badge` for status indicators, `type` for secondary icons                                                             |
| Avatar group         | `IressAvatarGroup`          | `<IressAvatarGroup compact max={3}><IressAvatar>...</IressAvatar></IressAvatarGroup>`; stacks avatars with overlap and overflow                                                            |
| Tooltip              | `IressTooltip`              | `<IressTooltip content="Help text"><IressButton>Hover me</IressButton></IressTooltip>`                                                                                                     |

## Overlays & Navigation

| Description                           | IDS Component                 | Example                                                                   |
| ------------------------------------- | ----------------------------- | ------------------------------------------------------------------------- |
| Modal / dialog                        | `IressModal`                  | See Modal docs                                                            |
| Status modal (danger/success/warning) | `IressModal status="danger"`  | Use `actions` prop for buttons; size restricted to `sm`/`md`              |
| Slideout / drawer                     | `IressSlideout`               | See Slideout docs                                                         |
| Popover                               | `IressPopover`                | See Popover docs                                                          |
| Menu                                  | `IressMenu` + `IressMenuItem` | See Menu docs                                                             |
| Tab navigation                        | `IressTabSet` + `IressTab`    | `<IressTabSet><IressTab label="Tab 1">Content 1</IressTab></IressTabSet>` |
| Skip link (a11y)                      | `IressSkipLink`               | `<IressSkipLink href="#main">Skip to content</IressSkipLink>`             |
| Side navigation                       | `IressSideNav`                | See SideNav pattern docs                                                  |
| Breadcrumbs                           | `IressBreadcrumbs`            | See Breadcrumbs pattern docs                                              |

## Tables

| Description | IDS Component | Example                                                                                                      |
| ----------- | ------------- | ------------------------------------------------------------------------------------------------------------ |
| Data table  | `IressTable`  | `<IressTable caption="Users" rows={users} columns={columns} />` — data-driven via `rows` and `columns` props |
3. **Verify component capabilities** — Before recommending a component, read its `.ai/components/<name>.md` doc (in `node_modules/@iress-oss/ids-components/.ai/components/`) to verify it supports the required features (async, filtering, validation, etc.)
4. **Apply layout** — Wrap elements in `IressStack` (vertical), `IressInline` (horizontal), or `IressRow`/`IressCol` (grid) only when needed. Check whether the parent component already provides layout (e.g. card footer, modal actions, button group) before adding wrappers. Never wrap a single child in a layout component. Always make grids responsive with `span={{ xs: 12, md: ... }}`
5. **Add responsive behaviour** — Even if the description only mentions desktop, stack columns on mobile and relocate secondary content to `IressSlideout` or collapsible sections
6. **Apply styling** — Use styling props for spacing, colour, and typography. Spacing tokens must include the category prefix: `gap="spacing.4"`, `p="spacing.6"`. Alias tokens (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`) are also valid. Never use bare numbers like `gap="4"`.

# Styling Props (IressCSSProps)

Most IDS components accept styling props for layout adjustments:

| Prop           | Purpose                         | Values                                                                                                                                                                                                                                                                                                 |
| -------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `alignSelf`    | Override flex alignment         | `"start"`, `"end"`, `"center"`, `"stretch"`                                                                                                                                                                                                                                                            |
| `bg`           | Background colour               | Colour tokens: `"colour.primary.fill"`, `"colour.neutral.20"`, `"alt"`, etc.                                                                                                                                                                                                                           |
| `borderRadius` | Border radius                   | Radius tokens: `"radius.0"` – `"radius.4"`, `"none"`                                                                                                                                                                                                                                                   |
| `color`        | Text colour                     | Colour tokens: `"colour.neutral.80"`, `"colour.primary.text"`, etc.                                                                                                                                                                                                                                    |
| `flex`         | Flex grow                       | `"1"` only                                                                                                                                                                                                                                                                                             |
| `focusable`    | Apply focus ring                | `"true"`, `"within"`, `"within:inset"`, `"inset"`, `"has-button"`, `"has-input"`, `"has-switch"`, `"label-after"`, `"expander-activator"`, `"select-activator"`, `"slider"`, `"group"`                                                                                                                 |
| `hideFrom`     | Hide from breakpoint up         | `true`, or breakpoints: `"sm"`, `"md"`, `"lg"`, `"xl"`                                                                                                                                                                                                                                                 |
| `hideBelow`    | Hide below breakpoint           | Breakpoints: `"sm"`, `"md"`, `"lg"`, `"xl"`                                                                                                                                                                                                                                                            |
| `maxWidth`     | Max width                       | Size tokens: `"container.sm"`, `"container.md"`, etc.                                                                                                                                                                                                                                                  |
| `m`            | Margin (all sides)              | Spacing tokens: `"xs"` – `"xl"`, `"spacing.1"` – `"spacing.10"`, `"auto"`, negatives (responsive)                                                                                                                                                                                                      |
| `mx`           | Margin horizontal               | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `my`           | Margin vertical                 | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `mt`           | Margin top                      | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `mr`           | Margin right                    | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `mb`           | Margin bottom                   | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `ml`           | Margin left                     | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `noGutter`     | Remove last-child bottom margin | `true` / `false`                                                                                                                                                                                                                                                                                       |
| `p`            | Padding (all sides)             | Spacing tokens: `"xs"` – `"xl"`, `"spacing.1"` – `"spacing.10"` (responsive)                                                                                                                                                                                                                           |
| `px`           | Padding horizontal              | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `py`           | Padding vertical                | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `pt`           | Padding top                     | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `pr`           | Padding right                   | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `pb`           | Padding bottom                  | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `pl`           | Padding left                    | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `scrollable`   | Enable overflow scrolling       | `true`, `"x"`, `"y"`                                                                                                                                                                                                                                                                                   |
| `srOnly`       | Screen-reader only              | `true` / `false` (responsive)                                                                                                                                                                                                                                                                          |
| `stretch`      | Fill parent height              | `true` / `false`                                                                                                                                                                                                                                                                                       |
| `textAlign`    | Text alignment                  | `"left"`, `"right"`, `"center"`, `"justify"`, `"inherit"`                                                                                                                                                                                                                                              |
| `textStyle`    | Typography style override       | `"typography.body.sm"`, `"typography.body.md"`, `"typography.heading.1"` – `"typography.heading.5"`, `"typography.code"`. **Only use when intentionally overriding the component's default typography. Avoid specifying `textStyle` when the default styling already matches the desired appearance.** |
| `width`        | Element width                   | Size tokens: `"input.2"` – `"input.16"`, `"3/12"` – `"12/12"` (grid), `"auto"` (responsive)                                                                                                                                                                                                            |
7. **Verify output** — Check that all imports resolve, no raw HTML is used where IDS components exist, grid layouts use responsive `span` values, and no common anti-patterns are present (disabled buttons, slot attributes, redundant textStyle)

## Disabled Button Guidance

Do not introduce `disabled` on `IressButton` as the default solution. When a user
requests a disabled button, warn that it does not explain why the action is
unavailable or how to proceed, and link to the
[IDS best practices and alternatives to disabled buttons](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-button--docs#avoid-using-disabled).
Recommend validation on submit for incomplete forms, `loading` for actions in
progress, and visible guidance for missing permissions or prerequisites.
Keep primary submit buttons enabled on long or complex forms, validate on
submit, and help users locate errors. If the user still requires `disabled`,
include persistent text adjacent to the button explaining why and what to do
next, associated using `aria-describedby`; do not silently generate a disabled
button or rely on a tooltip alone.

The default IDS button uses `aria-disabled` and remains keyboard-focusable;
do not describe it as a native disabled button or switch it to native `disabled`.
Activation and `onClick` are blocked, so do not attach an explanatory toast to a
disabled button. Keep it enabled if clicking should provide feedback, and prefer
persistent inline guidance for unavailable actions.

## Setup

```bash
npm install @iress-oss/ids-components
# If using tokens directly:
npm install @iress-oss/ids-tokens
```

```tsx
import '@iress-oss/ids-components/dist/style.css'; // Required — component styles
import '@iress-oss/ids-tokens/build/css-vars.css'; // Required if using tokens directly
import {
  IressProvider,
  IressButton,
  IressInput,
  IressField,
  IressStack,
  IressInline,
  IressText,
  IressCard,
  // ... import what you need
} from '@iress-oss/ids-components';

// Wrap your app in IressProvider (handles fonts + CSS variables)
function App() {
  return <IressProvider>{/* your UI */}</IressProvider>;
}
```

## Documentation & Verification

Before using any component, verify it exists and check its props:

1. **Discovery** — Read `node_modules/@iress-oss/ids-components/llms.txt` for the full list of available components and their doc paths
2. **Usage docs** — Read `node_modules/@iress-oss/ids-components/.ai/components/<name>.md` for props, examples, and design guidance
3. **Type verification** — Read `node_modules/@iress-oss/ids-components/dist/components/<Name>/<Name>.d.ts` to confirm a prop exists before using it
4. **Token docs** — Read `node_modules/@iress-oss/ids-tokens/llms.txt` for available tokens

**Never assume props exist.** Always verify against the installed `.d.ts` types. If a prop isn't in the type definition, it doesn't exist.

## Component Mapping

When you need to find the right IDS component for a UI element, read references/component-mapping.md for the full description → IDS component mapping tables (actions, form inputs, layout, content, overlays, navigation, tables).

# IDS Component Mapping

## Actions

| Description                                                                     | IDS Component                               | Example                                                                                                                                                                       |
| ------------------------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Submit / primary action button                                                  | `IressButton mode="primary"`                | `<IressButton mode="primary">Submit</IressButton>`                                                                                                                            |
| Cancel / secondary action button                                                | `IressButton mode="secondary"`              | `<IressButton mode="secondary">Cancel</IressButton>`                                                                                                                          |
| Less prominent action                                                           | `IressButton mode="tertiary"`               | `<IressButton mode="tertiary">Details</IressButton>`                                                                                                                          |
| Icon-only action                                                                | `IressButton icon="edit" mode="muted"`      | `<IressButton mode="muted" icon="edit">Edit</IressButton>`                                                                                                                    |
| Danger / delete action                                                          | `IressButton status="danger"`               | `<IressButton mode="primary" status="danger">Delete</IressButton>`                                                                                                            |
| Link in text                                                                    | `IressLink`                                 | `<IressLink href="/about">About</IressLink>`                                                                                                                                  |
| Segmented control / view switcher (mutually exclusive views, e.g. List / Board) | `IressButtonGroup compact` + `IressButton`s | `<IressButtonGroup compact label="View" defaultSelected="list"><IressButton value="list">List</IressButton><IressButton value="board">Board</IressButton></IressButtonGroup>` |
| Dropdown/context menu trigger                                                   | `IressDropdownMenu`                         | See patterns docs                                                                                                                                                             |

## Form Inputs

| Description                       | IDS Component                       | Example                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Labelled text input               | `IressField` + `IressInput`         | See Form example below                                                                                                                                                                                                                                                                                                                                                        |
| Select dropdown (static or async) | `IressField` + `IressSelect`        | `<IressField label="Country"><IressSelect>...</IressSelect></IressField>` — supports static options and async loading via an `options` function. For async search field constraints or annotations, prefer `searchInputProps` (`className`, `data-testid`, `inputMode`, `maxLength`, `minLength`, `pattern`, `spellCheck`) instead of rebuilding the UI with `renderOptions`. |
| Freetext input with suggestions   | `IressField` + `IressAutocomplete`  | `<IressField label="Search"><IressAutocomplete /></IressField>` — allows any text input; suggestions are optional                                                                                                                                                                                                                                                             |
| Currency input                    | `IressField` + `IressInputCurrency` | `<IressField label="Amount"><IressInputCurrency /></IressField>`                                                                                                                                                                                                                                                                                                              |
| Checkbox                          | `IressCheckbox`                     | `<IressCheckbox value="agree">I agree</IressCheckbox>`                                                                                                                                                                                                                                                                                                                        |
| Checkbox group                    | `IressCheckboxGroup`                | `<IressField label="Options"><IressCheckboxGroup name="opts"><IressCheckbox value="a">A</IressCheckbox><IressCheckbox value="b">B</IressCheckbox></IressCheckboxGroup></IressField>`                                                                                                                                                                                          |
| Radio buttons                     | `IressRadioGroup` + `IressRadio`    | `<IressField label="Choice"><IressRadioGroup><IressRadio value="yes">Yes</IressRadio><IressRadio value="no">No</IressRadio></IressRadioGroup></IressField>`                                                                                                                                                                                                                   |
| Toggle switch                     | `IressToggle`                       | `<IressToggle>Enable</IressToggle>`                                                                                                                                                                                                                                                                                                                                           |
| Slider / range                    | `IressSlider`                       | `<IressSlider min={0} max={100} />`                                                                                                                                                                                                                                                                                                                                           |
| Read-only display                 | `IressReadonly`                     | `<IressReadonly label="Status" value="Active" />` — supports `actions` prop for inline action buttons (e.g. edit toggle). Use `variant="locked"` when the value is read-only due to permissions                                                                                                                                                                               |

### Select vs Autocomplete Decision Guide

- **Need to restrict to valid options?** → `IressSelect` — supports static options and async loading via an `options` function. For async selects, `searchInputProps` is only for safe passive search-input attributes; `IressSelect` still controls query state, placeholder text, and accessibility labels. Use this for most selection use cases. Always read the component doc to understand filtering behaviour for your use case.
- **Need freetext with optional suggestions?** → `IressAutocomplete` — allows any text input; suggestions are offered but not enforced.

## Layout

| Description                                  | IDS Component                                        | Example                                                                                                                   |
| -------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Vertical stack (items stacked top-to-bottom) | `IressStack`                                         | `<IressStack gap="md">...</IressStack>`                                                                                   |
| Horizontal row (items side-by-side)          | `IressInline`                                        | `<IressInline gap="sm">...</IressInline>`                                                                                 |
| Grid columns                                 | `IressRow` + `IressCol`                              | `<IressRow><IressCol span={{ xs: 12, md: 6 }}>...</IressCol><IressCol span={{ xs: 12, md: 6 }}>...</IressCol></IressRow>` |
| Container with max-width                     | `IressContainer`                                     | `<IressContainer>...</IressContainer>`                                                                                    |
| Divider / separator                          | `IressDivider`                                       | `<IressDivider />`                                                                                                        |
| Responsive visibility                        | `hideFrom`/`hideBelow` props or `useBreakpoint` hook | `<IressText hideBelow="md">Desktop only</IressText>`                                                                      |

## Content & Display

| Description          | IDS Component               | Example                                                                                                                                                                                    |
| -------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Text / paragraph     | `IressText`                 | `<IressText>Body text</IressText>`                                                                                                                                                         |
| Heading              | `IressText element="h2"`    | `<IressText element="h2">Heading</IressText>`                                                                                                                                              |
| Card / panel         | `IressCard` or `IressPanel` | `<IressCard heading={<h3>Title</h3>}>Content</IressCard>`                                                                                                                                  |
| Alert / notification | `IressAlert`                | `<IressAlert status="success">Saved!</IressAlert>`                                                                                                                                         |
| Loading spinner      | `IressSpinner`              | `<IressSpinner />`                                                                                                                                                                         |
| Skeleton loader      | `IressSkeleton`             | `<IressSkeleton height="20px" width="200px" />`                                                                                                                                            |
| Progress bar         | `IressProgress`             | `<IressProgress value={75} max={100} />`                                                                                                                                                   |
| Image                | `IressImage`                | `<IressImage src="..." alt="..." />`                                                                                                                                                       |
| Icon                 | `IressIcon`                 | `<IressIcon name="settings" />`                                                                                                                                                            |
| Tag / badge          | `IressTag`                  | `<IressTag>New</IressTag>`; use `bordered` for visible-border style; use `element="button"` for clickable tag, `element="a"` for link tag; `onClick` alone also auto-renders as `<button>` |
| Pill                 | `IressPill`                 | `<IressPill>Category</IressPill>`                                                                                                                                                          |
| Avatar               | `IressAvatar`               | `<IressAvatar aria-label="Jane Doe" mode={10}>JD</IressAvatar>`; use `badge` for status indicators, `type` for secondary icons                                                             |
| Avatar group         | `IressAvatarGroup`          | `<IressAvatarGroup compact max={3}><IressAvatar>...</IressAvatar></IressAvatarGroup>`; stacks avatars with overlap and overflow                                                            |
| Tooltip              | `IressTooltip`              | `<IressTooltip content="Help text"><IressButton>Hover me</IressButton></IressTooltip>`                                                                                                     |

## Overlays & Navigation

| Description                           | IDS Component                 | Example                                                                   |
| ------------------------------------- | ----------------------------- | ------------------------------------------------------------------------- |
| Modal / dialog                        | `IressModal`                  | See Modal docs                                                            |
| Status modal (danger/success/warning) | `IressModal status="danger"`  | Use `actions` prop for buttons; size restricted to `sm`/`md`              |
| Slideout / drawer                     | `IressSlideout`               | See Slideout docs                                                         |
| Popover                               | `IressPopover`                | See Popover docs                                                          |
| Menu                                  | `IressMenu` + `IressMenuItem` | See Menu docs                                                             |
| Tab navigation                        | `IressTabSet` + `IressTab`    | `<IressTabSet><IressTab label="Tab 1">Content 1</IressTab></IressTabSet>` |
| Skip link (a11y)                      | `IressSkipLink`               | `<IressSkipLink href="#main">Skip to content</IressSkipLink>`             |
| Side navigation                       | `IressSideNav`                | See SideNav pattern docs                                                  |
| Breadcrumbs                           | `IressBreadcrumbs`            | See Breadcrumbs pattern docs                                              |

## Tables

| Description | IDS Component | Example                                                                                                      |
| ----------- | ------------- | ------------------------------------------------------------------------------------------------------------ |
| Data table  | `IressTable`  | `<IressTable caption="Users" rows={users} columns={columns} />` — data-driven via `rows` and `columns` props |

## Styling Props

When you need to apply spacing, colour, visibility, or typography props, read references/styling-props.md for the full `IressCSSProps` reference and accepted values.

# Styling Props (IressCSSProps)

Most IDS components accept styling props for layout adjustments:

| Prop           | Purpose                         | Values                                                                                                                                                                                                                                                                                                 |
| -------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `alignSelf`    | Override flex alignment         | `"start"`, `"end"`, `"center"`, `"stretch"`                                                                                                                                                                                                                                                            |
| `bg`           | Background colour               | Colour tokens: `"colour.primary.fill"`, `"colour.neutral.20"`, `"alt"`, etc.                                                                                                                                                                                                                           |
| `borderRadius` | Border radius                   | Radius tokens: `"radius.0"` – `"radius.4"`, `"none"`                                                                                                                                                                                                                                                   |
| `color`        | Text colour                     | Colour tokens: `"colour.neutral.80"`, `"colour.primary.text"`, etc.                                                                                                                                                                                                                                    |
| `flex`         | Flex grow                       | `"1"` only                                                                                                                                                                                                                                                                                             |
| `focusable`    | Apply focus ring                | `"true"`, `"within"`, `"within:inset"`, `"inset"`, `"has-button"`, `"has-input"`, `"has-switch"`, `"label-after"`, `"expander-activator"`, `"select-activator"`, `"slider"`, `"group"`                                                                                                                 |
| `hideFrom`     | Hide from breakpoint up         | `true`, or breakpoints: `"sm"`, `"md"`, `"lg"`, `"xl"`                                                                                                                                                                                                                                                 |
| `hideBelow`    | Hide below breakpoint           | Breakpoints: `"sm"`, `"md"`, `"lg"`, `"xl"`                                                                                                                                                                                                                                                            |
| `maxWidth`     | Max width                       | Size tokens: `"container.sm"`, `"container.md"`, etc.                                                                                                                                                                                                                                                  |
| `m`            | Margin (all sides)              | Spacing tokens: `"xs"` – `"xl"`, `"spacing.1"` – `"spacing.10"`, `"auto"`, negatives (responsive)                                                                                                                                                                                                      |
| `mx`           | Margin horizontal               | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `my`           | Margin vertical                 | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `mt`           | Margin top                      | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `mr`           | Margin right                    | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `mb`           | Margin bottom                   | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `ml`           | Margin left                     | Same as `m` (responsive)                                                                                                                                                                                                                                                                               |
| `noGutter`     | Remove last-child bottom margin | `true` / `false`                                                                                                                                                                                                                                                                                       |
| `p`            | Padding (all sides)             | Spacing tokens: `"xs"` – `"xl"`, `"spacing.1"` – `"spacing.10"` (responsive)                                                                                                                                                                                                                           |
| `px`           | Padding horizontal              | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `py`           | Padding vertical                | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `pt`           | Padding top                     | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `pr`           | Padding right                   | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `pb`           | Padding bottom                  | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `pl`           | Padding left                    | Same as `p` (responsive)                                                                                                                                                                                                                                                                               |
| `scrollable`   | Enable overflow scrolling       | `true`, `"x"`, `"y"`                                                                                                                                                                                                                                                                                   |
| `srOnly`       | Screen-reader only              | `true` / `false` (responsive)                                                                                                                                                                                                                                                                          |
| `stretch`      | Fill parent height              | `true` / `false`                                                                                                                                                                                                                                                                                       |
| `textAlign`    | Text alignment                  | `"left"`, `"right"`, `"center"`, `"justify"`, `"inherit"`                                                                                                                                                                                                                                              |
| `textStyle`    | Typography style override       | `"typography.body.sm"`, `"typography.body.md"`, `"typography.heading.1"` – `"typography.heading.5"`, `"typography.code"`. **Only use when intentionally overriding the component's default typography. Avoid specifying `textStyle` when the default styling already matches the desired appearance.** |
| `width`        | Element width                   | Size tokens: `"input.2"` – `"input.16"`, `"3/12"` – `"12/12"` (grid), `"auto"` (responsive)                                                                                                                                                                                                            |

## Analytics

When the user asks to track, tag or instrument an interaction, use the `analytics` prop, not a hand-written `data-analytics` attribute. It is supported on `IressButton` (and `IressCloseButton`), `IressLink`, `IressCard` (and `IressButtonCard`, `IressLinkCard`), `IressMenuItem`, `IressPanel` and `IressSkipLink`.

```tsx
<IressButton analytics={{ page: 'summary', action: 'save-draft' }}>
  Save draft
</IressButton>
// Renders data-analytics="summary-save-draft"
```

- The shape is `{ page, action, target? }`, and renders `page-action` or `page-action-target`. Use lowercase kebab-case names that describe what the person does, not the text on screen, and never include personal or client data.
- If `page` or `action` is empty, no attribute is rendered.
- An explicit `data-analytics` takes precedence over `analytics`. Only use it to keep a name that existing reports rely on.
- For other elements, build the same value with `getAnalyticsAttribute({ page, action, target })`.

Read `node_modules/@iress-oss/ids-components/.ai/foundations/analytics.md` for the naming guidance.

## Responsive Layout

**Always produce responsive output.** Even when the UI description only mentions a desktop layout, every translation should adapt to smaller screens. IDS uses a 12-column grid with 6 breakpoints (`xs`, `sm`, `md`, `lg`, `xl`, `xxl`).

### Responsive Design Principles

Apply these when translating any UI description:

1. **Identify the primary task** — What is the user trying to accomplish? The mobile layout should focus on this task and push everything else to secondary access points.
2. **Stack multi-column layouts** — Side-by-side columns should stack to full-width on mobile (`span={{ xs: 12, md: ... }}`).
3. **Relocate secondary content** — Move supplementary UI (filters, sidebars, metadata panels, secondary actions) into an `IressSlideout`, `IressModal`, or collapsible section on mobile.
4. **Simplify dense layouts** — For tables with many columns or multi-panel dashboards, hide non-essential columns with `hideBelow`, collapse sections, or switch to a card-based layout using `useBreakpoint`.
5. **Preserve all functionality** — Never remove features on mobile. Use `IressSlideout`, `IressModal`, expandable sections, or `IressTabSet` to keep functionality accessible without cluttering the view.

### Responsive Props

Many props accept a single value or an object keyed by breakpoint:

```tsx
// Full-width on mobile, half on medium+
<IressCol span={{ xs: 12, md: 6 }} />

// Tighter gap on mobile, larger on desktop
<IressRow gutter={{ xs: 'sm', md: 'lg' }} />
```

Props that support responsive values: `span`, `offset`, `gap`, `gutter`, `rowGap`, `p`, `px`, `py`, `m`, `mx`, `my`, `width`, and all directional margin/padding props.

### Responsive Visibility

Use `hideFrom`/`hideBelow` CSS props directly on any component:

```tsx
<IressButton hideBelow="md">Desktop action</IressButton>
<IressText hideFrom="lg">Mobile only text</IressText>
```

For conditional rendering based on breakpoint (e.g. rendering entirely different components), use the `useBreakpoint` hook:

```tsx
import { useBreakpoint } from '@iress-oss/ids-components';

function Navigation() {
  const { breakpoint } = useBreakpoint();
  const isMobile = breakpoint === 'xs' || breakpoint === 'sm';

  return isMobile ? <MobileNav /> : <DesktopNav />;
}
```

## Translation Examples

### "A login form with email and password fields and a submit button"

```tsx
import {
  IressButton,
  IressField,
  IressInput,
  IressStack,
} from '@iress-oss/ids-components';

function LoginForm() {
  return (
    <IressStack gap="md">
      <IressField label="Email" htmlFor="email" required>
        <IressInput id="email" type="email" placeholder="Enter your email" />
      </IressField>
      <IressField label="Password" htmlFor="password" required>
        <IressInput
          id="password"
          type="password"
          placeholder="Enter your password"
        />
      </IressField>
      <IressButton mode="primary" type="submit">
        Log in
      </IressButton>
    </IressStack>
  );
}
```

### "A card with a title, description, and two action buttons"

```tsx
import { IressCard, IressButton, IressInline } from '@iress-oss/ids-components';

function ActionCard() {
  return (
    <IressCard
      heading={<h3>Card Title</h3>}
      footer={
        <IressInline gap="sm">
          <IressButton mode="primary">Confirm</IressButton>
          <IressButton mode="secondary">Cancel</IressButton>
        </IressInline>
      }
    >
      This is the card description with supporting details.
    </IressCard>
  );
}
```

### "A settings page with a toggle, some checkboxes, and a save button"

```tsx
import {
  IressStack,
  IressToggle,
  IressCheckboxGroup,
  IressCheckbox,
  IressButton,
  IressText,
  IressDivider,
  IressField,
} from '@iress-oss/ids-components';

function SettingsPage() {
  return (
    <IressStack gap="lg">
      <IressText element="h2">Settings</IressText>
      <IressToggle>Enable notifications</IressToggle>
      <IressDivider />
      <IressField label="Notification types">
        <IressCheckboxGroup name="notification-types">
          <IressCheckbox value="email">Email</IressCheckbox>
          <IressCheckbox value="sms">SMS</IressCheckbox>
          <IressCheckbox value="push">Push</IressCheckbox>
        </IressCheckboxGroup>
      </IressField>
      <IressDivider />
      <IressButton mode="primary">Save settings</IressButton>
    </IressStack>
  );
}
```

### "A dashboard with a sidebar and main content area"

Note: even though the description doesn't mention mobile, the sidebar is secondary content — on mobile it should move into a slideout so the main content gets focus.

```tsx
import { useState } from 'react';
import {
  IressRow,
  IressCol,
  IressStack,
  IressText,
  IressCard,
  IressButton,
  IressSlideout,
  useBreakpoint,
} from '@iress-oss/ids-components';

function Dashboard() {
  const { breakpoint } = useBreakpoint();
  const isMobile = breakpoint === 'xs' || breakpoint === 'sm';
  const [navOpen, setNavOpen] = useState(false);

  const nav = (
    <IressCard heading={<h3>Navigation</h3>}>Menu items here</IressCard>
  );

  return isMobile ? (
    <IressStack gap="md">
      <IressButton
        mode="secondary"
        icon="menu"
        onClick={() => setNavOpen(true)}
      >
        Menu
      </IressButton>
      <IressCard>
        <IressText element="h2">Main Content</IressText>
      </IressCard>
      <IressSlideout
        heading="Navigation"
        show={navOpen}
        onShowChange={setNavOpen}
      >
        {nav}
      </IressSlideout>
    </IressStack>
  ) : (
    <IressRow gutter="lg">
      <IressCol span={3}>{nav}</IressCol>
      <IressCol span={9}>
        <IressCard>
          <IressText element="h2">Main Content</IressText>
        </IressCard>
      </IressCol>
    </IressRow>
  );
}
```

## Best Practices

1. **Minimise component nesting** — Use the fewest components possible to achieve the layout. Every wrapper component should earn its place. Before adding `IressInline` or `IressStack`, check whether the parent component already handles the layout (e.g. `IressCard` has `heading` and `footer` props; `IressModal` has `actions`; `IressButtonGroup` handles horizontal button layout). See the "Unnecessary layout wrappers" section in Common Mistakes below.
2. **Always wrap in IressProvider** — Required at the root of your app for fonts and CSS variables. `IressProvider` already includes `IressModalProvider`, `IressSlideoutProvider`, `IressToasterProvider`, `IressPopoverProvider`, and `IressIconProvider` — do not add these separately. If using `IressShadow`, no additional providers are needed as it includes `IressProvider` internally.
3. **Use IressField for all form inputs** — Provides consistent labels, hints, and validation display
4. **Use IressStack/IressInline only when needed** — Prefer these over custom CSS flex/grid, but don't add them when the parent already provides spacing or layout
5. **Use correct spacing token format** — Always prefix with the token category: `gap="spacing.4"`, `p="spacing.6"`. Alias tokens (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`) are also valid. Never use bare numbers like `gap="4"`.
6. **Use semantic button modes** — One `primary` per section, `secondary` for most actions
7. **Always include labels** — All form inputs need accessible labels via `IressField`
8. **Use status for feedback** — `IressAlert` for inline messages, `IressModal status="danger"` for confirmation dialogs, `status` prop on buttons for danger/success
9. **Prefer IDS components** — Use `IressText` instead of raw `<p>`, `IressButton` instead of `<button>`
10. **Native elements inside `IressText` are OK** — When rendering CMS content, markdown output, or other unstructured data sources, it is acceptable to nest native HTML elements (e.g. `<p>`, `<strong>`, `<a>`, `<ul>`) inside `IressText`. This lets `IressText` provide consistent typography while allowing flexible inner content structure.
11. **Always make grid layouts responsive** — When using `IressRow`/`IressCol`, use responsive `span` values (e.g. `span={{ xs: 12, md: 6 }}`) so columns stack on mobile instead of overflowing
12. **Check the component docs** — Read the specific component doc for detailed props and patterns (`node_modules/@iress-oss/ids-components/.ai/components/`)

## Common Mistakes

### Unnecessary layout wrappers

The most common mistake is wrapping children in `IressInline` or `IressStack` when it adds no value. Every wrapper must serve a purpose — if removing it produces the same result, remove it.

```tsx
// ❌ Unnecessary nesting — IressStack wrapping a single child
<IressStack gap="md">
  <IressInline gap="sm">
    <IressButton mode="primary">Save</IressButton>
    <IressButton mode="secondary">Cancel</IressButton>
  </IressInline>
</IressStack>

// ✅ Single group of buttons only needs IressInline
<IressInline gap="sm">
  <IressButton mode="primary">Save</IressButton>
  <IressButton mode="secondary">Cancel</IressButton>
</IressInline>
```

```tsx
// ❌ Wrapping content that's already a single block
<IressStack gap="md">
  <IressText element="h2">Title</IressText>
</IressStack>

// ✅ No wrapper needed for a single element
<IressText element="h2">Title</IressText>
```

**When to use layout wrappers:**

- `IressStack` — when you have 2+ block-level siblings that need vertical spacing between them
- `IressInline` — when you have 2+ elements that need to sit side-by-side (e.g. buttons in a card `footer`, action bars)

**When NOT to use them:**

- The parent component already handles layout (modal `actions` prop, button group)
- There's only one child — a wrapper around a single child adds nothing
- You're nesting `IressInline` inside `IressInline` or `IressStack` inside `IressStack` without changing gap/alignment — flatten instead

### Other common anti-patterns

For the full list of common anti-patterns (disabled buttons, redundant textStyle, legacy slot attributes, raw HTML, hardcoded values), read the Common Mistakes guide at `node_modules/@iress-oss/ids-components/.ai/guides/foundations-common-mistakes.md` (requires `@iress-oss/ids-components` to be installed).
