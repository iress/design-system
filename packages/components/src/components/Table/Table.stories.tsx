import { type Meta, type StoryObj } from '@storybook/react-vite';
import { IressTable } from '.';
import { IressButton } from '../Button';
import { TableCustomColumns } from './mocks/TableCustomColumns';
import TableCustomColumnsSource from './mocks/TableCustomColumns.tsx?raw';
import { TableFormats } from './mocks/TableFormats';
import TableFormatsSource from './mocks/TableFormats.tsx?raw';
import { TableFiltering } from './mocks/TableFiltering';
import TableFilteringSource from './mocks/TableFiltering.tsx?raw';
import { TableFilteringServerSide } from './mocks/TableFilteringServerSide';
import TableFilteringServerSideSource from './mocks/TableFilteringServerSide.tsx?raw';
import { TableSorting } from './mocks/TableSorting';
import TableSortingSource from './mocks/TableSorting.tsx?raw';
import { TableSortingFn } from './mocks/TableSortingFn';
import TableSortingFnSource from './mocks/TableSortingFn.tsx?raw';
import { TableVirtualised } from './mocks/TableVirtualised';
import TableVirtualisedSource from './mocks/TableVirtualised.tsx?raw';
import { TableCompact } from './mocks/TableCompact';
import TableCompactSource from './mocks/TableCompact.tsx?raw';
import { TableColumnReference } from './mocks/TableColumnReference';
import { type Row } from '@tanstack/react-table';
import {
  componentStoryMeta,
  withJsxTransformer,
  disableArgTypes,
  withSource,
  mergeStorybookConfig,
  reactNodeArgType,
} from '@iress-oss/ids-storybook-config';
import { IressPill } from '../Pill';
import componentMeta from './meta';

type Story = StoryObj<typeof IressTable>;

export default {
  title: 'Components/Table',
  component: IressTable,
  ...componentStoryMeta(componentMeta, {
    argTypes: {
      ...mergeStorybookConfig(disableArgTypes(['children']), {
        children: reactNodeArgType,
      }),
      empty: reactNodeArgType,
    },
    parameters: {
      ...withJsxTransformer({
        sortProps: false,
      }),
    },
  }),
} as Meta<typeof IressTable>;

export const AutomaticColumns: Story = {
  args: {
    caption: 'My investments',
    rows: [
      {
        investment_name: 'Artemis Fund Managers Limited',
        cost: 23898,
        investmentDate: '2019-09-23',
        totalPercentage: 24.8,
      },
      {
        investment_name: 'CASH.CASH',
        cost: 49751.4,
        investmentDate: '2020-06-28',
        totalPercentage: 49,
      },
      {
        investment_name: 'VODAFONE GRP',
        cost: 26382.456,
        investmentDate: '2019-02-05',
        totalPercentage: 26.2,
      },
    ],
  },
};

export const CustomColumns: Story = {
  ...AutomaticColumns,
  args: {},
  argTypes: {
    ...disableArgTypes(['caption', 'rows', 'columns']),
  },
  render: (args) => <TableCustomColumns {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(TableCustomColumnsSource, { stripImports: true }),
  },
};

export const Formats: Story = {
  args: {},
  argTypes: {
    ...disableArgTypes(['caption', 'rows', 'columns']),
  },
  render: (args) => <TableFormats {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(TableFormatsSource, { stripImports: true }),
  },
};

export const Sorting: Story = {
  ...CustomColumns,
  render: (args) => <TableSorting {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(TableSortingSource, { stripImports: true }),
  },
};

export const CustomSortingLogic: Story = {
  ...CustomColumns,
  render: (args) => <TableSortingFn {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(TableSortingFnSource, { stripImports: true }),
  },
};

export const Filtering: Story = {
  ...CustomColumns,
  render: (args) => <TableFiltering {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(TableFilteringSource, { stripImports: true }),
  },
};

export const ServerSideFiltering: Story = {
  ...CustomColumns,
  render: (args) => <TableFilteringServerSide {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(TableFilteringServerSideSource, { stripImports: true }),
  },
  tags: ['recipe'],
};

export const Width: Story = {
  args: {
    caption: 'My investments',
    rows: [
      {
        investment_name: 'Artemis Fund Managers Limited',
        cost: 23898,
        investmentDate: '2019-09-23',
        totalPercentage: 24.8,
      },
      {
        investment_name: 'CASH.CASH',
        cost: 49751.4,
        investmentDate: '2020-06-28',
        totalPercentage: 49,
      },
      {
        investment_name: 'VODAFONE GRP',
        cost: 26382.456,
        investmentDate: '2019-02-05',
        totalPercentage: 26.2,
      },
    ],
    columns: [
      {
        key: 'investment_name',
        label: 'Investment',
        width: '450px',
      },
      {
        key: 'cost',
        label: 'Cost',
        width: '220px',
      },
      { key: 'investmentDate', label: 'Investment date', width: '220px' },
      { key: 'totalPercentage', label: 'Share', format: 'percent' },
    ],
  },
};

