import { IressSelect } from '@/main';

const FOOD_OPTIONS = [
  {
    label: 'Fruits',
    children: [
      { label: 'Apple', value: 'apple' },
      { label: 'Banana', value: 'banana' },
      { label: 'Orange', value: 'orange' },
      { label: 'Strawberry', value: 'strawberry' },
    ],
  },
  {
    label: 'Vegetables',
    children: [
      { label: 'Carrot', value: 'carrot' },
      { label: 'Broccoli', value: 'broccoli' },
      { label: 'Spinach', value: 'spinach' },
    ],
  },
];

const searchFood = async (query: string) => {
  if (!query) return Promise.resolve(FOOD_OPTIONS);

  return Promise.resolve(
    FOOD_OPTIONS.map((group) => ({
      ...group,
      children: group.children.filter((item) =>
        item.label.toLowerCase().includes(query.toLowerCase()),
      ),
    })).filter((group) => group.children.length > 0),
  );
};

export function SelectGroupedWithSearch() {
  return (
    <IressSelect
      placeholder="Select a food"
      options={searchFood}
      container={document.body}
    />
  );
}
