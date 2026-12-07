import { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import {
  IressInput,
  IressInputPopover,
  IressMenu,
  IressMenuItem,
  IressText,
  IressStack,
  IressIcon,
} from '@iress-oss/ids-components';
import { latestOnly } from './latestOnly';
import { opensElsewhere } from './opensElsewhere';

interface PagefindResult {
  url: string;
  excerpt?: string;
  meta?: { title?: string; description?: string };
}

interface PagefindAPI {
  options: (opts: { excerptLength?: number }) => Promise<void>;
  init: () => Promise<void>;
  search: (
    query: string,
  ) => Promise<{ results: { data: () => Promise<PagefindResult> }[] }>;
}

let pagefind: PagefindAPI | null = null;

async function getPagefind(): Promise<PagefindAPI> {
  if (pagefind) return pagefind;
  pagefind = (await import(
    /* @vite-ignore */ `${import.meta.env.BASE_URL}pagefind/pagefind.js`
  )) as PagefindAPI;
  await pagefind.options({ excerptLength: 15 });
  await pagefind.init();
  return pagefind;
}

/** Returns the top results for a query, `[]` for a blank one, or `undefined` if search failed */
async function searchPagefind(
  query: string,
): Promise<PagefindResult[] | undefined> {
  if (!query.trim()) return [];
  try {
    const pf = await getPagefind();
    const search = await pf.search(query);
    return await Promise.all(search.results.slice(0, 8).map((r) => r.data()));
  } catch {
    return undefined;
  }
}

export function Search() {
  const [results, setResults] = useState<PagefindResult[]>([]);
  const [searchError, setSearchError] = useState(false);
  const inputRef = useRef<{
    input: HTMLInputElement | null;
    focus: () => void;
    blur: () => void;
  } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const [search] = useState(() => latestOnly(searchPagefind));

  const handleChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      // Clearing the input also goes through search, so a search still
      // running for the old text can't bring its results back
      const response = await search(e.target.value);
      if (!response.latest) return;
      const { value } = response;
      setSearchError(value === undefined);
      setResults(value ?? []);
    },
    [search],
  );

  return (
    <IressInputPopover
      activator={
        <IressInput
          ref={inputRef}
          type="search"
          aria-label="Search guidelines"
          placeholder="Search..."
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            void handleChange(e);
          }}
          variant="search"
          width="16"
          append={<IressIcon name="search" />}
        />
      }
      contentStyle={{
        width: 'overlay.md',
      }}
      align="bottom-end"
    >
      {results.length > 0 ? (
        <IressMenu>
          {results.map((r) => (
            <IressMenuItem
              key={r.url}
              element={Link}
              to={r.url?.split('#')[1]}
              onClick={(e) => {
                // The Link navigates. A modified click opens the result
                // elsewhere, so leave this page and its focus alone.
                if (opensElsewhere(e)) return;
                document
                  .querySelector<HTMLElement>('[data-pagefind-body]')
                  ?.focus({
                    focusVisible: false,
                    preventScroll: true,
                  });
              }}
            >
              <IressStack gap="none">
                <IressText element="span">
                  {r.meta?.title ?? r.url?.split('#')[1]}
                </IressText>
                {r.excerpt && (
                  <IressText
                    textStyle="typography.body.sm"
                    color="colour.neutral.70"
                    dangerouslySetInnerHTML={{ __html: r.excerpt }}
                  />
                )}
              </IressStack>
            </IressMenuItem>
          ))}
        </IressMenu>
      ) : (
        <IressText py="sm" px="md" color="colour.neutral.70" role="status">
          {searchError ? 'Search unavailable' : 'No results found'}
        </IressText>
      )}
    </IressInputPopover>
  );
}
