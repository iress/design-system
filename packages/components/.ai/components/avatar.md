# Avatar

> Avatars display user identity in a circular frame, with optional badge and type indicators.

## Import

```tsx
import { IressAvatar, IressAvatarGroup } from '@iress-oss/ids-components';
```

- [Storybook](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-avatar--docs)
- [Source](https://github.com/iress/design-system/tree/main/packages/components/src/components/Avatar)
- [Report issue](https://github.com/iress/design-system/issues/new?template=bug_report.md&labels=avatar&title=[Avatar]+Bug:+)
- [Request feature](https://github.com/iress/design-system/issues/new?template=feature_request.md&labels=avatar,enhancement&title=[Avatar]+Feature:+)

## Props

> Required props are **bold**.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| badge | [MaterialSymbol](https://fonts.google.com/icons?icon.set=Material+Symbols) | `false` | Badge indicator at the top-right of the avatar. Pass an object with `icon` and optional `color`, or `false` to hide. |
| children | `ReactNode` | — | Content to display inside the avatar (e.g. initials text, an icon, or an image). |
| compact | `boolean` | `false` | Renders a smaller avatar, designed for stacking with negative margin. |
| mode | `AvatarMode` | — | Colour mode from the data palette (10-90) or system status colours (danger, info, success, warning). Controls the avatar's background and text colour. |
| tooltip | `[IressAvatarTooltip](../../dist/components/Avatar/Avatar.d.ts)` | — | Tooltip shown on hover. Displays the name prominently with optional metadata (badge and type) in muted text separated by a dot. |
| type | ... 3931 more ... , `10k` , `10mp` , `11mp` , `123` , `360` , `height` , `key` , `security` , `style` , `title` , `translate` , `user-circle`; }, { ariaLabel: string; filled?: boolean; icon: `function` , false  | `false` | Secondary circle at the bottom-right. Pass an icon `ReactNode` to display, or `false`/`undefined` to hide. |
| data-testid | `string` | — | The data-testid attribute is used to target elements in automated tests if no identifier is available. In some components it is propagated to child elements.  Notes: - Please use this prop sparingly and only when no other identifier is available, as per the guiding principles of Testing Library. - Only use this prop for your tests @see https://testing-library.com/docs/queries/bytestid |

📄 [Full type definition](../../dist/components/Avatar/Avatar.d.ts)

Also accepts all [styling props](../styling-props/overview.md) ([type definition](../../dist/interfaces.d.ts), [token values](../tokens/tokens-reference.md)).

Avatars display user identity in a circular frame, with optional badge and type
indicators.

```tsx
<IressAvatar>BC</IressAvatar>;
```

## Design

### When to use

Use avatars to **represent users or entities** in your interface:

- **Profile identity**: Display a user's initials, icon or image
- **Ownership**: Show who an item is assigned to or owned by
- **Shared entities**: Indicate shared or joint entities with the `type` icon
- **Multiple users**: Stack several users with `IressAvatarGroup`

### Content guidelines

- **Accessible name**: Set `aria-label` to the person's full name when the
  initials alone do not identify them
- **Badge and type**: Give every badge and type icon an `ariaLabel` that
  explains what it means, such as "Featured" or "Group"

### Related patterns

- [Tooltip](../components/tooltip.md) — the `rich` variant is used by the avatar
  `tooltip` prop
- [Icon](../components/icon.md) — for the icon names used in `badge` and `type`

## Develop

### Quick Start

```tsx
import { IressAvatar, IressAvatarGroup } from '@iress-oss/ids-components';

<IressAvatar aria-label="Baron-Cohen, Sacha">BC</IressAvatar>;

<IressAvatarGroup>
  <IressAvatar aria-label="Baron-Cohen, Sacha">BC</IressAvatar>
  <IressAvatar aria-label="M. Thompson">MT</IressAvatar>
</IressAvatarGroup>;
```

[View all props](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-avatar--docs#api-props)

### Usage

#### Badge

Pass a `badge` object with an `icon` name, an `ariaLabel` and an optional `mode`
colour to show an indicator at the top-right.

```tsx
<IressAvatar>BC</IressAvatar>;
```

#### Badge with colour

The badge `mode` accepts any value from the data palette (10-90) or system
status spectrum (`danger`, `info`, `success`, `warning`).

```tsx
<IressAvatar>BC</IressAvatar>;
```

#### Type

Pass a `type` object with an `icon` name to display a secondary circle at the
bottom-right, useful for indicating shared entities or roles.

```tsx
<IressAvatar>J&C</IressAvatar>;
```

#### Mode

The `mode` prop controls the avatar's background and text colour using the data
palette (10-90) or system status colours.

```tsx
<IressInline gap="xs">
  <IressAvatar mode={10}>10</IressAvatar>
  <IressAvatar mode={20}>20</IressAvatar>
  <IressAvatar mode={30}>30</IressAvatar>
  <IressAvatar mode={40}>40</IressAvatar>
  <IressAvatar mode={50}>
    <IressIcon name="star" filled aria-label="I am a star" />
  </IressAvatar>
</IressInline>;
```

#### Compact

Set `compact={true}` for a smaller avatar with a white stroke border, designed
for stacking.

```tsx
<IressAvatar>MT</IressAvatar>;
```

#### Tooltip

Pass a `tooltip` object to display a rich tooltip on hover. The tooltip shows
the user's name prominently and optional metadata (`badge`, `type`) in muted
text separated by a dot.

```tsx
<IressAvatar>JD</IressAvatar>;
```

### Avatar Group

Use `IressAvatarGroup` to stack multiple avatars with proper overlap and
z-ordering. The first avatar appears in the foreground.

```tsx
<IressAvatarGroup compact>
  <IressAvatar mode={30}>MT</IressAvatar>
  <IressAvatar mode={20}>HM</IressAvatar>
  <IressAvatar mode={50}>TL</IressAvatar>
</IressAvatarGroup>;
```

#### Max avatars

Set `max` to limit visible avatars. An overflow indicator shows the remaining
count.

```tsx
<IressAvatarGroup compact max={3}>
  <IressAvatar mode={30}>MT</IressAvatar>
  <IressAvatar mode={20}>HM</IressAvatar>
  <IressAvatar mode={50}>TL</IressAvatar>
  <IressAvatar mode={10}>JD</IressAvatar>
  <IressAvatar mode={40}>AB</IressAvatar>
</IressAvatarGroup>;
```

#### Custom overflow label

Pass a render prop to `overflowLabel` for full control over the overflow
indicator.

```tsx
import { IressAvatar, IressAvatarGroup } from '@iress-oss/ids-components';

export function AvatarGroupCustomOverflowLabel() {
  return (
    <IressAvatarGroup
      compact
      max={2}
      overflowLabel={(count) => `+${count} awesome users`}
    >
      <IressAvatar mode={30}>MT</IressAvatar>
      <IressAvatar mode={20}>HM</IressAvatar>
      <IressAvatar mode={50}>TL</IressAvatar>
      <IressAvatar mode={10}>JD</IressAvatar>
    </IressAvatarGroup>
  );
}
```

### Testing

Query avatars by their accessible role and label:

```tsx
// Accessible name defaults to text content
// <IressAvatar>LS</IressAvatar>
const avatar = screen.getByRole('img', { name: 'LS' });

// Or use aria-label for a custom accessible name
// <IressAvatar aria-label="Luke Skywalker">LS</IressAvatar>
const avatar = screen.getByRole('img', { name: 'Luke Skywalker' });
```

[View test IDs](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-avatar--docs#testing)


#### Test selectors

| Part | Description | Recommended Query | Test ID |
|------|-------------|-------------------|---------|
| avatar | The avatar image, named by its initials or accessible label | getByRole('img', { name: /baron-cohen/i }) | `avatar` |

---

### Storybook

[View in Storybook](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-avatar--docs)