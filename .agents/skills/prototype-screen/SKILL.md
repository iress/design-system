---
name: prototype-screen
description: >
  Build a design prototype of a screen with IDS components, as a Storybook
  story, from a screenshot, screen recording frames, a Figma link or a
  description. Covers where prototypes live, choosing components and their own
  options, what to do when IDS has no matching component, and checking the
  result against the design by screenshot before sharing it. Use when a
  designer asks to "prototype a screen", "build this design", "mock this up"
  or "make this in IDS".
license: Apache-2.0
compatibility: React 18+, TypeScript, @iress-oss/ids-components
metadata:
  author: iress
  version: '1.0'
---

# Skill: Prototype a screen

Turn a designer's screen into a working IDS prototype they can open in
Storybook and share. The prototype is for seeing and discussing a design. It
is not product code and it doesn't change IDS components.

## Before you build

1. **Understand the design.**
   - Figma link: open it with your Figma tools (`get_design_context` and
     `get_screenshot`) and follow `figma-to-ids/SKILL.md`.
   - Screenshot or recording frames: look at every image. Note each state
     shown (empty, filled, error, loading, open menus).
   - Description only: ask at most one question, then build the most likely
     version and say what you assumed.
2. **Choose components.** Follow `ui-translation/SKILL.md`, and
   `token-usage/SKILL.md` for colour, spacing and type.
3. **Check each component's own options first.** Read its props in
   `packages/components/src/components/<Name>/` before adding any styling. A
   component option is almost always closer to the design than a workaround.
   For example, a dense table with blue headers is `IressTable` with its
   compact option, not a table with added borders.

## Where it goes

```
packages/components/src/prototypes/<PascalName>/
  mocks/<PascalName>.tsx        # the screen
  <PascalName>.stories.tsx      # the story
```

- The mock exports a named function, imports IDS components from `@/main`,
  and never uses `styled` (see AGENTS.md, Code style).
- Use styling props and tokens for layout, spacing and colour. No one-off hex
  values or pixel spacing.
- Use realistic content from the design (names, numbers, labels), not lorem
  ipsum.
- The story uses pattern P1 from
  `.github/instructions/story-patterns.instructions.md`:

```tsx
import { type Meta, type StoryObj } from '@storybook/react-vite';
import { ChildrenTable } from './mocks/ChildrenTable';

type Story = StoryObj<typeof ChildrenTable>;

export default {
  title: 'Prototypes/Children Table',
  component: ChildrenTable,
} as Meta<typeof ChildrenTable>;

/** One sentence on what the prototype shows, for the docs page. */
export const Default: Story = {};
```

- Add one story per state the design shows, if there is more than one.
- Don't add tests for prototypes, and don't change files in
  `src/components/` or `src/patterns/`. A change to a component is a
  component proposal, not a prototype.

## When IDS has no matching component

Don't build a custom lookalike. Use the nearest IDS component or pattern, and
list the difference for the designer: what the design shows, what you used,
and why. For example: "The design has a stepper. IDS has no stepper, so I
used IressTabSet for the steps."

## Check it before sharing

1. **Review it.** Run `ui-doctor/SKILL.md` on the mock and fix what it finds.
2. **Look at it.** With agent-browser, open the story's isolated link
   (`<storybook>/iframe.html?id=<story-id>&viewMode=story`) at the design's
   width, and take a screenshot.
3. **Compare it with the design**, side by side: layout and alignment,
   spacing, type sizes and weights, colours, component choice, content, and
   each state. Fix clear differences, then take a new screenshot.
4. **Tell the designer** in plain words what still differs and why, as a
   short list. If nothing differs that you can see, say so.
