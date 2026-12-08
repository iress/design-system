import {
  IressField,
  IressIcon,
  type IressIconProps,
  IressRadio,
  IressRadioGroup,
  IressStack,
  IressStyled,
  IressText,
} from '@/main';

interface Goal {
  value: string;
  label: string;
  icon: IressIconProps['name'];
}

const GOALS: Goal[] = [
  { value: 'home', label: 'Buying my first home', icon: 'cottage' },
  { value: 'holiday', label: 'Saving for a holiday', icon: 'downhill_skiing' },
  { value: 'debt', label: 'Reducing my debt', icon: 'credit_card' },
];

const GoalRadio = ({ value, label, icon }: Goal) => (
  <IressRadio value={value}>
    <IressStyled textAlign="center" bg="transparent" px="none" py="md" mr="-md">
      <IressStack gap="sm" horizontalAlign="center">
        <IressIcon name={icon} textStyle="typography.heading.1" />
        <IressText textStyle="typography.heading.4" noGutter>
          {label}
        </IressText>
      </IressStack>
    </IressStyled>
  </IressRadio>
);

export function RadioGroupHiddenRadioButtons() {
  return (
    <IressField
      label="I'd like to discuss the following in my financial review:"
      hint="Select one option"
    >
      <IressRadioGroup
        defaultValue="home"
        required
        layout="inline"
        variant="card"
      >
        {GOALS.map((goal) => (
          <GoalRadio key={goal.value} {...goal} />
        ))}
      </IressRadioGroup>
    </IressField>
  );
}
