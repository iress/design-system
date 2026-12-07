# Story format audit

Audit of every `*.stories.tsx` file against
`.github/instructions/story-patterns.instructions.md`, run on 2026-12-08 against
`main` (13b49466) with a TypeScript-AST script. Status: **report only**, apart
from the ESLint fix below.

## Summary

- **191 findings in 135 component and pattern stories** across 50 files.
- **62 stories need converting from P3 (inline) to P2 (mock + `withSource`)**: the biggest job, one new mock file each.
- Everything else is a one-line change to the story.
- 67 more findings are in landing pages, tokens and the `storybook-*` tooling packages. They are listed at the end and were left out of scope.

## Fixed in this branch

- **ESLint bug:** two config blocks both set `no-restricted-syntax` for
  `**/*.stories.tsx`. In flat config the later block replaces the rule, so the
  checks banning `render: () =>` and meta-level `controls: { disable: true }`
  were off. All story selectors now live in one rule.
- Re-enabling them surfaced 30 errors. Landing pages (`src/*.stories.tsx`,
  numbered `0xx-*` pages) are now exempt from those two checks. The other 21 were
  fixed: P2 renders pass `{...args}`; P3 renders that deliberately ignore the meta
  args use `(_args) =>`; Feedback and Search & Selection moved `controls` onto
  their story.
- The P3 limit now reads "≤3 component types".

## Findings by fix

| Fix                               | Why                                                                                       | Findings |
| --------------------------------- | ----------------------------------------------------------------------------------------- | -------- |
| Convert to P2                     | Inline render is over 10 lines.                                                           | 58       |
| Convert to P2                     | Inline render uses more than 3 component types.                                           | 26       |
| Convert to P2                     | `.map()` in an inline render; the translator needs explicit elements.                     | 3        |
| Convert to P2                     | Hooks in an inline render.                                                                | 1        |
| Add `controls: { disable: true }` | Mock-based story still shows controls.                                                    | 22       |
| Add `withSource`                  | Renders a mock without `withSource`, so the code panel shows the mock call, not its code. | 3        |
| Add `stripImports: true`          | `withSource` keeps the mock imports in the code panel.                                    | 8        |
| Add `stripExportFunction: true`   | Mock has no hooks and nothing else at the top level, so the function wrapper is noise.    | 18       |
| Remove `stripExportFunction`      | Mock uses hooks, so the function wrapper must stay visible.                               | 1        |
| Pass `{...args}` or convert to P2 | Render takes args but ignores them, so controls do nothing.                               | 22       |
| Avoid destructuring               | Destructured args are left out of translated examples.                                    | 14       |
| Inline literal values             | P1 args reference constants or expressions the translator cannot inline.                  | 15       |

Notes:

- All 8 `stripImports` findings are Form recipe stories. Recipes may keep their
  imports on purpose so the whole example can be copied; decide before changing
  them.
- 11 of the "pass `{...args}`" findings are stories changed to `(_args) =>` in
  this branch. They ignore the meta args on purpose (the meta args hold
  Storybook-only keys and default children), so converting them to P2 is the
  real fix.

## Component and pattern stories

### `components/Avatar/Avatar.stories.tsx`

- L52: Convert to P2. Mode: inline render is 19 lines (max 10)

### `components/Avatar/AvatarGroup/AvatarGroup.stories.tsx`

- L48: Convert to P2. CustomOverflowLabel: inline render is 13 lines (max 10)

### `components/Button/Button.stories.tsx`

- L90: Convert to P2. Types: inline render is 13 lines (max 10)
- L168: Convert to P2. WrappingText: inline render is 19 lines (max 10)

### `components/Card/Card.stories.tsx`

- L82: Convert to P2. Padding: inline render is 16 lines (max 10)
- L104: Convert to P2. Stretch: inline render is 16 lines (max 10)

### `components/CheckboxGroup/CheckboxGroup.stories.tsx`

