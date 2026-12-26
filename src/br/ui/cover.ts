declare const __BR_ASSET_V__: string | undefined;
const V = typeof __BR_ASSET_V__ === 'string' ? `?v=${__BR_ASSET_V__}` : '';
/** The still picture behind menus and loading, under an address that changes with the asset pack. */
export const coverUrl = () => (window as unknown as { __brCover?: string }).__brCover ?? `/assets/br/cover.jpg${V}`;
