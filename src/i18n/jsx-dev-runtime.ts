import { Fragment, jsx, jsxs } from './jsx-runtime';
export { Fragment };
export const jsxDEV = (type: never, props: { children?: unknown }, key?: string) => (Array.isArray(props?.children) ? jsxs : jsx)(type, props as never, key);