- L114: Avoid destructuring. HiddenCheckboxes: render destructures args ({ children, ...args })
- L132: Avoid destructuring. CustomCheckboxGroupLayout: render destructures args ({ children, ...args })
- L132: Convert to P2. CustomCheckboxGroupLayout: inline render is 24 lines (max 10)
- L201: Remove `stripExportFunction`. Table: packages/components/src/components/CheckboxGroup/mocks/CheckboxGroupTable.tsx uses hooks but stripExportFunction: true hides the function

### `components/Col/Col.stories.tsx`

- L69: Avoid destructuring. Default: render destructures args ({ numberOfColumns, row, ...args })
- L69: Convert to P2. Default: inline render is 13 lines (max 10)
- L69: Convert to P2. Default: .map() in inline render
- L89: Avoid destructuring. AutoSized: render destructures args ({ numberOfColumns: \_noc, row, ...column })
- L89: Convert to P2. AutoSized: inline render is 23 lines (max 10)
- L89: Convert to P2. AutoSized: 13 component elements, 4 types (IressStack, IressRow, IressCol, IressPlaceholder)
- L119: Avoid destructuring. Span: render destructures args ({ numberOfColumns: \_noc, row, ...column })
- L119: Convert to P2. Span: inline render is 57 lines (max 10)
- L119: Convert to P2. Span: 34 component elements, 4 types (IressStack, IressRow, IressCol, IressPlaceholder)
- L179: Add `stripExportFunction: true`. ResponsiveSpan: packages/components/src/components/Col/mocks/ColResponsiveSpan.tsx has no hooks; use stripExportFunction: true
- L196: Avoid destructuring. Offset: render destructures args ({ numberOfColumns: \_noc, row, ...column })
- L196: Convert to P2. Offset: inline render is 59 lines (max 10)
- L196: Convert to P2. Offset: 34 component elements, 4 types (IressStack, IressRow, IressCol, IressPlaceholder)
- L263: Pass `{...args}` or convert to P2. ResponsiveOffset: render takes \_args but never spreads {...\_args}
- L263: Convert to P2. ResponsiveOffset: inline render is 13 lines (max 10)
- L263: Convert to P2. ResponsiveOffset: 5 component elements, 5 types (IressStack, IressRow, IressCol, IressPlaceholder, IressText)
- L283: Avoid destructuring. AlignSelf: render destructures args ({ numberOfColumns: \_noc, row, ...column })
- L283: Convert to P2. AlignSelf: inline render is 21 lines (max 10)
- L283: Convert to P2. AlignSelf: 10 component elements, 4 types (IressContainer, IressRow, IressCol, IressPlaceholder)

### `components/Field/Field.stories.tsx`

- L63: Avoid destructuring. Default: render destructures args ({ input, ...args })
- L83: Pass `{...args}` or convert to P2. Label: render takes \_args but never spreads {...\_args}
- L83: Convert to P2. Label: inline render is 11 lines (max 10)
- L109: Pass `{...args}` or convert to P2. Hint: render takes \_args but never spreads {...\_args}
- L141: Pass `{...args}` or convert to P2. ErrorMessage: render takes \_args but never spreads {...\_args}
- L228: Avoid destructuring. ReadonlyData: render destructures args ({ input: { variant: \_variant, ...input }, ...args })
- L247: Avoid destructuring. LockedReadonlyData: render destructures args ({ input: { variant: \_variant, ...input }, ...args })
- L320: Avoid destructuring. HorizontalLabelWidthExamples: render destructures args ({ input, ...args })
- L320: Convert to P2. HorizontalLabelWidthExamples: inline render is 19 lines (max 10)

### `components/FieldGroup/FieldGroup.stories.tsx`

