import React, { useEffect, useRef, useCallback } from 'react';
import type {
  AnimatedBrick,
  BrickBlueprint,
  BrickTone,
  BuildPhase,
  DustParticle,
  MasonryStats,
} from '../types/masonry';

interface BrickByBrickCanvasProps {
  onProgress?: (stats: MasonryStats) => void;
  replaySignal?: number;
}

const TONE_PALETTE: Record<BrickTone, { fill: string; highlight: string }> = {
  terracotta: {
    fill: '#D55B2B',
    highlight: '#E5794E',
  },
  burnt: {
    fill: '#C64D1F',
    highlight: '#D96638',
  },
  warm: {
    fill: '#DF6D3D',
    highlight: '#EB885D',
  },
  espresso: {
    fill: '#543929',
    highlight: '#6E4E3B',
  },
};

const CANVAS_WIDTH = 520;
const CANVAS_HEIGHT = 176;

/**
 * Generates an architectural pitched-roof + running-bond brick wall blueprint
 * centered inside the canvas, echoing the Value Homes logo.
 */
function createArchitecturalBlueprint(): BrickBlueprint[] {
  const bricks: BrickBlueprint[] = [];
  const brickW = 40;
  const brickH = 15;
  const gap = 4;
  const rows = 7;
  const maxCols = 9;

  const baseBottomY = CANVAS_HEIGHT - 14;
  const totalWallWidth = maxCols * brickW + (maxCols - 1) * gap;
  const startX = (CANVAS_WIDTH - totalWallWidth) / 2;

  let id = 0;

  const rowConfigs: Array<{ startCol: number; count: number; offsetHalf: boolean }> = [
    { startCol: 0, count: 9, offsetHalf: false },
    { startCol: 0, count: 8, offsetHalf: true },
    { startCol: 0, count: 9, offsetHalf: false },
    { startCol: 1, count: 6, offsetHalf: true },
    { startCol: 1, count: 6, offsetHalf: false },
    { startCol: 2, count: 4, offsetHalf: true },
    { startCol: 2, count: 4, offsetHalf: false },
  ];

  const tones: BrickTone[] = ['terracotta', 'burnt', 'warm', 'terracotta'];
  let orderIndex = 0;

  for (let row = 0; row < rows; row++) {
    const cfg = rowConfigs[row];
    const y = baseBottomY - (row + 1) * brickH - row * gap;
    const halfShift = cfg.offsetHalf ? (brickW + gap) / 2 : 0;

    for (let i = 0; i < cfg.count; i++) {
      const col = cfg.startCol + i;
      const x = startX + col * (brickW + gap) + halfShift;

      const isKeystone = row === rows - 1 && (i === 1 || i === 2);
      const tone: BrickTone = isKeystone
        ? 'espresso'
        : tones[(row * 3 + i) % tones.length];

      const delayMs = 40 + orderIndex * 48;
      orderIndex++;

      bricks.push({
        id: id++,
        row,
        col,
        x,
        y,
        width: brickW,
        height: brickH,
        tone,
        delayMs,
      });
    }
  }

  return bricks;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export const BrickByBrickCanvas: React.FC<BrickByBrickCanvasProps> = ({
  onProgress,
  replaySignal = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -1000,
    y: -1000,
    active: false,
  });

  const spawnDust = useCallback((particles: DustParticle[], brick: AnimatedBrick) => {
    const count = 5;
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      particles.push({
        x: brick.x + brick.width / 2 + side * (Math.random() * brick.width * 0.45),
        y: brick.y + brick.height,
        vx: side * (0.3 + Math.random() * 0.65),
        vy: -(0.18 + Math.random() * 0.45),
        radius: 1.1 + Math.random() * 1.2,
        alpha: 0.4,
        color: brick.tone === 'espresso' ? '#543929' : '#D55B2B',
      });
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_WIDTH * dpr;
    canvas.height = CANVAS_HEIGHT * dpr;

    const blueprint = createArchitecturalBlueprint();
    let bricks: AnimatedBrick[] = [];
    let particles: DustParticle[] = [];
    let startTime = performance.now();
    let phase: BuildPhase = 'building';
    let completeTimestamp: number | null = null;
    let rafId = 0;
    let lastReportedPlaced = -1;
    let lastReportedPhase: BuildPhase | null = null;

    const initCycle = (now: number) => {
      bricks = blueprint.map((b) => ({
        ...b,
        currentY: b.y - 34,
        velocityY: 0,
        opacity: 0,
        scale: 0.94,
        settled: false,
        settleTimeMs: null,
        hoverGlow: 0,
      }));
      particles = [];
      startTime = now;
      phase = 'building';
      completeTimestamp = null;
    };

    initCycle(startTime);

    const renderFrame = (now: number) => {
      const elapsed = now - startTime;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Pure crisp white background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Subtle architectural baseline rule
      const baselineY = CANVAS_HEIGHT - 11;
      ctx.strokeStyle = 'rgba(84, 57, 41, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(48, baselineY);
      ctx.lineTo(CANVAS_WIDTH - 48, baselineY);
      ctx.stroke();

      // Subtle architectural roof-line guide
      ctx.save();
      ctx.strokeStyle = 'rgba(84, 57, 41, 0.08)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(74, baselineY);
      ctx.lineTo(74, 90);
      ctx.lineTo(CANVAS_WIDTH / 2, 16);
      ctx.lineTo(CANVAS_WIDTH - 74, 90);
      ctx.lineTo(CANVAS_WIDTH - 74, baselineY);
      ctx.stroke();
      ctx.restore();

      let settledCount = 0;

      for (let i = 0; i < bricks.length; i++) {
        const brick = bricks[i];

        if (phase === 'resetting' && completeTimestamp !== null) {
          const resetElapsed = now - completeTimestamp;
          const fadeOut = Math.max(0, 1 - resetElapsed / 600);
          brick.opacity = fadeOut;
        } else if (elapsed >= brick.delayMs) {
          const stiffness = 0.16;
          const damping = 0.72;
          const force = (brick.y - brick.currentY) * stiffness;
          brick.velocityY = (brick.velocityY + force) * damping;
          brick.currentY += brick.velocityY;

          brick.opacity = Math.min(1, brick.opacity + 0.18);
          brick.scale = brick.scale + (1 - brick.scale) * 0.2;

          if (
            !brick.settled &&
            Math.abs(brick.y - brick.currentY) < 0.35 &&
            Math.abs(brick.velocityY) < 0.25
          ) {
            brick.currentY = brick.y;
            brick.velocityY = 0;
            brick.scale = 1;
            brick.settled = true;
            brick.settleTimeMs = now;
            spawnDust(particles, brick);
          }
        }

        if (brick.settled) {
          settledCount++;
        }

        if (pointerRef.current.active && brick.opacity > 0.2) {
          const cx = brick.x + brick.width / 2;
          const cy = brick.currentY + brick.height / 2;
          const dist = Math.hypot(pointerRef.current.x - cx, pointerRef.current.y - cy);
          const targetGlow = dist < 60 ? (1 - dist / 60) * 0.9 : 0;
          brick.hoverGlow += (targetGlow - brick.hoverGlow) * 0.2;
        } else {
          brick.hoverGlow += (0 - brick.hoverGlow) * 0.12;
        }

        if (brick.opacity > 0.01) {
          const palette = TONE_PALETTE[brick.tone];
          const lift = brick.hoverGlow * 3;

          ctx.save();
          ctx.globalAlpha = brick.opacity;

          const cx = brick.x + brick.width / 2;
          const cy = brick.currentY - lift + brick.height / 2;
          ctx.translate(cx, cy);
          ctx.scale(brick.scale, brick.scale);
          ctx.translate(-cx, -cy);

          const elevation = Math.max(0, brick.y - brick.currentY) + lift;
          if (elevation > 0.4) {
            ctx.shadowColor = 'rgba(84, 57, 41, 0.14)';
            ctx.shadowBlur = 5 + elevation * 0.18;
            ctx.shadowOffsetY = 2 + elevation * 0.1;
          }

          drawRoundedRect(
            ctx,
            brick.x,
            brick.currentY - lift,
            brick.width,
            brick.height,
            2.2
          );
          ctx.fillStyle = palette.fill;
          ctx.fill();

          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;

          ctx.strokeStyle = palette.highlight;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(brick.x + 2.5, brick.currentY - lift + 1.1);
          ctx.lineTo(brick.x + brick.width - 2.5, brick.currentY - lift + 1.1);
          ctx.stroke();

          if (brick.settleTimeMs !== null) {
            const sinceSettle = now - brick.settleTimeMs;
            if (sinceSettle < 380) {
              const shimmerAlpha = (1 - sinceSettle / 380) * 0.35;
              ctx.strokeStyle = `rgba(255, 255, 255, ${shimmerAlpha})`;
              ctx.lineWidth = 1.4;
              drawRoundedRect(
                ctx,
                brick.x + 0.75,
                brick.currentY - lift + 0.75,
                brick.width - 1.5,
                brick.height - 1.5,
                1.8
              );
              ctx.stroke();
            }
          }

          ctx.restore();
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.014;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (phase === 'building' && settledCount === bricks.length) {
        phase = 'complete';
        completeTimestamp = now;
      } else if (phase === 'complete' && completeTimestamp !== null) {
        if (now - completeTimestamp > 3000) {
          phase = 'resetting';
          completeTimestamp = now;
        }
      } else if (phase === 'resetting' && completeTimestamp !== null) {
        if (now - completeTimestamp > 650) {
          initCycle(now);
        }
      }

      if (
        onProgress &&
        (settledCount !== lastReportedPlaced || phase !== lastReportedPhase)
      ) {
        lastReportedPlaced = settledCount;
        lastReportedPhase = phase;
        onProgress({
          placedCount: settledCount,
          totalCount: bricks.length,
          phase,
        });
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [onProgress, replaySignal, spawnDust]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    pointerRef.current = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <div className="brick-canvas-wrap">
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="brick-canvas"
        style={{ aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}` }}
        aria-label="Animated brick-by-brick house construction"
      />
    </div>
  );
};
