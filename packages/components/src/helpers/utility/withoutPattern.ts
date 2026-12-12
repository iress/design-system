/**
 * Removes `pattern` from a pattern component's props, keeping their type.
 *
 * Pattern components (eg. `IressForm`, `IressLoading`) choose what to render
 * from `pattern`. Narrow on `props.pattern` first, then pass
 * `withoutPattern(props)` to the chosen component, so its props are typed
 * without casting and `pattern` doesn't reach the DOM.
 *
 * @example
 * if (props.pattern === 'long') return <LongForm {...withoutPattern(props)} />;
 */
export const withoutPattern = <P extends { pattern?: unknown }>({
  pattern: _pattern,
  ...props
}: P): Omit<P, 'pattern'> => props;