- L141: Avoid destructuring. Default: render destructures args ({ inputs, ...args })
- L141: Convert to P2. Default: .map() in inline render
- L158: Pass `{...args}` or convert to P2. Inline: render takes \_args but never spreads {...\_args}
- L176: Pass `{...args}` or convert to P2. InlineSink: render takes args but never spreads {...args}
- L176: Convert to P2. InlineSink: inline render is 51 lines (max 10)
- L176: Convert to P2. InlineSink: 13 component elements, 7 types (IressFieldGroup, IressField, IressSelect, IressInput, IressButton, IressPopover, IressIcon)
- L235: Pass `{...args}` or convert to P2. InlineAndReadonly: render takes args but never spreads {...args}
- L235: Convert to P2. InlineAndReadonly: inline render is 37 lines (max 10)
- L235: Convert to P2. InlineAndReadonly: 11 component elements, 8 types (IressFieldGroup, IressField, IressSelect, IressInput, IressReadonly, IressButton, IressPopover, IressIcon)
- L280: Pass `{...args}` or convert to P2. Join: render takes \_args but never spreads {...\_args}
- L298: Pass `{...args}` or convert to P2. JoinSink: render takes \_args but never spreads {...\_args}
- L298: Convert to P2. JoinSink: inline render is 28 lines (max 10)
- L298: Convert to P2. JoinSink: 8 component elements, 5 types (IressFieldGroup, IressField, IressSelect, IressInput, IressButton)

### `components/Hide/Hide.stories.tsx`

- L43: Pass `{...args}` or convert to P2. HiddenOn: render takes \_args but never spreads {...\_args}
- L43: Convert to P2. HiddenOn: inline render is 27 lines (max 10)
- L77: Pass `{...args}` or convert to P2. VisuallyHidden: render takes \_args but never spreads {...\_args}
- L77: Convert to P2. VisuallyHidden: inline render is 14 lines (max 10)

### `components/Icon/Icon.stories.tsx`

- L272: Pass `{...args}` or convert to P2. Filled: render takes \_args but never spreads {...\_args}

### `components/Icon/IconProvider.stories.tsx`

- L89: Pass `{...args}` or convert to P2. Provider: render takes \_args but never spreads {...\_args}
- L89: Convert to P2. Provider: inline render is 154 lines (max 10)
- L89: Convert to P2. Provider: 40 component elements, 5 types (IressIconProvider, IressText, IressInline, IressIcon, IressButton)
- L89: Convert to P2. Provider: hooks in inline render (use a P2 mock)

### `components/Image/Image.stories.tsx`

- L24: Avoid destructuring. Default: render destructures args ({ stylingProps: \_stylingProps, ...args })
- L34: Pass `{...args}` or convert to P2. MaxWidth: render takes \_args but never spreads {...\_args}
- L34: Convert to P2. MaxWidth: inline render is 30 lines (max 10)

### `components/Inline/Inline.stories.tsx`

- L109: Convert to P2. Gap: inline render is 22 lines (max 10)
- L109: Convert to P2. Gap: 16 component elements, 4 types (IressStack, IressText, IressInline, IressPlaceholder)
- L163: Convert to P2. HorizontalAlign: inline render is 26 lines (max 10)
- L163: Convert to P2. HorizontalAlign: 18 component elements, 5 types (IressContainer, IressStack, IressText, IressInline, IressPlaceholder)
- L202: Convert to P2. VerticalAlign: inline render is 30 lines (max 10)
- L202: Convert to P2. VerticalAlign: 22 component elements, 5 types (IressContainer, IressStack, IressText, IressInline, IressPlaceholder)

### `components/Input/Input.stories.tsx`

- L73: Add `stripExportFunction: true`. FileType: packages/components/src/components/Input/mocks/InputFileType.tsx has no hooks; use stripExportFunction: true
- L161: Add `stripExportFunction: true`. CurrencyFormatter: packages/components/src/components/Input/mocks/InputCurrencyFormatter.tsx has no hooks; use stripExportFunction: true

### `components/Link/Link.stories.tsx`

- L56: Convert to P2. Slots: inline render is 11 lines (max 10)

### `components/Menu/MenuGroup/MenuGroup.stories.tsx`

