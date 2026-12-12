import { type FormattedLabelValueMeta, type LabelValue } from '@/interfaces';
import fuzzysort from 'fuzzysort';
import { highlightQueryInLabelValue } from '@helpers/label-value/highlightQueryInLabelValue';

export const searchLabelValues = (
  query: string,
  optionsData: LabelValue[],
  resultLimit?: number,
  all = true,
): FormattedLabelValueMeta[] => {
  // fuzzysort returns every target for an empty search
  if (!query && !all) return [];

  const results = fuzzysort.go(query, optionsData, {
    key: 'label',
    // 0 is unlimited, as fuzzysort defaults to 10 results
    limit: resultLimit ?? 0,
    // 0 is any match, as fuzzysort defaults to good matches only (0.5)
    threshold: 0,
  });

  return results.map((result) => highlightQueryInLabelValue(result.obj, query));
};
