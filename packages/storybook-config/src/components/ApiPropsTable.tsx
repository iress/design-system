import { PureArgsTable, useOf } from '@storybook/addon-docs/blocks';
import { IressToggle } from '@iress-oss/ids-components';
import { useState } from 'react';

/** Arg that reveals the styling props when set, see `stylingProps`. */
const STYLING_PROPS_ARG = 'stylingProps';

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
  const { [STYLING_PROPS_ARG]: toggle, ...rows } = preparedMeta.argTypes;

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
