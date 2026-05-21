export const palette = {
  light: {
    background: '#f4f7fb',
    surface: '#ffffff',
    elevated: '#eef3fa',
    text: '#122033',
    muted: '#5d6d83',
    border: '#d6e0ed',
    credit: '#246bfd',
    debit: '#00a37a',
    debt: '#df4a63',
    available: '#159b54',
    warning: '#e38a17',
    chart: '#7c4dff',
  },
  dark: {
    background: '#08111d',
    surface: '#101c2d',
    elevated: '#17263a',
    text: '#edf4ff',
    muted: '#9aaac0',
    border: '#26384f',
    credit: '#70a0ff',
    debit: '#3fd2aa',
    debt: '#ff7187',
    available: '#5ed58b',
    warning: '#ffbd59',
    chart: '#b093ff',
  },
};

export type Palette = typeof palette.light;

export const cardColors = ['#246bfd', '#00a37a', '#df4a63', '#7c4dff', '#e38a17'];

export const getPalette = (dark: boolean) => (dark ? palette.dark : palette.light);
