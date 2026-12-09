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
  { value: 'retirement', label: 'Retirement', icon: 'houseboat' },
  { value: 'home', label: 'Buying my first home', icon: 'cottage' },
  { value: 'holiday', label: 'Saving for a holiday', icon: 'downhill_skiing' },
  {
    value: 'education',
    label: "Saving for my child's education",
    icon: 'school',
  },
  {
    value: 'emergency',
    label: 'Saving for emergency',
    icon: 'medical_services',
  },
  {
    value: 'hobby',
    label: 'Spending more time on my hobbies',
    icon: 'pedal_bike',
  },
  { value: 'debt', label: 'Reducing my debt', icon: 'trending_down' },
  { value: 'business', label: 'Starting a business', icon: 'business_center' },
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

export function RadioGroupCustomLayout() {
  return (
    <IressField
      label="I'd like to discuss the following in my financial review:"
      hint="Select one option"
    >
      <IressRadioGroup
        name="financial-review"
        required
        layout="block"
        variant="card"
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gridAutoRows: '1fr',
            gridGap: '0.75rem',
            width: '100%',
            padding: '0.5rem',
            border: '1px dashed hsl(43deg 100% 45%)',
            resize: 'horizontal',
            overflow: 'auto',
          }}
        >
          {GOALS.map((goal) => (
            <GoalRadio key={goal.value} {...goal} />
          ))}
        </div>
      </IressRadioGroup>
    </IressField>
  );
}
