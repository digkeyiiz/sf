const raw = (import.meta.env.VITE_API_URL as string | undefined)?.trim() ?? '';
/** Base URL of the multiplayer game server (empty = same-origin for local dev & all-in-one hosting). */
export const API_BASE = raw.replace(/\/+$/, '');
export const apiUrl = (path: string) => (API_BASE ? `${API_BASE}${path}` : path);
