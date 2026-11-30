import {
  IressButton,
  IressCard,
  IressIcon,
  IressInline,
  IressModal,
  IressPanel,
  IressStack,
  IressText,
  type IressCSSProps,
} from '@/main';
import { type MaterialSymbol } from 'material-symbols';
import { type ReactNode, useState } from 'react';

interface Subsidy {
  key: string;
  icon: MaterialSymbol;
  iconColour: IressCSSProps['color'];
  heading: string;
  description: ReactNode;
  note?: ReactNode;
}

const SUBSIDIES: Subsidy[] = [
  {
    key: 'grandparent',
    icon: 'family_restroom',
    iconColour: 'colour.system.warning.fill',
    heading: 'Additional Grandparent Subsidy',
    description:
      'To be eligible, grandparents must have 65% or more care of a child and receive an income support payment.',
  },
  {
    key: 'hardship',
    icon: 'volunteer_activism',
    iconColour: 'colour.system.danger.text',
    heading: 'Temporary Financial Hardship Subsidy',
    description:
      'To be eligible, families must have experienced a temporary financial hardship event in the last 6 months. For example, job loss, a major disaster event, death of a partner or child, family and domestic violence.',
    note: (
      <>
        Is paid for only <strong>13 weeks per event</strong>. Use Key Dates to
        apply the 13 week limit.
      </>
    ),
  },
  {
    key: 'transition',
    icon: 'request_quote',
    iconColour: 'colour.system.success.text',
    heading: 'Transition to Work Subsidy',
    description: (
      <>
        To be eligible, families must receive income of{' '}
        <strong>less than $85,279</strong>, and Transition to Work requirements,
        including approved study, active job search, paid or unpaid work or
        training, must be met.
      </>
    ),
    note: (
      <>
        May continue for only{' '}
        <strong>12 weeks after obtaining employment</strong>. Use Key Dates to
        apply the 12 week limit.
      </>
    ),
  },
];

const SubsidyCard = ({
  icon,
  iconColour,
  heading,
  description,
  note,
}: Subsidy) => (
  <IressCard
    heading={
      <IressInline gap="spacing.2" verticalAlign="middle" noWrap>
        <IressIcon
          name={icon}
          color={iconColour}
          textStyle="typography.heading.3"
        />
        <IressText element="h3" textStyle="typography.heading.4">
          {heading}
        </IressText>
      </IressInline>
    }
  >
    <IressStack gap="spacing.3">
      <IressText>{description}</IressText>
      {note && (
        <IressPanel bg="alt" p="spacing.2">
          <IressText textStyle="typography.body.sm">
            <strong>Note:</strong> {note}
          </IressText>
        </IressPanel>
      )}
    </IressStack>
  </IressCard>
);

export const SubsidyActivityTest = () => {
  const [show, setShow] = useState(true);

  return (
    <>
      <IressButton onClick={() => setShow(true)}>
        Show activity test
      </IressButton>
      <IressModal
        heading="Activity Test for Child Care Subsidy"
        show={show}
        onShowChange={setShow}
        footer={
          <IressButton mode="primary" onClick={() => setShow(false)}>
            Close
          </IressButton>
        }
      >
        <IressStack gap="spacing.5">
          {SUBSIDIES.map(({ key, ...subsidy }) => (
            <SubsidyCard key={key} {...subsidy} />
          ))}
        </IressStack>
      </IressModal>
    </>
  );
};
