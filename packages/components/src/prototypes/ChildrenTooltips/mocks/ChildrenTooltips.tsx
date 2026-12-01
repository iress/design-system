import {
  IressButton,
  IressCard,
  IressCheckbox,
  IressInline,
  IressInput,
  IressStack,
  IressTable,
  IressTooltip,
  type IressTableColumn,
} from '@/main';
import { type ReactNode, useCallback, useMemo, useState } from 'react';

interface Child {
  id: number;
  name: string;
  dateOfBirth: string;
  dependant: boolean;
  taxAsAdult: boolean;
  educationFunding: boolean;
  schoolAge: string;
  actions?: never;
}

const SCHOOL_AGE_TOOLTIP =
  'Required for Child Care Subsidy. Subsidy may be paid until age 13, or 18 if the child has a disability.';

const MULTIPLE_BIRTH_TOOLTIP =
  'Multiple Birth Allowance: Apply extra government support allowance for families with triplets or more who receive FTB Part A (excludes twins).';

const INITIAL_CHILDREN: Child[] = [
  {
    id: 1,
    name: '',
    dateOfBirth: '',
    dependant: true,
    taxAsAdult: false,
    educationFunding: false,
    schoolAge: '',
  },
];

const InfoTooltip = ({
  label,
  tooltipText,
}: {
  label: string;
  tooltipText: string;
}) => (
  <IressTooltip tooltipText={tooltipText} align="top">
    <IressButton icon="info" mode="muted" compact>
      {label}
    </IressButton>
  </IressTooltip>
);

const WithInfo = ({
  children,
  ...info
}: {
  children: ReactNode;
  label: string;
  tooltipText: string;
}) => (
  <IressInline gap="spacing.1" verticalAlign="middle" noWrap>
    {children}
    <InfoTooltip {...info} />
  </IressInline>
);

export const ChildrenTooltips = () => {
  const [children, setChildren] = useState(INITIAL_CHILDREN);

  const removeChild = useCallback((id?: number) => {
    setChildren((current) => current.filter((child) => child.id !== id));
  }, []);

  const columns = useMemo<IressTableColumn<Child>[]>(
    () => [
      {
        key: 'name',
        noWrap: true,
        label: 'Child name',
        format: (value: string, row?: Child) => (
          <IressInput
            aria-label={`Child name, row ${row?.id}`}
            placeholder="Child name"
            width="10"
            defaultValue={value}
          />
        ),
      },
      {
        key: 'dateOfBirth',
        noWrap: true,
        label: 'Date of birth',
        format: (value: string, row?: Child) => (
          <IressInput
            type="date"
            width="10"
            aria-label={`Date of birth, row ${row?.id}`}
            defaultValue={value}
          />
        ),
      },
      {
        key: 'dependant',
        noWrap: true,
        label: 'Dependant',
        format: (value: boolean, row?: Child) => (
          <IressInline gap="spacing.2" verticalAlign="middle" noWrap>
            <IressCheckbox defaultChecked={value} hiddenLabel>
              Dependant, row {row?.id}
            </IressCheckbox>
            <IressInput
              aria-label={`Dependant to age, row ${row?.id}`}
              placeholder="To age"
              width="6"
            />
          </IressInline>
        ),
      },
      {
        key: 'taxAsAdult',
        noWrap: true,
        label: 'Tax as adult',
        textAlign: 'center',
        format: (value: boolean, row?: Child) => (
          <IressCheckbox defaultChecked={value} hiddenLabel>
            Tax as adult, row {row?.id}
          </IressCheckbox>
        ),
      },
      {
        key: 'educationFunding',
        noWrap: true,
        label: 'Education funding',
        textAlign: 'center',
        format: (value: boolean, row?: Child) => (
          <IressCheckbox defaultChecked={value} hiddenLabel>
            Education funding, row {row?.id}
          </IressCheckbox>
        ),
      },
      {
        key: 'schoolAge',
        noWrap: true,
        label: (
          <WithInfo label="About school age" tooltipText={SCHOOL_AGE_TOOLTIP}>
            School age
          </WithInfo>
        ),
        format: (value: string, row?: Child) => (
          <IressInput
            aria-label={`School age, row ${row?.id}`}
            defaultValue={value}
            width="6"
          />
        ),
      },
      {
        key: 'actions',
        noWrap: true,
        label: 'Actions',
        textAlign: 'right',
        format: (_value: never, row?: Child) => (
          <IressButton
            icon="delete"
            mode="muted"
            status="danger"
            compact
            onClick={() => removeChild(row?.id)}
          >
            Remove child {row?.id}
          </IressButton>
        ),
      },
    ],
    [removeChild],
  );

  return (
    <IressStack gap="spacing.6" pt="spacing.10">
      <IressCard p="none">
        <IressTable
          caption="Children"
          hiddenCaption
          columns={columns}
          rows={children}
          empty="No children added."
        />
      </IressCard>
      <WithInfo
        label="About Multiple Birth Allowance"
        tooltipText={MULTIPLE_BIRTH_TOOLTIP}
      >
        <IressCheckbox>Multiple Birth Allowance</IressCheckbox>
      </WithInfo>
    </IressStack>
  );
};
