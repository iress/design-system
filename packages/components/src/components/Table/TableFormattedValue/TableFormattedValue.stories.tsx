import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressTableFormattedValue } from '..';
import type { TestComponentMeta } from '@iress-oss/ids-storybook-config';
import {
  reactNodeArgType,
  stylingProps,
  withSource,
  customTypeArgType,
} from '@iress-oss/ids-storybook-config';
import { TableFormattedValueExample } from './mocks/TableFormattedValueExample';
import TableFormattedValueExampleSource from './mocks/TableFormattedValueExample.tsx?raw';

// The story renders a mock with no props, so its args are not component props
type Story = StoryObj<Record<string, unknown>>;

const testMeta: TestComponentMeta[] = [
  {
    part: 'main',
    description: 'The root element of the table formatted value',
    testId: 'table-formatted-value',
  },
];

export default {
  title: 'Components/Table/FormattedValue',
  component: IressTableFormattedValue,
  tags: ['updated'],
  argTypes: {
    row: customTypeArgType('object'),

    children: reactNodeArgType,
    ...stylingProps,
  },
  parameters: {
    idsConfig: { testMeta },
  },
} as Meta<typeof IressTableFormattedValue>;

const fourDaysAgo = new Date();
fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);

export const FormattedValue: Story = {
  render: (args) => <TableFormattedValueExample {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(TableFormattedValueExampleSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};
