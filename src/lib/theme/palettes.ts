/** Surface colours for each theme. Dark mode always uses Graphite. */
export interface Surface {
  name: string;
  bg: string;
  card: string;
  sunk: string;
  line: string;
  ink: string;
  muted: string;
}

export const LIGHT_THEMES = {
  studio: {
    name: 'Studio',
    bg: '#F6F5F2',
    card: '#FFFFFF',
    sunk: '#F0EEEA',
    line: '#E5E2DC',
    ink: '#18191C',
    muted: '#65686E',
  },
  paper: {
    name: 'Paper',
    bg: '#F5F2EC',
    card: '#FFFDF9',
    sunk: '#EEEAE2',
    line: '#E3DED4',
    ink: '#1C1B18',
    muted: '#6A665E',
  },
  mist: {
    name: 'Mist',
    bg: '#F2F4F6',
    card: '#FFFFFF',
    sunk: '#E9EDF1',
    line: '#DDE2E8',
    ink: '#151A21',
    muted: '#5F6874',
  },
} satisfies Record<string, Surface>;

export const DARK_THEME: Surface = {
  name: 'Graphite',
  bg: '#0F1012',
  card: '#17181B',
  sunk: '#1F2024',
  line: '#2A2C31',
  ink: '#EDEDED',
  muted: '#9A9DA3',
};

/** Accent colours: [fill, text-safe ink, soft background] for light and dark. */
type AccentTriple = [fill: string, ink: string, soft: string];

export interface Accent {
  name: string;
  light: AccentTriple;
  dark: AccentTriple;
}

export const ACCENTS = {
  orange: {
    name: 'Orange',
    light: ['#E0652B', '#B4491A', '#FBEDE4'],
    dark: ['#F08A52', '#F5A57A', '#2E1F17'],
  },
  rose: {
    name: 'Rose',
    light: ['#C2416B', '#9A3254', '#FBE8EE'],
    dark: ['#EE7A9E', '#F4A0BA', '#2E1820'],
  },
  plum: {
    name: 'Plum',
    light: ['#7A4A86', '#633A6E', '#F1E9F3'],
    dark: ['#B58BC0', '#CFB0D7', '#261C29'],
  },
  violet: {
    name: 'Violet',
    light: ['#6B4FC8', '#523AA0', '#EEEAFB'],
    dark: ['#A28BF0', '#BDABF5', '#211B33'],
  },
  blue: {
    name: 'Blue',
    light: ['#3D6FB4', '#2F5893', '#E7EEF8'],
    dark: ['#7BA4DD', '#A6C3EA', '#18222F'],
  },
  teal: {
    name: 'Teal',
    light: ['#14808A', '#0F646C', '#E0F2F3'],
    dark: ['#4CC1CB', '#7FD5DC', '#12282A'],
  },
  sage: {
    name: 'Sage',
    light: ['#4F7A5A', '#3E6248', '#E8F0EA'],
    dark: ['#7FAF89', '#A3CBAB', '#1C2A20'],
  },
  gold: {
    name: 'Gold',
    light: ['#B07A12', '#8A5F0C', '#FAF0DA'],
    dark: ['#E3B34F', '#EDC878', '#2B2312'],
  },
  mono: {
    name: 'Mono',
    light: ['#18191C', '#18191C', '#ECEBE8'],
    dark: ['#EDEDED', '#EDEDED', '#26272B'],
  },
} satisfies Record<string, Accent>;

export type LightThemeId = keyof typeof LIGHT_THEMES;
export type AccentId = keyof typeof ACCENTS;