- L54: Convert to P2. MultipleGroups: inline render is 13 lines (max 10)
- L70: Convert to P2. WithDivider: inline render is 12 lines (max 10)
- L89: Convert to P2. Selectable: inline render is 12 lines (max 10)
- L104: Convert to P2. SubdrawVariant: inline render is 13 lines (max 10)
- L104: Convert to P2. SubdrawVariant: 8 component elements, 4 types (IressPanel, IressMenu, IressMenuItem, IressMenuGroup)
- L128: Convert to P2. SubdrawWithDividers: inline render is 17 lines (max 10)
- L128: Convert to P2. SubdrawWithDividers: 11 component elements, 4 types (IressPanel, IressMenu, IressMenuGroup, IressMenuItem)
- L156: Convert to P2. NestedSubdraw: inline render is 18 lines (max 10)
- L156: Convert to P2. NestedSubdraw: 11 component elements, 4 types (IressPanel, IressMenu, IressMenuGroup, IressMenuItem)

### `components/Menu/MenuItem/MenuItem.stories.tsx`

- L118: Convert to P2. PopoverActivator: 4 component elements, 4 types (IressMenu, IressPopover, IressMenuItem, IressPanel)

### `components/Modal/Modal.stories.tsx`

- L134: Inline literal values. DefaultShow.id: identifier MODAL_ID
- L172: Add `controls: { disable: true }`. FooterSlot: P2 story missing controls: { disable: true }
- L172: Add `withSource`. FooterSlot: renders mock ModalWithButton without withSource

### `components/Modal/ModalProvider.stories.tsx`

- L65: Pass `{...args}` or convert to P2. Provider: render takes args but never spreads {...args}
- L65: Add `controls: { disable: true }`. Provider: P2 story missing controls: { disable: true }
- L65: Add `withSource`. Provider: renders mock AppWithModalProvider without withSource

### `components/Popover/Popover.stories.tsx`

- L124: Convert to P2. Align: inline render is 95 lines (max 10)
- L124: Convert to P2. Align: 37 component elements, 5 types (IressStack, IressInline, IressPopover, IressTooltip, IressButton)
- L244: Convert to P2. Overflow: inline render is 17 lines (max 10)

### `components/Popover/PopoverProvider.stories.tsx`

- L45: Pass `{...args}` or convert to P2. Provider: render takes \_args but never spreads {...\_args}

### `components/Provider/Provider.stories.tsx`

- L43: Pass `{...args}` or convert to P2. Default: render takes \_args but never spreads {...\_args}

### `components/RadioGroup/RadioGroup.stories.tsx`

- L129: Avoid destructuring. CustomRadioGroupLayout: render destructures args ({ children, ...args })
- L129: Convert to P2. CustomRadioGroupLayout: inline render is 24 lines (max 10)

### `components/RadioMark/RadioMark.stories.tsx`

- L64: Convert to P2. States: inline render is 12 lines (max 10)
- L87: Convert to P2. CustomSizing: inline render is 12 lines (max 10)
- L110: Convert to P2. CustomColors: inline render is 18 lines (max 10)

### `components/Row/Row.stories.tsx`

- L91: Convert to P2. Default: inline render is 13 lines (max 10)
- L139: Convert to P2. Gutter: inline render is 18 lines (max 10)
- L139: Convert to P2. Gutter: 9 component elements, 4 types (IressStack, IressText, IressRow, IressDivider)
- L233: Convert to P2. HorizontalAlignment: inline render is 22 lines (max 10)
- L233: Convert to P2. HorizontalAlignment: 10 component elements, 4 types (IressContainer, IressStack, IressText, IressRow)
- L282: Convert to P2. VerticalAlignment: inline render is 22 lines (max 10)
- L282: Convert to P2. VerticalAlignment: 10 component elements, 4 types (IressContainer, IressStack, IressText, IressRow)

### `components/Select/SelectBody/SelectBody.stories.tsx`

- L70: Inline literal values. Body.style: template expression

### `components/Select/SelectLabel/SelectLabel.stories.tsx`

- L41: Inline literal values. OneSelected.selected: expression ElementAccessExpression
- L48: Inline literal values. MultipleSelected.selected: identifier MOCK_LABEL_VALUE_META
- L55: Inline literal values. Disabled.selected: expression ElementAccessExpression

### `components/Select/SelectMenu/SelectMenu.stories.tsx`

- L44: Inline literal values. Results.items: identifier MOCK_LABEL_VALUES

### `components/Select/SelectSearch/SelectSearch.stories.tsx`

