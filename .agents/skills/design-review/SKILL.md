---
name: design-review
description: >
  Review a design against the Iress Design System like a design crit: from
  Figma links, screenshots, screen recording frames or a Storybook link.
  Checks components, tokens (spacing, type, colour), layout, consistency
  between frames and states, missing states, content and accessibility, and
  writes findings as crit comments with where, what differs and what to
  change. Builds on ui-doctor, which reviews code. Use when a designer asks to
  "review my design", "check this against IDS", "crit this" or "does this
  follow IDS?".
license: Apache-2.0
compatibility: '@iress-oss/ids-components, @iress-oss/ids-tokens'
metadata:
  author: iress
  version: '1.0'
---

# Skill: Design review

Review a design the way an IDS designer would in a design crit: specific,
kind and useful. The review is about the design. Don't change code or Figma
unless the designer asks.

## Gather the design

- **Figma link:** use `get_design_context`, `get_screenshot` and
  `get_variable_defs` for each frame. Follow `figma-to-ids/SKILL.md` to map
  Figma components, variables and styles to IDS.
- **Screenshots or recording frames:** look at every image, in order. A
  recording's frames show a flow: note each step and state.
- **Storybook link:** open it with agent-browser and take a screenshot.

List the frames and states you were given before you start. Say what you
couldn't see (for example, no error state or no small-screen version).

## What to check

Check each item against the IDS guidelines in `apps/guidelines/content/` and
the token reference (`token-usage/SKILL.md`). Never guess a token value: look
it up.

| Area          | Check                                                                                                                                                                                    |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Components    | Each element uses an IDS component or pattern where one exists (`ui-translation/references/component-mapping.md`). Flag custom lookalikes, and component options that would match better |
| Spacing       | Gaps and padding are on the IDS spacing scale. Similar things have the same spacing                                                                                                      |
| Type          | Text uses IDS text styles. Hierarchy is clear: one main heading per screen                                                                                                               |
| Colour        | Colours are IDS colour tokens, used for their meaning (for example, danger only for errors). Text contrast is at least 4.5:1, and 3:1 for large text and controls                        |
| Layout        | Alignment, grid and widths are consistent. It works at the widths shown                                                                                                                  |
| Consistency   | The same thing looks and behaves the same in every frame and state                                                                                                                       |
| States        | Hover, focus, disabled, error, empty and loading are shown where they apply                                                                                                              |
| Content       | Labels are clear and specific. Buttons say what they do. Check the component's own docs in `apps/guidelines/content/components/` for wording guidance                                    |
| Accessibility | Every control has a visible label, focus order makes sense, and targets are at least 24 by 24 px. Use the checks in `ui-doctor/references/audit-checklist.md` that apply to a design     |

## Write the review

Start with two or three things that work well. Then group findings by frame,
most important first, and keep to about ten. Write each one as a crit
comment:

- **Where:** the frame and element, for example "Children table, header row".
- **What differs:** what the design does, and what IDS does.
- **What to change:** a specific suggestion, naming the IDS component, option
  or token, with a link to the guideline (the doc in
  `apps/guidelines/content/`, or https://iress.github.io/design-system/).
- **How much it matters:** Must fix (breaks IDS or accessibility), Should fix
  (inconsistent or unclear) or Consider (a suggestion).

End with what you couldn't check, and offer next steps: a prototype of the
design with IDS components, or a design system change request if IDS is
missing something the design needs.
