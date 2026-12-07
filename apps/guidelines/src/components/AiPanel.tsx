import { IressButton, IressTooltip } from '@iress-oss/ids-components';

/**
 * Glean agent for Iris. Until it exists, the button opens the AI page, which
 * lists the ways to get IDS help in AI tools. See
 * .github/ai-assistant/SETUP.md.
 */
export const IRIS_URL: string | undefined = undefined;

const AI_PAGE_HREF = '#/get-started/ai';

export function AiPanel({ irisUrl = IRIS_URL }: { irisUrl?: string }) {
  const external = irisUrl
    ? { target: '_blank', rel: 'noopener noreferrer' }
    : {};
  return (
    <IressTooltip
      align="bottom-end"
      tooltipText="Ask Iris, our AI assistant, for help with any questions about IDS."
    >
      <IressButton
        element="a"
        href={irisUrl ?? AI_PAGE_HREF}
        borderRadius="radius.4"
        {...external}
      >
        🌸 Ask Iris
      </IressButton>
    </IressTooltip>
  );
}