- L90: Inline literal values. Search.style: template expression

### `components/Select/SelectTags/SelectTags.stories.tsx`

- L48: Inline literal values. Selected.selected: expression ElementAccessExpression
- L56: Inline literal values. LimitReached.selected: identifier MOCK_LABEL_VALUE_META

### `components/Select/components/NativeSelect.stories.tsx`

- L118: Convert to P2. Sizing: .map() in inline render

### `components/SkipLink/SkipLink.stories.tsx`

- L29: Convert to P2. SkipLink: inline render is 30 lines (max 10)

### `components/Slideout/SlideoutProvider.stories.tsx`

- L45: Pass `{...args}` or convert to P2. Provider: render takes \_args but never spreads {...\_args}

### `components/Stack/Stack.stories.tsx`

- L91: Convert to P2. Gap: inline render is 22 lines (max 10)

### `components/Styled/Styled.stories.tsx`

- L48: Convert to P2. Elements: inline render is 47 lines (max 10)
- L101: Convert to P2. Spacing: inline render is 40 lines (max 10)
- L147: Convert to P2. Colors: inline render is 43 lines (max 10)
- L196: Convert to P2. Complex: inline render is 34 lines (max 10)

### `components/TabSet/TabSet.stories.tsx`

- L248: Convert to P2. Type: 5 component elements, 4 types (IressStack, IressText, IressTabSet, IressExpander)

### `components/Table/Table.stories.tsx`

- L575: Add `withSource`. ColumnAPI: renders mock TableColumnReference without withSource

### `components/Table/TableFormattedValue/TableFormattedValue.stories.tsx`

- L39: Pass `{...args}` or convert to P2. FormattedValue: render takes \_args but never spreads {...\_args}
- L39: Add `stripExportFunction: true`. FormattedValue: packages/components/src/components/Table/TableFormattedValue/mocks/TableFormattedValueExample.tsx has no hooks; use stripExportFunction: true

### `components/Text/Text.stories.tsx`

- L44: Inline literal values. Default: children
- L93: Convert to P2. HeadingsWithIcons: inline render is 19 lines (max 10)
- L119: Convert to P2. TypographicBlock: inline render is 20 lines (max 10)

### `components/Tooltip/Tooltip.stories.tsx`

- L38: Convert to P2. TooltipText: inline render is 18 lines (max 10)
- L38: Convert to P2. TooltipText: 6 component elements, 4 types (IressStyled, IressInline, IressTooltip, IressButton)
- L59: Convert to P2. Align: inline render is 64 lines (max 10)
- L59: Convert to P2. Align: 36 component elements, 4 types (IressStack, IressInline, IressTooltip, IressButton)
- L132: Convert to P2. Delay: inline render is 16 lines (max 10)
- L132: Convert to P2. Delay: 8 component elements, 4 types (IressStyled, IressInline, IressTooltip, IressButton)

### `components/Tooltip/TooltipProvider.stories.tsx`

- L45: Pass `{...args}` or convert to P2. Provider: render takes \_args but never spreads {...\_args}

### `components/ValidationMessage/ValidationMessage.stories.tsx`

- L56: Convert to P2. Status: inline render is 16 lines (max 10)
- L90: Convert to P2. Prefix: inline render is 16 lines (max 10)
- L122: Convert to P2. LinkToTarget: inline render is 20 lines (max 10)
- L122: Convert to P2. LinkToTarget: 8 component elements, 4 types (IressStack, IressValidationMessage, IressDivider, IressInput)

### `patterns/ContextualMenu/ContextualMenu.stories.tsx`

- L84: Convert to P2. Align: inline render is 40 lines (max 10)
- L84: Convert to P2. Align: 25 component elements, 4 types (IressStyled, IressStack, IressInline, IressContextualMenu)

### `patterns/DropdownMenu/DropdownMenu.stories.tsx`

