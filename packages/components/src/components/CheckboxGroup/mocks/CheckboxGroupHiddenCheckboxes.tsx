import {
  IressCheckbox,
  IressCheckboxGroup,
  IressField,
  IressIcon,
  type IressIconProps,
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

const GoalCheckbox = ({ value, label, icon }: Goal) => (
  <IressCheckbox value={value}>
    <IressStyled textAlign="center" bg="transparent" px="none" py="md" mr="-md">
      <IressStack gap="sm" horizontalAlign="center">
        <IressIcon name={icon} textStyle="typography.heading.1" />
        <IressText textStyle="typography.heading.4" noGutter>
          {label}
        </IressText>
      </IressStack>
    </IressStyled>
  </IressCheckbox>
);

export function CheckboxGroupHiddenCheckboxes() {
  return (
    <IressField
      label="I'd like to discuss the following with my financial adviser:"
      hint="Select all that apply"
    >
      <IressCheckboxGroup
        defaultValue={['home']}
        variant="card"
        name="financial-review"
        layout="inline"
      >
        {GOALS.map((goal) => (
          <GoalCheckbox key={goal.value} {...goal} />
        ))}
      </IressCheckboxGroup>
    </IressField>
  );
}
