export enum EffectType {
  Star,
  SpeedBoost,
  Slow,
}

export type Effect = {
  symbol: string;
  color: string;
  type: EffectType;
  speedMultiplier?: number;
};

export type ActiveEffect = Effect & {
  expiresAt: number;
};

export type ActiveEffectInfo = {
  symbol: string;
  color: string;
  remainingSeconds: number;
}
