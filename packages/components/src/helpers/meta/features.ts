/**
 * Features that work the same way across components, each explained on its
 * own guidelines page. A component lists the ones it supports in its meta
 * `features`, and has the prop named here. `icon` is a Material Symbol.
 */
export const COMPONENT_FEATURES = {
  analytics: {
    label: 'Analytics',
    icon: 'analytics',
    path: '/foundations/analytics',
    prop: 'analytics',
  },
} as const;

export type ComponentFeature = keyof typeof COMPONENT_FEATURES;
