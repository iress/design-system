# Analytics

Analytics tools show product teams how people use Iress products: which actions
they take, and where they stop. The tools find each interaction by its
`data-analytics` attribute. IDS components build that attribute from three
parts, so names follow one convention across products.

| Part                  | What it describes                                    | Examples                                    |
| --------------------- | ---------------------------------------------------- | ------------------------------------------- |
| `page`                | The page or section the interaction is on            | `summary`, `client-details`, `fee-estimate` |
| `action`              | What the person does                                 | `save-draft`, `open`, `approve`, `filter`   |
| `target` _(optional)_ | What the action applies to, when the action is vague | `item`, `account`, `portfolio`              |

The attribute is `page-action`, or `page-action-target` when there is a target:
for example `summary-save-draft` or `dashboard-open-account`.

## Naming

- **Use lowercase kebab-case**: `client-details`, not `ClientDetails` or
  `client_details`.
- **Use stable names, not the text on screen.** Labels change with copy edits
  and translation, which would split one interaction into several in reports.
- **Name what the person does**: `save-draft`, not `button-click` or
  `primary-button`.
- **Add a target when one action applies to different things** on a page, for
  example `dashboard-open-account` and `dashboard-open-portfolio`.
- **Never include personal or client data**, such as names, account numbers or
  email addresses. Analytics tools collect and store the attribute.
- **Agree page names within your product**, so reports from different teams
  line up.

## Supported components

- [Button](../components/button.md), including `IressCloseButton`
- [Link](../components/link.md)
- [Card](../components/card.md), for cards people can click, such as
  `IressButtonCard` and `IressLinkCard`
- [Menu](../components/menu.md) items
- [Panel](../components/panel.md)
- [Skip link](../components/skip-link.md)

Each supported component's page lists Analytics under **Supports**.

---

## For developers

Pass `analytics` to a supported component:

```tsx
<IressButton analytics={{ page: 'summary', action: 'save-draft' }}>
  Save draft
</IressButton>;
// Renders data-analytics="summary-save-draft"
```

- Each part is trimmed. If `page` or `action` is empty, no attribute is
  rendered.
- If you also pass `data-analytics`, it takes precedence. Use it to keep a name
  that reports already rely on.

For your own elements, `getAnalyticsAttribute` builds the same value:

```tsx
import { getAnalyticsAttribute } from '@iress-oss/ids-components';

<div
  data-analytics={getAnalyticsAttribute({ page: 'summary', action: 'expand' })}
/>;
```