- L94: Add `controls: { disable: true }`. Controlled: P2 story missing controls: { disable: true }
- L101: Add `controls: { disable: true }`. SearchTable: P2 story missing controls: { disable: true }
- L111: Add `controls: { disable: true }`. MultiSelect: P2 story missing controls: { disable: true }
- L120: Add `controls: { disable: true }`. AsyncOptions: P2 story missing controls: { disable: true }
- L120: Add `stripExportFunction: true`. AsyncOptions: packages/components/src/patterns/DropdownMenu/mocks/ControlledDropdownMenuAsync.tsx has no hooks; use stripExportFunction: true

### `patterns/Feedback/Feedback.stories.tsx`

- L29: Pass `{...args}` or convert to P2. DecisionTree: render takes \_args but never spreads {...\_args}

### `patterns/Form/Form.stories.tsx`

- L148: Inline literal values. Simple.children: reference formArgTypes.children.mapping.simple
- L156: Inline literal values. Fields.children: reference formArgTypes.children.mapping.supportedControls
- L171: Add `controls: { disable: true }`. HandlingSubmission: P2 story missing controls: { disable: true }
- L184: Inline literal values. ValidationSummary.children: reference formArgTypes.children.mapping.supportedControls
- L197: Add `controls: { disable: true }`. CustomErrorHandling: P2 story missing controls: { disable: true }
- L226: Inline literal values. DefaultValues.children: reference formArgTypes.children.mapping.simple
- L241: Add `controls: { disable: true }`. Values: P2 story missing controls: { disable: true }
- L255: Add `controls: { disable: true }`. DisableValidation: P2 story missing controls: { disable: true }
- L279: Add `controls: { disable: true }`. ResetForm: P2 story missing controls: { disable: true }
- L291: Inline literal values. UpdateErrorSummaryOnSubmit.children: reference formArgTypes.children.mapping.simple
- L302: Add `controls: { disable: true }`. WithReadonlyData: P2 story missing controls: { disable: true }
- L312: Add `controls: { disable: true }`. SwitchEditReadonly: P2 story missing controls: { disable: true }
- L322: Add `controls: { disable: true }`. NativeValidation: P2 story missing controls: { disable: true }
- L332: Add `controls: { disable: true }`. NestedForms: P2 story missing controls: { disable: true }
- L332: Add `stripImports: true`. NestedForms: withSource without stripImports: true
- L340: Add `controls: { disable: true }`. FormGroups: P2 story missing controls: { disable: true }
- L340: Add `stripImports: true`. FormGroups: withSource without stripImports: true
- L348: Add `controls: { disable: true }`. FormsInExpanders: P2 story missing controls: { disable: true }
- L348: Add `stripImports: true`. FormsInExpanders: withSource without stripImports: true
- L356: Add `controls: { disable: true }`. UseWatch: P2 story missing controls: { disable: true }
- L356: Add `stripImports: true`. UseWatch: withSource without stripImports: true
- L364: Add `controls: { disable: true }`. HiddenInputs: P2 story missing controls: { disable: true }
- L364: Add `stripImports: true`. HiddenInputs: withSource without stripImports: true
- L372: Add `controls: { disable: true }`. ValidationDependOnOtherFields: P2 story missing controls: { disable: true }
- L372: Add `stripImports: true`. ValidationDependOnOtherFields: withSource without stripImports: true
- L380: Add `controls: { disable: true }`. CustomFormFieldComponents: P2 story missing controls: { disable: true }
- L380: Add `stripImports: true`. CustomFormFieldComponents: withSource without stripImports: true
- L392: Add `stripImports: true`. SanitisingInput: withSource without stripImports: true
- L403: Add `stripExportFunction: true`. Required: packages/components/src/patterns/Form/mocks/FormRuleRequired.tsx has no hooks; use stripExportFunction: true
- L414: Add `stripExportFunction: true`. MaxLength: packages/components/src/patterns/Form/mocks/FormRuleMaxLength.tsx has no hooks; use stripExportFunction: true
- L425: Add `stripExportFunction: true`. MinLength: packages/components/src/patterns/Form/mocks/FormRuleMinLength.tsx has no hooks; use stripExportFunction: true
- L436: Add `stripExportFunction: true`. Max: packages/components/src/patterns/Form/mocks/FormRuleMax.tsx has no hooks; use stripExportFunction: true
- L447: Add `stripExportFunction: true`. Min: packages/components/src/patterns/Form/mocks/FormRuleMin.tsx has no hooks; use stripExportFunction: true
- L458: Add `stripExportFunction: true`. Pattern: packages/components/src/patterns/Form/mocks/FormRulePattern.tsx has no hooks; use stripExportFunction: true
- L469: Add `stripExportFunction: true`. MinDate: packages/components/src/patterns/Form/mocks/FormRuleMinDate.tsx has no hooks; use stripExportFunction: true
- L480: Add `stripExportFunction: true`. MaxDate: packages/components/src/patterns/Form/mocks/FormRuleMaxDate.tsx has no hooks; use stripExportFunction: true
- L491: Add `stripExportFunction: true`. Email: packages/components/src/patterns/Form/mocks/FormRuleEmail.tsx has no hooks; use stripExportFunction: true
- L502: Add `stripExportFunction: true`. Validate: packages/components/src/patterns/Form/mocks/FormRuleValidate.tsx has no hooks; use stripExportFunction: true
- L515: Add `stripExportFunction: true`. Short: packages/components/src/patterns/Form/mocks/FormPatternShort.tsx has no hooks; use stripExportFunction: true
- L526: Add `stripExportFunction: true`. Long: packages/components/src/patterns/Form/mocks/FormPatternLong.tsx has no hooks; use stripExportFunction: true

