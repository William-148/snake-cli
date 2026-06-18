export interface GameConfig {
  width: number;
  height: number;
  cellWidth: number;
  initialSnakeLength: number;
  initialSpeed: number;
  checkSelfCollision: boolean;
  checkBorderCollision: boolean;
}

export const DefaultConfig: GameConfig = {
  width: 40,
  height: 20,
  cellWidth: 2,
  // initialSpeed: 150,
  initialSpeed: 125,
  // initialSpeed: 100,
  // initialSpeed: 80,
  initialSnakeLength: 7,
  checkSelfCollision: true,
  checkBorderCollision: false,
};

