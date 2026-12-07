# AI

AI tools give better IDS answers when they work from the IDS documentation
rather than what they remember about React. Every page on this site has a
markdown version made for AI tools, generated from the same source as the
site and shipped in the npm packages, so it always matches the latest release.

How you use it depends on the tool you have:

| You are…                                               | Start with                                                              |
| ------------------------------------------------------ | ----------------------------------------------------------------------- |
| A designer, product manager, BA or tester              | [Ask questions in a chat assistant](#ask-questions-in-a-chat-assistant) |
| A developer using Copilot, Kiro, Claude Code or Cursor | [Build with a coding agent](#build-with-a-coding-agent)                 |
| A designer prototyping or reviewing with an agent      | [Design with an agent](#design-with-an-agent)                           |
| Building an AI tool or agent                           | [Connect a tool to the docs](#connect-a-tool-to-the-docs)               |

## Ask questions in a chat assistant

For any chat assistant your team uses, such as Gemini, Glean or Copilot Chat.
You don't need to be a developer.

1. Open the page for the component or pattern you're asking about.
2. Select **Copy page** next to the page title. The page is copied to your
   clipboard as markdown.
3. Paste it into your conversation, then ask your question. Add screenshots
   or mockups if your question is about a design.

Paste more than one page when your question spans them, for example Alert
and Toaster when choosing between the two.

### Questions that work well

**Choosing components**

- "Which of these should I use to confirm a delete, and why?"
- "What's the difference between these two components?"

**Reviewing a design**

- "Here's my mockup. Which IDS components should the developer use?"
- "Does this screen follow the guidance on this page? List anything that
  doesn't."

**Writing content**

- "Rewrite these error messages to follow the content guidelines on this
  page."

**Accessibility and testing**

- "What keyboard interactions should this component support? Write them as
  test cases."
- "Which states does this component have that I should design and test?"

**Planning work**

- "Summarise what this component can and can't do, for a product brief."
- "What would change for us when moving from v5 to v6?" (paste the
  [migration guide](../migration/from-v5-to-v6.md))

### Getting reliable answers

- **Paste the page first.** Without it, assistants often invent props or mix
  IDS up with other libraries.
- **Ask it to stick to the page:** "Only use what's documented in the page I
  pasted. Say if something isn't covered."
- **Check anything you'll rely on** against the page itself, and ask in
  [GitHub issues](https://github.com/iress/design-system/issues) if the docs
  don't answer your question.

## Build with a coding agent

Install the IDS **agent skills**. They teach your agent to use IDS components,
props and tokens correctly, and to check its work.

```bash
# Choose the skills and agents interactively
npx skills add iress/design-system

# Or install for a specific agent
npx skills add iress/design-system -a github-copilot
npx skills add iress/design-system -a kiro-cli
npx skills add iress/design-system -a claude-code
npx skills add iress/design-system -a cursor
```

The [skills CLI](https://github.com/vercel-labs/skills) puts each skill where
your agent looks for it.

| Skill               | Use it to                                                          |
| ------------------- | ------------------------------------------------------------------ |
| `ui-translation`    | Turn a description of a UI into IDS component code                 |
| `ui-doctor`         | Audit existing code for incorrect props, accessibility and IDS use |
| `token-usage`       | Use design tokens correctly in components and CSS                  |
| `figma-to-ids`      | Turn Figma designs into IDS components                             |
| `version-migration` | Upgrade from v4 to v5, v5 to v6, or OUI to v6                      |

Once `@iress-oss/ids-components` is installed, agents can also read the docs
from `node_modules/@iress-oss/ids-components/.ai/`. These match the version
your project uses, so prefer them over the website when you're not on the
latest release. Design tokens are in `node_modules/@iress-oss/ids-tokens/.ai/`.

### Try asking

- "Build a settings form with name, email and notification preferences
  using IDS."
- "Review this component with ui-doctor and fix what it finds."
- "Migrate this file from IDS v5 to v6."
- "Which spacing tokens should go between these form fields?"

## Design with an agent

Designers using an agent such as Claude Code or Kiro can review and prototype
designs against IDS. Install the skills as above, then:

| Skill              | Use it to                                                                      |
| ------------------ | ------------------------------------------------------------------------------ |
| `design-review`    | Review a design like a design crit, from Figma links, screenshots or Storybook |
| `prototype-screen` | Build a working prototype of a screen with IDS components                      |
| `figma-to-ids`     | Map a Figma design to IDS components and tokens                                |

With a [Figma MCP server](https://github.com/iress/design-system/blob/main/.agents/skills/figma-to-ids/SKILL.md#figma-mcp-setup)
connected, agents can read Figma files directly. Without one, attach
screenshots or exported specs.

- "Review this Figma frame against IDS and list what to change."
- "Prototype this screenshot as a screen using IDS components."

## Connect a tool to the docs

For people building AI tools, agents or integrations.

- **[`llms.txt`](https://iress.github.io/design-system/llms.txt)** lists every
  doc with a short description, in the [llms.txt](https://llmstxt.org)
  format. Each link points to the markdown file on GitHub.
- **`index.json`** in each package's `.ai/` folder is a machine-readable list
  of the docs:
  [components](https://github.com/iress/design-system/blob/main/packages/components/.ai/index.json)
  and
  [tokens](https://github.com/iress/design-system/blob/main/packages/tokens/.ai/index.json).
- **The source files** are in
  [`packages/components/.ai/`](https://github.com/iress/design-system/tree/main/packages/components/.ai)
  and
  [`packages/tokens/.ai/`](https://github.com/iress/design-system/tree/main/packages/tokens/.ai).
  They're regenerated from the guidelines content and Storybook examples with
  each release, so don't edit them directly.

### MCP

Any MCP client can read the docs through [GitMCP](https://gitmcp.io), a free
service that turns a GitHub Pages site into a remote MCP server:

```json
{
  "mcpServers": {
    "iress-design-system": {
      "url": "https://iress.gitmcp.io/design-system"
    }
  }
}
```

GitMCP is a third-party service, so check it's allowed in your team before
using it.