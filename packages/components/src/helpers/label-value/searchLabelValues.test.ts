import { searchLabelValues } from './searchLabelValues';
import {
  generateLabelValueMeta,
  MOCK_LABEL_VALUES_LENGTH,
} from '@/mocks/generateLabelValues';

describe('searchLabelValues', () => {
  it('returns all items if query is empty', () => {
    const items = searchLabelValues('', generateLabelValueMeta());
    expect(items).toHaveLength(MOCK_LABEL_VALUES_LENGTH);
  });

  it('returns no items if they do not match query', () => {
    const items = searchLabelValues('Query', generateLabelValueMeta());
    expect(items).toHaveLength(0);
  });

  it('returns no items for an empty query when all is false', () => {
    expect(
      searchLabelValues('', generateLabelValueMeta(), undefined, false),
    ).toHaveLength(0);
  });

  it('returns every match when there is no limit', () => {
    const options = Array.from({ length: 20 }, (_, index) => ({
      label: `Option ${index}`,
      value: index,
    }));
    expect(searchLabelValues('Option', options)).toHaveLength(20);
    expect(searchLabelValues('Option', options, 5)).toHaveLength(5);
  });

  it('returns matching items for query', () => {
    const items = searchLabelValues('2', generateLabelValueMeta());
    expect(items).toHaveLength(1);
  });
});
