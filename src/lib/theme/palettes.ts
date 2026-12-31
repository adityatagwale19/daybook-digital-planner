/** Surface colours for each theme. Dark mode always uses Night journal. */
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
  paper: {
    name: 'Paper',
    bg: '#EFE8DA',
    card: '#FBF7EE',
    sunk: '#F1EADC',
    line: '#D9CFBD',
    ink: '#1F1B16',
    muted: '#6E6558',
  },
  glass: {
    name: 'Glass',
    bg: '#F3F4F9',
    card: '#FFFFFF',
    sunk: '#ECEEF6',
    line: '#E1E4F0',
    ink: '#15172E',
    muted: '#5C6080',
  },
  mela: {
    name: 'Mela',
    bg: '#F7F5FF',
    card: '#FFFFFF',
    sunk: '#EFECFA',
    line: '#E3DFF3',
    ink: '#23214F',
    muted: '#6B6890',
  },
  studio: {
    name: 'Studio',
    bg: '#F6F5F2',
    card: '#FFFFFF',
    sunk: '#F0EEEA',
    line: '#E5E2DC',
    ink: '#18191C',
    muted: '#65686E',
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
  name: 'Night journal',
  bg: '#15130F',
  card: '#1F1C17',
  sunk: '#29251F',
  line: '#39342B',
  ink: '#EFE7D6',
  muted: '#A89E8B',
};

/** Accent colours: [fill, text-safe ink, soft background] for light and dark. */
type AccentTriple = [fill: string, ink: string, soft: string];

export interface Accent {
  name: string;
  light: AccentTriple;
  dark: AccentTriple;
}

export const ACCENTS = {
  olive: {
    name: 'Olive',
    light: ['#5E7A12', '#4A6110', '#EEF5C8'],
    dark: ['#C9E54C', '#D9F05A', '#2C3314'],
  },
  indigo: {
    name: 'Indigo',
    light: ['#4B4BC8', '#3A3AA6', '#E8E8FB'],
    dark: ['#8C8CF5', '#B0B0FA', '#25265A'],
  },
  rani: {
    name: 'Rani pink',
    light: ['#E62E6E', '#B81E55', '#FDE6EF'],
    dark: ['#FF5C93', '#FF8DB4', '#3A1A36'],
  },
  saffron: {
    name: 'Saffron',
    light: ['#F2780C', '#B85608', '#FFEEDC'],
    dark: ['#FF9A3D', '#FFB877', '#3A2620'],
  },
  peacock: {
    name: 'Peacock',
    light: ['#0A8F94', '#086C70', '#DDF5F5'],
    dark: ['#2CCBD0', '#71DEE1', '#14334A'],
  },
  leaf: {
    name: 'Leaf',
    light: ['#1E9E5A', '#167444', '#DFF6E9'],
    dark: ['#3DDC8A', '#7FE9B1', '#163A33'],
  },
  sky: {
    name: 'Sky',
    light: ['#3A6DF0', '#2850B8', '#E4ECFF'],
    dark: ['#7095FF', '#9DB6FF', '#1C2552'],
  },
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
