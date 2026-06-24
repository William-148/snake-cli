import { Direction } from "../shared/direction";

//  . . . .
export type SnakeTheme = {
  name: string;
  head: Record<Direction, string>;
  body: Record<Direction, string>;
};

export const DefaultSnakeTheme: SnakeTheme = {
  name: "Rounded Arrow",
  head: {
    [Direction.Up]: " ",
    [Direction.Down]: " ",
    [Direction.Left]: " ",
    [Direction.Right]: " ",
  },
  body: {
    [Direction.Up]: " ",
    [Direction.Down]: " ",
    [Direction.Left]: " ",
    [Direction.Right]: " ",
  },
};

export const SnakeThemes: SnakeTheme[] = [
  DefaultSnakeTheme,
  {
    name: "Simple Arrow",
    head: {
      [Direction.Up]: " ",
      [Direction.Down]: " ",
      [Direction.Left]: " ",
      [Direction.Right]: " ",
    },
    body: {
      [Direction.Up]: " ",
      [Direction.Down]: " ",
      [Direction.Left]: " ",
      [Direction.Right]: " ",
    },
  },
  {
    name: "Sports Balls",
    head: {
      [Direction.Up]: " ",
      [Direction.Down]: " ",
      [Direction.Left]: " ",
      [Direction.Right]: " ",
    },
    body: {
      [Direction.Up]: " ",
      [Direction.Down]: " ",
      [Direction.Left]: " ",
      [Direction.Right]: " ",
    },
  },
  {
    name: "Operative Sistem",
    head: {
      [Direction.Up]: " ",
      [Direction.Down]: " ",
      [Direction.Left]: " ",
      [Direction.Right]: " ",
    },
    body: {
      [Direction.Up]: " ",
      [Direction.Down]: " ",
      [Direction.Left]: " ",
      [Direction.Right]: " ",
    },
  },
  {
    name: "Pacman",
    head: {
      [Direction.Up]: " ",
      [Direction.Down]: " ",
      [Direction.Left]: " ",
      [Direction.Right]: " ",
    },
    body: {
      [Direction.Up]: "ᗢ ",
      [Direction.Down]: "ᗣ ",
      [Direction.Left]: "ᗤ ",
      [Direction.Right]: "ᗧ ",
    },
  },
  {
    name: "Earth",
    head: {
      [Direction.Up]: " ",
      [Direction.Down]: " ",
      [Direction.Left]: " ",
      [Direction.Right]: " ",
    },
    body: {
      [Direction.Up]: " ",
      [Direction.Down]: " ",
      [Direction.Left]: " ",
      [Direction.Right]: " ",
    },
  },
  {
    name: "Asteroid",
    head: {
      [Direction.Up]: " ",
      [Direction.Down]: " ",
      [Direction.Left]: " ",
      [Direction.Right]: " ",
    },
    body: {
      [Direction.Up]: " ",
      [Direction.Down]: " ",
      [Direction.Left]: " ",
      [Direction.Right]: " ",
    },
  },

];
