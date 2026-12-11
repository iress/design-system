# Readonly

> Displays a form value in a non-editable, read-only format.

## Import

```tsx
import { IressReadonly } from '@iress-oss/ids-components';
```

- [Storybook](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-readonly--docs)
- [Source](https://github.com/iress/design-system/tree/main/packages/components/src/components/Readonly)
- [Report issue](https://github.com/iress/design-system/issues/new?template=bug_report.md&labels=readonly&title=[Readonly]+Bug:+)
- [Request feature](https://github.com/iress/design-system/issues/new?template=feature_request.md&labels=readonly,enhancement&title=[Readonly]+Feature:+)

## Props

> Required props are **bold**.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| children | `ReactNode` | — | The formatted value. If not provided, the value will be displayed. |
| inline | `boolean` | — | Make prepend/append element closer to the input content. |
| variant | `[FormControlReadOnly](../../dist/types.d.ts)` | — | The readonly variant. - `'locked'`: Applies disabled-like styling (greyed out, `not-allowed`   cursor). The value is still submitted via a hidden input. |
| actions | `Omit<[IressButtonProps](../../dist/components/Button/Button.d.ts), "status" | "mode">[]` | — | Actions to display in the input field, rendered inside the input on the right. These will be rendered with opinionated styling. If you want to use custom buttons or controls, use the `append` prop instead. |
| width | `any` | — | The width of the input. |
| defaultValue | `[FormControlValue](../../dist/types.d.ts)` | — | The value of the input. Can be a string or a number. Use for uncontrolled inputs. |
| data-testid | `string` | — | The data-testid attribute is used to target elements in automated tests if no identifier is available. In some components it is propagated to child elements.  Notes: - Please use this prop sparingly and only when no other identifier is available, as per the guiding principles of Testing Library. - Only use this prop for your tests @see https://testing-library.com/docs/queries/bytestid |
| value | `[FormControlValue](../../dist/types.d.ts)` | — | The value of the input. Can be a string or a number. Use for controlled inputs. |
| append | `ReactNode` | — | Content to append to the input field, usually a button or icon. |
| loading | `boolean, string ` | — | The loading states of the input field. If provided a string, will use that text as the loading message. |
| prepend | `ReactNode` | — | Content to prepended to the input field, usually an icon. |
| alignRight | `boolean` | `false` | Set input content align to right, useful for numeric inputs. |
| formatter | `((value?: T) => string | number)` | — | Bring your own formatter that will be used to format the value when the input is not focused, allowing you to display the value in a different format. e.g. User type in value="dsf 987kkk123" => result after formatter: $987,123 (string) |

📄 [Full type definition](../../dist/components/Readonly/Readonly.d.ts)

Also accepts all [styling props](../styling-props/overview.md) ([type definition](../../dist/interfaces.d.ts), [token values](../tokens/tokens-reference.md)).

Readonly displays a value that cannot be edited by the user. It renders a hidden input field to ensure the value is submitted with the form.

```tsx
<IressReadonly value="AU">
  <IressInline verticalAlign="middle" gap="sm">
    <IressIcon name="flag" /> Australia
  </IressInline>
</IressReadonly>;
```

## Design

### When to use

- **Displaying form values**: Show submitted or pre-populated data the user cannot change
- **Permission-restricted fields**: Display values the current user doesn't have permission to edit
- **Confirmation views**: Show collected data before final submission
- **Inline read-only data**: Display values alongside editable form fields

### When not to use

- **Static text** that isn't part of a form — use [Text](../components/text.md) instead
- **Disabled fields** that may become editable — use a disabled input state instead
- **Displaying status** — use [Alert](../components/alert.md) or [Tag](../components/tag.md) instead

### Do's and Don'ts

| ✅ Do                                                      | ❌ Don't                                                  |
| ---------------------------------------------------------- | --------------------------------------------------------- |
| Use `variant="locked"` for permission-restricted values    | Use readonly for fields the user will later edit          |
| Provide `actions` for copy-to-clipboard or related actions | Add edit actions that navigate away from the current view |
| Use `children` for rich content that represents the value  | Put interactive form controls inside a readonly field     |

### Content guidelines

- **Value text**: Display the actual form value clearly — avoid abbreviations unless space-constrained
- **Actions**: Use icon-only buttons (e.g. copy, view) to keep the layout compact
- **Labels**: Always pair with a form label via `IressField` for accessibility

### Related patterns

- [Input](../components/input.md) — for editable text input
- [Text](../components/text.md) — for static display text outside forms
- [Field](../components/field.md) — for labelling form controls including readonly

## Develop

### Quick Start

```tsx
import { IressReadonly } from '@iress-oss/ids-components';

<IressReadonly value="AU" />;
```

[View all props](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-readonly--docs#api-props)

### Usage

#### Rich Content

You can pass in stylised content that represents the value by using the `children` prop. If no `children` is provided, it will display the `value` directly.

```tsx
<IressReadonly value="AU">
  <IressInline verticalAlign="middle" gap="sm">
    <IressIcon name="flag" /> Australia
  </IressInline>
</IressReadonly>;
```

#### Inline

You can make the prepend/append element closer to the input content using the `inline` prop.

```tsx
<IressReadonly
  value="AU"
  prepend={<IressText color="colour.neutral.70">Prepend</IressText>}
  append={<IressText color="colour.neutral.70">Append</IressText>}
  inline
>
  <IressInline verticalAlign="middle" gap="sm">
    <IressIcon name="flag" /> Australia
  </IressInline>
</IressReadonly>;
```

#### Actions

The `actions` prop allows you to add buttons next to the readonly field. These can be used to trigger actions related to the displayed value, such as copying it to the clipboard or opening an edit dialog.

```tsx
import {
  IressInput,
  IressReadonly,
  type IressReadonlyProps,
} from '@iress-oss/ids-components';
import { useState } from 'react';

export const ReadonlyEditToggle = (props: IressReadonlyProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(String(props.value ?? ''));

  if (isEditing) {
    return (
      <IressInput
        value={value}
        onChange={(e) => setValue(e.target.value)}
        actions={[
          {
            icon: 'check',
            children: 'Save',
            onClick: () => setIsEditing(false),
          },
        ]}
        autoFocus
      />
    );
  }

  return (
    <IressReadonly
      {...props}
      value={value}
      actions={[
        {
          icon: 'edit',
          children: 'Edit',
          onClick: () => setIsEditing(true),
        },
      ]}
    />
  );
};
```

#### Locked

Use `variant="locked"` to indicate the value is read-only due to permissions. This applies disabled-like styling (greyed out, `not-allowed` cursor) and still submits the value via a hidden input, but the locked field itself is not focusable or announced as an editable form control by assistive technologies.

When form controls such as `IressInput` or `IressSelect` are rendered with `readOnly="locked"`, they automatically pass the locked variant through to `IressReadonly`.

```tsx
<IressReadonly value="AU" variant="locked" />;
```

### Testing

Query the readonly display by its text content:

```tsx
const value = screen.getByText('Read-only value');
```

**Gotchas:**

- **No input role**: `IressReadonly` does not render a visible input element. The value is displayed as plain text. A hidden `<input>` preserves the form value but is not queryable by role.


#### Test selectors

| Part | Description | Recommended Query | Test ID |
|------|-------------|-------------------|---------|
| main | The root element of the readonly | `getByText('...')` | `readonly` |
| input | The hidden input element | — | `readonly__input` |

---

### Storybook

Storybook provides an interactive playground for testing different prop combinations and viewing accessibility attributes.

[View in Storybook](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-readonly--docs)

## Specifications

### Behaviour

| State        | Behaviour                                                                      |
| ------------ | ------------------------------------------------------------------------------ |
| Default      | Displays the `value` as plain text with a hidden `<input>` for form submission |
| Rich content | Displays `children` visually while submitting the `value` via hidden input     |
| Inline       | Prepend/append elements are positioned closer to the content                   |
| Locked       | Greyed out styling with `not-allowed` cursor; not focusable                    |
| With actions | Displays action buttons adjacent to the readonly value                         |

### Accessibility

**WCAG compliance:**

- **1.3.1 Info and Relationships** — Should be paired with a label via `IressField` to provide context
- **4.1.2 Name, Role, Value** — Hidden input preserves form value; visible text is presentational

**Keyboard interaction:**

| Key   | Action                                                                      |
| ----- | --------------------------------------------------------------------------- |
| `Tab` | Moves focus to action buttons (if present); skips the readonly value itself |

### Edge cases

- **Empty value**: Renders an empty text area — consider showing a placeholder like "—" or "Not set"
- **Locked variant**: Not focusable by keyboard; assistive technologies skip it entirely
- **Long values**: Text wraps within the container; no truncation by default

---

### Storybook

Storybook provides an interactive playground for testing different prop combinations and viewing accessibility attributes.

[View in Storybook](https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-readonly--docs)