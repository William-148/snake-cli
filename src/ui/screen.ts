import blessed from 'neo-blessed';

export const Screen = blessed.screen({
  smartCSR: true,
  fullUnicode: true,
  title: 'Snake Game'
});

