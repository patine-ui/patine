/** What the `*.html.test.tsx` files use of react-dom, whose types aren't installed. */
declare module 'react-dom/server' {
  export const renderToString: (node: import('react').ReactNode) => string;
}