export const Alignment: Story = {
  args: {
    caption: 'My investments',
    rows: [
      {
        investment_name: 'Artemis Fund Managers Limited',
        cost: 23898,
        investmentDate: '2019-09-23',
        totalPercentage: 24.8,
      },
      {
        investment_name: 'CASH.CASH',
        cost: 49751.4,
        investmentDate: '2020-06-28',
        totalPercentage: 49,
      },
      {
        investment_name: 'VODAFONE GRP',
        cost: 26382.456,
        investmentDate: '2019-02-05',
        totalPercentage: 26.2,
      },
    ],
    columns: [
      {
        key: 'investment_name',
        label: 'Investment (left)',
        textAlign: 'left',
      },
      {
        key: 'cost',
        label: 'Cost (center)',
        textAlign: 'center',
        format: 'currency',
      },
      {
        key: 'investmentDate',
        label: 'Date (center)',
        textAlign: 'center',
        format: 'date',
      },
      {
        key: 'totalPercentage',
        label: 'Share (right)',
        textAlign: 'right',
        format: 'percent',
      },
    ],
  },
};

export const Dividers: Story = {
  args: {
    caption: 'My investments',
    rows: [
      {
        investment_name: 'Artemis Fund Managers Limited',
        cost: 23898,
        investmentDate: '2019-09-23',
        totalPercentage: 24.8,
      },
      {
        investment_name: 'CASH.CASH',
        cost: 49751.4,
        investmentDate: '2020-06-28',
        totalPercentage: 49,
      },
      {
        investment_name: 'VODAFONE GRP',
        cost: 26382.456,
        investmentDate: '2019-02-05',
        totalPercentage: 26.2,
      },
    ],
    columns: [
      {
        key: 'investment_name',
        label: 'Investment',
        divider: true,
      },
      {
        key: 'investmentDate',
        label: 'Date',
        format: 'date',
      },
      {
        key: 'totalPercentage',
        label: 'Share',
        format: 'percent',
      },
      {
        key: 'cost',
        label: 'Cost',
        format: 'currency',
      },
    ],
  },
};

export const HighlightOnHover: Story = {
  args: {
    caption: 'My investments',
    rows: [
      {
        investment_name: 'Artemis Fund Managers Limited',
        cost: 23898,
        investmentDate: '2019-09-23',
        totalPercentage: 24.8,
      },
      {
        investment_name: 'CASH.CASH',
        cost: 49751.4,
        investmentDate: '2020-06-28',
        totalPercentage: 49,
      },
      {
        investment_name: 'VODAFONE GRP',
        cost: 26382.456,
        investmentDate: '2019-02-05',
        totalPercentage: 26.2,
      },
    ],
    hover: true,
  },
};

export const Alternate: Story = {
  args: {
    caption: 'My investments',
    rows: [
      {
        investment_name: 'Artemis Fund Managers Limited',
        cost: 23898,
        investmentDate: '2019-09-23',
        totalPercentage: 24.8,
      },
      {
        investment_name: 'CASH.CASH',
        cost: 49751.4,
        investmentDate: '2020-06-28',
        totalPercentage: 49,
      },
      {
        investment_name: 'VODAFONE GRP',
        cost: 26382.456,
        investmentDate: '2019-02-05',
        totalPercentage: 26.2,
      },
    ],
    alternate: true,
  },
};

export const RemoveRowBorders: Story = {
  args: {
    caption: 'My investments',
    rows: [
      {
        investment_name: 'Artemis Fund Managers Limited',
        cost: 23898,
        investmentDate: '2019-09-23',
        totalPercentage: 24.8,
      },
      {
        investment_name: 'CASH.CASH',
        cost: 49751.4,
        investmentDate: '2020-06-28',
        totalPercentage: 49,
      },
      {
        investment_name: 'VODAFONE GRP',
        cost: 26382.456,
        investmentDate: '2019-02-05',
        totalPercentage: 26.2,
      },
    ],
    alternate: true,
    removeRowBorders: true,
  },
};

export const Scope: Story = {
  args: {
    caption: 'My investments',
    rows: [
      {
        investment_name: 'Artemis Fund Managers Limited',
        cost: 23898,
        investmentDate: '2019-09-23',
        totalPercentage: 24.8,
      },
      {
        investment_name: 'CASH.CASH',
        cost: 49751.4,
        investmentDate: '2020-06-28',
        totalPercentage: 49,
      },
      {
        investment_name: 'VODAFONE GRP',
        cost: 26382.456,
        investmentDate: '2019-02-05',
        totalPercentage: 26.2,
      },
    ],
    scope: 'col',
  },
};

