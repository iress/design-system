import {
  IressButton,
  IressDivider,
  IressIcon,
  IressIconProvider,
  IressInline,
  IressInput,
  IressStack,
  IressTable,
  IressTag,
  IressText,
  IressToggle,
  IressTooltip,
  useAutocompleteSearch,
  type LabelValueMeta,
} from '@/main';
import React, { useMemo, useState } from 'react';
import type { MaterialSymbol } from 'material-symbols';
import { getMaterialSymbolsListCached } from '../helpers/getMaterialSymbolsList';

export function IconBrowser() {
  const [query, setQuery] = useState('');
  const [showFilled, setShowFilled] = useState(false);
  const [showAllIcons, setShowAllIcons] = useState(false);
  const [allIcons, setAllIcons] = useState<LabelValueMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedIcon, setCopiedIcon] = useState<string | null>(null);

  // Load icons on mount
  React.useEffect(() => {
    getMaterialSymbolsListCached()
      .then((symbols) => {
        const iconData: LabelValueMeta[] = symbols.map((name) => ({
          label: name,
          value: name,
        }));
        setAllIcons(iconData);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Failed to load Material Symbols:', error);
        setLoading(false);
      });
  }, []);

  const {
    debouncedQuery,
    loading: searching,
    results,
  } = useAutocompleteSearch({
    debounceThreshold: 0,
    initialOptions: allIcons,
    options: allIcons,
    query,
  });

  const handleCopyIconName = (iconName: string) => {
    void navigator.clipboard.writeText(iconName);
    setCopiedIcon(iconName);
    setTimeout(() => setCopiedIcon(null), 2000);
  };

  const columns = useMemo(
    () => [
      {
        key: 'value',
        label: 'Preview',
        width: '80px',
        format: (name: MaterialSymbol) => (
          <IressIcon
            name={name}
            filled={showFilled}
            textStyle="typography.heading.3"
          />
        ),
      },
      {
        key: debouncedQuery ? 'formattedLabel' : 'label',
        label: 'Name (click to copy)',
        format: (name: MaterialSymbol) => {
          if (copiedIcon === name) {
            return <IressTag>✓ Copied!</IressTag>;
          }

          return (
            <IressTag onClick={() => handleCopyIconName(name)}>{name}</IressTag>
          );
        },
      },
    ],
    [showFilled, copiedIcon, debouncedQuery],
  );

  const displayedResults = useMemo(() => {
    // If searching or showing all icons, display full results
    if (showAllIcons) {
      return results;
    }
    // Otherwise, limit to first 100 icons
    return results.slice(0, 100);
  }, [results, showAllIcons]);

  const caption = useMemo(() => {
    if (loading) return 'Loading icons...';
    if (searching) return 'Searching...';

    let append = 'total';

    if (debouncedQuery) {
      append = `matching "${debouncedQuery}"`;
    }

    if (!showAllIcons) {
      if (results.length < 100) {
        return `Material Symbols (${results.length} ${append})`;
      }

      return `Material Symbols (showing first 100 of ${results.length} ${append})`;
    }

    return `Material Symbols (${results.length} ${append})`;
  }, [loading, searching, debouncedQuery, results.length, showAllIcons]);

  return (
    <IressIconProvider noSubsetting>
      <IressStack gap="xs">
        <IressStack gap="sm">
          <IressInput
            clearable
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery('')}
            placeholder="Search by name (e.g., home, arrow, settings)..."
            type="search"
            prepend={<IressIcon name="search" />}
            loading={searching || loading}
            variant="search"
          />
          <IressInline
            gap="md"
            horizontalAlign="between"
            verticalAlign="middle"
          >
            <IressText color="muted">
              Click any icon name to copy it to clipboard
            </IressText>
            <IressInline gap="md" verticalAlign="middle">
              <IressToggle checked={showFilled} onChange={setShowFilled}>
                Show filled variant
              </IressToggle>
              <IressToggle checked={showAllIcons} onChange={setShowAllIcons}>
                Show all icons{' '}
                <IressTooltip tooltipText="Enable to use browser search (Ctrl+F/Cmd+F) for easier browsing">
                  <IressButton mode="muted">
                    <IressIcon name="info-circle" />
                  </IressButton>
                </IressTooltip>
              </IressToggle>
            </IressInline>
          </IressInline>
        </IressStack>

        <IressTable
          caption={caption}
          columns={columns}
          rows={displayedResults}
          empty={loading ? 'Loading icons...' : 'No icons found'}
          scope="col"
          compact
        />
      </IressStack>
      <IressDivider my="spacing.10" />
    </IressIconProvider>
  );
}
