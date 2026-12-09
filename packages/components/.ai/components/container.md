# Container

> Provides a max-width wrapper to constrain content within a page layout.

## Import

```tsx
import { IressContainer } from '@iress-oss/ids-components';
```

- [Storybook](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-container--docs)
- [Source](https://github.com/iress/design-system/tree/main/packages/components/src/components/Container)
- [Report issue](https://github.com/iress/design-system/issues/new?template=bug_report.md&labels=container&title=[Container]+Bug:+)
- [Request feature](https://github.com/iress/design-system/issues/new?template=feature_request.md&labels=container,enhancement&title=[Container]+Feature:+)

## Props

> Required props are **bold**.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| children | `ReactNode` | — | Content to be contained, usually used with `IressRow` and `IressCol`. |
| fluid | `boolean` | — | Container stretches to fill the width of the browser window if true. |
| data-testid | `string` | — | The data-testid attribute is used to target elements in automated tests if no identifier is available. In some components it is propagated to child elements.  Notes: - Please use this prop sparingly and only when no other identifier is available, as per the guiding principles of Testing Library. - Only use this prop for your tests @see https://testing-library.com/docs/queries/bytestid |

📄 [Full type definition](../../dist/components/Container/Container.d.ts)

Also accepts all [styling props](../styling-props/overview.md) ([type definition](../../dist/interfaces.d.ts), [token values](../tokens/tokens-reference.md)).

IressContainer provides a means to center and horizontally pad your site's contents.

```tsx
<IressContainer>
  <p>
    IressContainer improves the scannability and visual hierarchy of a user
    interface by snapping the layout to fixed max widths at different
    breakpoints.
  </p>
  <p>Try resizing the screen to see the difference.</p>
</IressContainer>;
```

## Design

### When to use

- **Page wrapper**: Centre content and apply consistent horizontal padding
- **Max-width constraint**: Prevent content from stretching too wide on large screens

### When not to use

- **Full-bleed layouts** — set `fluid` or use no container at all
- **Component-level spacing** — use [Stack](../components/stack.md) or [Inline](../components/inline.md)

### Related patterns

- [Row](../components/row.md) + [Col](../components/col.md) — grid layout within a container
- [Stack](../components/stack.md) — vertical spacing between sections

## Develop

### Quick Start

```tsx
import { IressContainer } from '@iress-oss/ids-components';

<IressContainer>
  <p>Centred content</p>
</IressContainer>;
```

[View all props](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-container--docs#api-props)

### Usage

The `IressContainer` snaps to fixed max widths at different breakpoints:

| Breakpoint | Screen widths | Container max width |
|------------|---------------|---------------------|
| `xs` | 0 - 575px | 100% |
| `sm` | 576px - 767px | 100% |
| `md` | 768px - 1023px | 100% |
| `lg` | 1024px - 1279px | 100% |
| `xl` | 1280px - 1599px | 1440px |
| `xxl` | 1600px and above | 1690px |

#### Fluid

If you want the `IressContainer` to fill its containing element, you can set the `fluid` prop. Resize the example below to see how the IressContainer is 100% for all screen sizes.

```tsx
<IressContainer fluid />;
```

### Testing

`IressContainer` is a layout primitive with no semantic role. Target its
children directly or use a `data-testid`:

```tsx
const container = screen.getByTestId('my-container');
```


#### Test selectors

| Part | Description | Recommended Query | Test ID |
|------|-------------|-------------------|---------|
| main | The root element of the container | — | `container` |

---

### Storybook

[View in Storybook](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-container--docs)

## Specifications

### Behaviour

Centres content with horizontal padding. Snaps to fixed max-widths at each breakpoint unless `fluid` is set.

| Breakpoint | Screen widths | Media query | Container max width | Margin |
|------------|---------------|-------------|---------------------|--------|
| `xs` | 0 - 575px | `(min-width: 0) and (max-width: 575px)` | 100% | `spacing.4` |
| `sm` | 576px - 767px | `(min-width: 576px) and (max-width: 767px)` | 100% | `spacing.4` |
| `md` | 768px - 1023px | `(min-width: 768px) and (max-width: 1023px)` | 100% | `spacing.6` |
| `lg` | 1024px - 1279px | `(min-width: 1024px) and (max-width: 1279px)` | 100% | `spacing.6` |
| `xl` | 1280px - 1599px | `(min-width: 1280px) and (max-width: 1599px)` | 1440px | `spacing.6` |
| `xxl` | 1600px and above | `(min-width: 1600px)` | 1690px | `spacing.6` |