export const HiddenHeader: Story = {
  args: {
    caption: 'My investments',
    rows: [
      {
        investment_name: 'Artemis Fund Managers Limited',
        cost: 23898,
        investmentDate: '2019-09-23',
        totalPercentage: 24.8,
      },
      {
        investment_name: 'CASH.CASH',
        cost: 49751.4,
        investmentDate: '2020-06-28',
        totalPercentage: 49,
      },
      {
        investment_name: 'VODAFONE GRP',
        cost: 26382.456,
        investmentDate: '2019-02-05',
        totalPercentage: 26.2,
      },
    ],
    hiddenHeader: true,
  },
};

export const RichRows: Story = {
  args: {
    caption: 'My rich investments',
    rows: [
      {
        investment_name: (
          <IressButton>Artemis Fund Managers Limited</IressButton>
        ),
        cost: '$23,898',
        investmentDate: '2019/09/23',
        totalPercentage: <IressPill mode="20">24.8%</IressPill>,
      },
      {
        investment_name: <IressButton>CASH.CASH</IressButton>,
        cost: '$49,751.40',
        investmentDate: '2020/06/28',
        totalPercentage: <IressPill mode="30">49%</IressPill>,
      },
      {
        investment_name: <IressButton>VODAFONE GRP</IressButton>,
        cost: '$26,382.46',
        investmentDate: '2019/02/05',
        totalPercentage: <IressPill mode="40">26.2%</IressPill>,
      },
    ],
  },
};

export const EmptyState: Story = {
  args: {
    columns: [
      {
        key: 'investment_name',
        label: 'Investment',
        divider: true,
      },
      {
        key: 'investmentDate',
        label: 'Date',
        format: 'date',
      },
      {
        key: 'totalPercentage',
        label: 'Share',
        format: 'percent',
      },
      {
        key: 'cost',
        label: 'Cost',
        textAlign: 'right',
        format: 'currency',
      },
    ],
    empty: 'This table has no data',
    rows: [],
  },
};

export const Static: Story = {
  args: {
    caption: 'My investments',
    children: [
      <thead key="thead">
        <tr>
          <th>Investment</th>
          <th>Cost</th>
          <th>Investment date</th>
          <th>Share</th>
        </tr>
      </thead>,
      <tbody key="tbody">
        <tr>
          <th>Artemis Fund Managers Limited</th>
          <td>$23,898</td>
          <td>2019/09/23</td>
          <td>24.8%</td>
        </tr>
        <tr>
          <th>CASH.CASH</th>
          <td>$49,751.40</td>
          <td>2020/06/28</td>
          <td>49%</td>
        </tr>
        <tr>
          <th>VODAFONE GRP</th>
          <td>$26,382.46</td>
          <td>2019/02/05</td>
          <td>26.2%</td>
        </tr>
      </tbody>,
    ],
  },
};

export const RowProps: Story = {
  args: {
    caption: 'My investments',
    rows: [
      {
        investment_name: 'Artemis Fund Managers Limited',
        cost: 23898,
        investmentDate: '2019-09-23',
        totalPercentage: 24.8,
      },
      {
        investment_name: 'CASH.CASH',
        cost: 49751.4,
        investmentDate: '2020-06-28',
        totalPercentage: 49,
      },
      {
        investment_name: 'VODAFONE GRP',
        cost: 26382.456,
        investmentDate: '2019-02-05',
        totalPercentage: 26.2,
      },
    ],
    rowProps: (row: Row<{ cost?: number }>) => ({
      bg:
        row.original.cost && row.original.cost > 30000
          ? 'colour.neutral.10'
          : 'colour.system.success.surface',
    }),
  },
  parameters: {
    ...withJsxTransformer({
      functionValue: (functionString: string) => {
        return functionString.toString().replace(/3e4/g, '30000');
      },
      showFunctions: true,
    }),
  },
};

export const Compact: Story = {
  render: (args) => <TableCompact {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(TableCompactSource, {
      stripImports: true,
      stripExportFunction: true,
    }),
  },
};

export const Virtualised: Story = {
  args: {},
  argTypes: {
    ...disableArgTypes(['caption', 'rows', 'columns']),
  },
  render: (args) => <TableVirtualised {...args} />,
  parameters: {
    controls: { disable: true },
    ...withSource(TableVirtualisedSource, { stripImports: true }),
  },
};

export const ColumnAPI: Story = {
  tags: ['reference'],
  render: (args) => <TableColumnReference {...args} />,
  parameters: {
    controls: { disable: true },
  },
};
