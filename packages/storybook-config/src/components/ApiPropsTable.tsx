import { PureArgsTable, useOf } from '@storybook/addon-docs/blocks';
import { IressToggle } from '@iress-oss/ids-components';
import { useEffect, useState } from 'react';
import { getService } from 'storybook/preview-api';
import { mergeServiceArgTypes } from 'storybook/internal/docs-tools';
import type { DocgenPayload, QueryState } from 'storybook/open-service';
import type { ArgTypes } from 'storybook/internal/types';

type PreparedMeta = ReturnType<typeof useOf<'meta'>>['preparedMeta'];

interface DocgenQuery {
  subscribe(
    input: { id: string },
    callback: (state: QueryState<DocgenPayload | undefined>) => void,
  ): () => void;
}

/** Arg that reveals the styling props when set, see `stylingProps`. */
const STYLING_PROPS_ARG = 'stylingProps';

const isDocgenServerEnabled = () =>
  Boolean(
    (globalThis as { FEATURES?: { docgenServer?: boolean } }).FEATURES
      ?.docgenServer,
  );

/**
 * Returns the component's arg types, including the props found by docgen.
 *
 * Storybook 11 generates docgen on the server and only merges it into the
 * arg types inside its own docs blocks, so `preparedMeta.argTypes` holds just
 * the arg types declared in the stories. This merges them the same way
 * Storybook's `ArgTypes` block does.
 */
const useComponentArgTypes = (
  preparedMeta: PreparedMeta,
): ArgTypes | undefined => {
  const enabled = isDocgenServerEnabled();
  const componentId = preparedMeta.id.split('--')[0];
  const [docgen, setDocgen] = useState<QueryState<DocgenPayload | undefined>>();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const service = getService('core/docgen', { internal: true }) as {
      queries: { docgen: DocgenQuery };
    };

    return service.queries.docgen.subscribe({ id: componentId }, setDocgen);
  }, [componentId, enabled]);

  if (!enabled) {
    return preparedMeta.argTypes;
  }

  if (!docgen || docgen.isInitialLoading) {
    return undefined;
  }

  return mergeServiceArgTypes({
    payload: docgen.data,
    storyId: componentId,
    parameters: preparedMeta.parameters,
    initialArgs: preparedMeta.initialArgs,
    customArgTypes: preparedMeta.argTypes,
  });
};

/**
 * Read-only props table for the API tab, sorted alphabetically.
 *
 * Storybook's `ArgTypes` block has no args, so conditional rows such as the
 * styling props (`if: { arg: 'stylingProps' }`) can never be shown and their
 * toggle cannot be changed. This renders the toggle above the table instead
 * and passes its value to the table as the args.
 */
export const ApiPropsTable = () => {
  const { preparedMeta } = useOf<'meta'>('meta');
  const [showStylingProps, setShowStylingProps] = useState(false);
  const argTypes = useComponentArgTypes(preparedMeta);

  if (!argTypes) {
    return <PureArgsTable isLoading />;
  }

  const { [STYLING_PROPS_ARG]: toggle, ...rows } = argTypes;

  return (
    <>
      {toggle && (
        <IressToggle
          checked={showStylingProps}
          onChange={setShowStylingProps}
          mt="md"
        >
          Show styling props
        </IressToggle>
      )}
      <PureArgsTable
        rows={rows}
        args={{ [STYLING_PROPS_ARG]: showStylingProps }}
        sort="alpha"
      />
    </>
  );
};
