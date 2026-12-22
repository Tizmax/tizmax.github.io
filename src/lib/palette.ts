/** Project colours. They are the same in light and dark mode. */
export interface Palette { bg: string; line: string; soft: string; hi: string; label?: string }

const ink = '#15152E';
export const palettes = {
  blue: { bg: '#2743E3', line: '#FFFFFF', soft: '#7F92F5', hi: '#FFC72E' },
  yellow: { bg: '#FFC72E', line: ink, soft: '#D99A00', hi: '#E0341B' },
  coral: { bg: '#FF6B4A', line: ink, soft: '#FFC0B0', hi: '#FFFFFF', label: ink },
  mint: { bg: '#8FE0B8', line: ink, soft: '#D8F6E7', hi: '#2743E3' },
  pink: { bg: '#FFB3D1', line: ink, soft: '#FFFFFF', hi: '#E0341B' },
} satisfies Record<string, Palette>;

export type Color = keyof typeof palettes;
/** Inline style for a coloured surface and its text. */
export const surface = (c: Color) => `background:${palettes[c].bg};color:${palettes[c].line}`;
