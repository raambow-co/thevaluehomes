export type BrickTone = 'terracotta' | 'burnt' | 'warm' | 'espresso';

export interface BrickBlueprint {
  readonly id: number;
  readonly row: number;
  readonly col: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly tone: BrickTone;
  readonly delayMs: number;
}

export interface AnimatedBrick extends BrickBlueprint {
  currentY: number;
  velocityY: number;
  opacity: number;
  scale: number;
  settled: boolean;
  settleTimeMs: number | null;
  hoverGlow: number;
}

export interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  color: string;
}

export type BuildPhase = 'building' | 'complete' | 'resetting';

export interface MasonryStats {
  placedCount: number;
  totalCount: number;
  phase: BuildPhase;
}