### `patterns/Form/FormField/FormField.stories.tsx`

- L82: Add `stripExportFunction: true`. RenderSupplementary: packages/components/src/patterns/Form/FormField/mocks/FormFieldSupplementary.tsx has no hooks; use stripExportFunction: true

### `patterns/Form/HookForm/HookForm.stories.tsx`

- L42: Add `controls: { disable: true }`. HookForm: P2 story missing controls: { disable: true }

### `patterns/Loading/Loading.stories.tsx`

- L128: Convert to P2. Long: inline render is 11 lines (max 10)

### `patterns/SearchSelection/SearchSelection.stories.tsx`

- L29: Pass `{...args}` or convert to P2. DecisionTree: render takes \_args but never spreads {...\_args}

## Out of scope: landing pages, tokens and tooling

These render whole docs pages or test the Storybook addons rather than
demonstrating a component, so the patterns fit them less well.

- `packages/components/src/Foundation.stories.tsx`: Avoid destructuring; Convert to P2; Inline literal values
- `packages/components/src/styling-props/035-Layout.stories.tsx`: Avoid destructuring; Convert to P2
- `packages/components/src/styling-props/040-Radius.stories.tsx`: Pass `{...args}` or convert to P2
- `packages/components/src/styling-props/070-Spacing.stories.tsx`: Avoid destructuring
- `packages/storybook-config/src/components/CodeSandbox.stories.tsx`: Inline literal values
- `packages/storybook-config/src/components/ComponentStatus.stories.tsx`: Inline literal values
- `packages/storybook-config/src/components/autodocs-templates/ComponentAutoDocs.stories.tsx`: Add `controls: { disable: true }`; Add `withSource`; Use `(args) =>`
- `packages/storybook-config/src/components/autodocs-templates/DefaultAutoDocs.stories.tsx`: Add `controls: { disable: true }`; Add `withSource`
- `packages/storybook-config/src/components/autodocs-templates/LandingAutoDocs.stories.tsx`: Use `(args) =>`
- `packages/storybook-config/src/main.stories.tsx`: Convert to P2; Use `(args) =>`
- `packages/storybook-sandbox/src/components/mocks/StoryStub.stories.tsx`: Use `(args) =>`
- `packages/storybook-toggle-stories/src/components/ToggleStories.stories.tsx`: Inline literal values
- `packages/tokens/src/020-Sandbox.stories.tsx`: Inline literal values
- `packages/tokens/src/schema/Colour.stories.tsx`: Move to stories
- `packages/tokens/src/schema/Radius.stories.tsx`: Convert to P2; Inline literal values; Use `(args) =>`
- `packages/tokens/src/schema/Spacing.stories.tsx`: Inline literal values
