import { useCallback, useEffect, useMemo, useRef } from 'react';
import { SNIPPET_RENDERED } from 'storybook/internal/docs-tools';
import { PREVIEW_SNIPPET } from '../constants';
import type { Renderer, StoryContext } from 'storybook/internal/types';
import type { SourceProps } from '@storybook/addon-docs/blocks';
import { addons } from 'storybook/preview-api';

export interface PreviewSnippetProps {
  context?: StoryContext<Renderer>;
}

interface SnippetRenderedEvent {
  source?: string;
}

interface ParametersConfig {
  docs?: {
    source?: {
      code?: string;
      transform?: SourceProps['transform'];
    };
  };
}

export const PreviewSnippet = ({ context }: PreviewSnippetProps) => {
  const sourceConfig = useMemo(
    () => (context?.parameters as ParametersConfig)?.docs?.source,
    [context?.parameters],
  );

  const code = useMemo(() => sourceConfig?.code, [sourceConfig?.code]);

  // If code has been set using `parameters.docs.source.code`, emit it as the preview snippet
  if (code) {
    addons.getChannel()?.emit(PREVIEW_SNIPPET, code);
  }

  // Counts snippet requests, so a transform that resolves after a newer
  // snippet, story change or unmount does not overwrite the latest snippet.
  const latestRequest = useRef(0);

  // Called when the automated snippet is generated
  const handleAutomatedSnippet = useCallback(
    ({ source }: SnippetRenderedEvent) => {
      // If code has been set using `parameters.docs.source.code`, do not emit the automated snippet
      if (code ?? !source) {
        return;
      }

      latestRequest.current += 1;
      const request = latestRequest.current;

      // If the transform parameter has been set `parameters.docs.source.transform`, emit the transformed snippet.
      // The transform can return a promise, so wait for it, and only emit it if no newer snippet has been requested.
      if (sourceConfig?.transform && context) {
        void Promise.resolve(sourceConfig.transform(source, context)).then(
          (transformed) => {
            if (request === latestRequest.current) {
              addons.getChannel()?.emit(PREVIEW_SNIPPET, transformed);
            }
          },
        );
      } else {
        // otherwise, emit the automated snippet
        addons.getChannel()?.emit(PREVIEW_SNIPPET, source);
      }
    },
    [code, context, sourceConfig],
  );

  useEffect(() => {
    const requests = latestRequest;
    addons.getChannel()?.on(SNIPPET_RENDERED, handleAutomatedSnippet);
    return () => {
      addons.getChannel()?.off(SNIPPET_RENDERED, handleAutomatedSnippet);
      // Discard pending transforms for the previous story or after unmount
      requests.current += 1;
    };
  }, [handleAutomatedSnippet]);

  return null;
};
