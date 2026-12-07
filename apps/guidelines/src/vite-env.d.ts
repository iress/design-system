/// <reference types="vite/client" />

declare module 'virtual:ai-pages' {
  const aiPages: {
    /** Raw GitHub URL of packages/components/.ai on the build branch */
    baseUrl: string;
    /** Guidelines routes (e.g. `components/button`) with a markdown version */
    pages: string[];
  };
  export default aiPages;
}

/** Version of @iress-oss/ids-components the site documents */
declare const __IDS_VERSION__: string;
