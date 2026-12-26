/** What a marker says. The number goes over the wire. */
export const PINS = [
  { name: 'ไปตรงนี้', hue: '#ffe08a', d: 'M7 21V4M7 5h11l-3.2 4L18 13H7' },
  { name: 'ศัตรู', hue: '#ff6b4d', d: 'M12 5.500a6.500 6.500 0 1 0 0 13a6.500 6.500 0 1 0 0-13M12 2.500v6M12 15.500v6M2.500 12h6M15.500 12h6' },
  { name: 'มีของ', hue: '#7fd6a0', d: 'M4 8.500 12 4.500l8 4v8l-8 4-8-4zM4 8.500l8 4 8-4M12 12.500v8' },
  { name: 'ระวัง', hue: '#ffb04a', d: 'M12 4 21.500 20H2.500zM12 10v4.500M12 17.200v.300' },
  { name: 'มีรถ', hue: '#8fc7ff', d: 'M3.500 16.500v-4l2.300-5.500h12.400l2.300 5.500v4zM3.500 12.500h17M6.500 16.500v2.500M17.500 16.500v2.500' },
  { name: 'รวมพล', hue: '#d9b8ff', d: 'M12 2.500v6.500M9.500 6.500 12 9l2.500-2.500M12 21.500V15M9.500 17.500 12 15l2.500 2.500M2.500 12H9M6.500 9.500 9 12l-2.500 2.500M21.500 12H15M17.500 9.500 15 12l2.500 2.500' },
] as const;
export type PinKind = 0 | 1 | 2 | 3 | 4 | 5;
export const pinKind = (v: unknown): PinKind => {
  const n = Math.floor(Number(v));
  return (n >= 0 && n < PINS.length ? n : 0) as PinKind;
};
