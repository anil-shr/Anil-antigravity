import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

const HIGH_SCORE_KEY = 'anil_editorial_snake_highscore_v1';
const GRID = 20;
const CELL = 22;

type Pt = { x: number; y: number };

function randomFood(snake: Pt[]): Pt {
  let pt: Pt;
  do {
    pt = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
  } while (snake.some((s) => s.x === pt.x && s.y === pt.y));
  return pt;
}

export const SnakeArcadePage: React.FC = () => {
  useDocumentMeta(
    'Grid Snake Arcade — Anil Shrestha',
    'Minimalist Swiss-grid Snake canvas experiment with keyboard and mobile D-pad controls.'
  );

  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [speedMs, setSpeedMs] = useState(115);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || 0);
    } catch {
      return 0;
    }
  });

  const snakeRef = useRef<Pt[]>([
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ]);
  const dirRef = useRef<Pt>({ x: 1, y: 0 });
  const nextDirRef = useRef<Pt>({ x: 1, y: 0 });
  const foodRef = useRef<Pt>({ x: 15, y: 10 });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = theme === 'dark';
    const bg = isDark ? '#191C19' : '#FFFFFF';
    const gridLine = isDark ? '#242924' : '#EFEFE9';
    const ink = isDark ? '#F2F3EF' : '#191B19';
    const accent = isDark ? '#D17B6B' : '#A94335';

    const size = GRID * CELL;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = gridLine;
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(size, i * CELL);
      ctx.stroke();
    }

    // Food square
    ctx.fillStyle = accent;
    ctx.fillRect(foodRef.current.x * CELL + 3, foodRef.current.y * CELL + 3, CELL - 6, CELL - 6);

    // Snake segments
    snakeRef.current.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? ink : isDark ? '#B0B5AE' : '#4C504C';
      ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
    });
  }, [theme]);

  const reset = useCallback(
    (autoStart = true) => {
      const startSnake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ];
      snakeRef.current = startSnake;
      dirRef.current = { x: 1, y: 0 };
      nextDirRef.current = { x: 1, y: 0 };
      foodRef.current = randomFood(startSnake);
      setScore(0);
      setGameOver(false);
      setRunning(autoStart);
      draw();
    },
    [draw]
  );

  const steer = useCallback((dx: number, dy: number) => {
    const cur = dirRef.current;
    if (cur.x + dx === 0 && cur.y + dy === 0) return;
    nextDirRef.current = { x: dx, y: dy };
  }, []);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        steer(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        steer(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        steer(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        steer(1, 0);
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (gameOver) reset(true);
        else setRunning((r) => !r);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [steer, gameOver, reset]);

  useEffect(() => {
    if (!running || gameOver) return;
    const id = window.setInterval(() => {
      dirRef.current = nextDirRef.current;
      const head = snakeRef.current[0];
      const next: Pt = {
        x: (head.x + dirRef.current.x + GRID) % GRID,
        y: (head.y + dirRef.current.y + GRID) % GRID,
      };

      const collided = snakeRef.current.some((s) => s.x === next.x && s.y === next.y);
      if (collided) {
        setGameOver(true);
        setRunning(false);
        return;
      }

      const nextSnake = [next, ...snakeRef.current];
      if (next.x === foodRef.current.x && next.y === foodRef.current.y) {
        foodRef.current = randomFood(nextSnake);
        setScore((prev) => {
          const nextScore = prev + 10;
          setHighScore((best) => {
            const updated = Math.max(best, nextScore);
            try {
              localStorage.setItem(HIGH_SCORE_KEY, String(updated));
            } catch {
              // ignore
            }
            return updated;
          });
          return nextScore;
        });
      } else {
        nextSnake.pop();
      }
      snakeRef.current = nextSnake;
      draw();
    }, speedMs);

    return () => window.clearInterval(id);
  }, [running, gameOver, speedMs, draw]);

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div style={{ marginBottom: '1.5rem' }}>
            <Link to="/games-tools" className="inline-link mono">
              <ArrowLeft size={14} />
              <span>All Games &amp; Tools</span>
            </Link>
          </div>
          <div className="page-header-grid">
            <h1 className="page-h1">Grid Snake Arcade</h1>
            <p className="lead-copy">
              Use Arrow keys or WASD (Space to pause). Edge-wrapping Swiss grid with configurable
              tick cadence.
            </p>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="tool-workspace">
            <div className="tool-grid-2" style={{ alignItems: 'start' }}>
              <div style={{ border: '1px solid var(--border-subtle)', width: 'fit-content', maxWidth: '100%' }}>
                <canvas
                  ref={canvasRef}
                  width={GRID * CELL}
                  height={GRID * CELL}
                  style={{ width: '100%', maxWidth: '440px', height: 'auto', display: 'block' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '2.5rem' }}>
                  <div>
                    <span className="meta-cell-label">Score</span>
                    <div className="section-h2" style={{ fontFamily: 'var(--font-mono)' }}>
                      {String(score).padStart(3, '0')}
                    </div>
                  </div>
                  <div>
                    <span className="meta-cell-label">Best</span>
                    <div
                      className="section-h2"
                      style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)' }}
                    >
                      {String(highScore).padStart(3, '0')}
                    </div>
                  </div>
                </div>

                {gameOver && (
                  <div className="mono" style={{ color: 'var(--status-error)' }}>
                    SELF-INTERSECTION — PRESS RESTART TO PLAY AGAIN
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  {!running ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => (gameOver ? reset(true) : setRunning(true))}
                    >
                      <Play size={14} />
                      <span>{gameOver ? 'Play Again' : 'Start'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setRunning(false)}
                    >
                      <Pause size={14} />
                      <span>Pause</span>
                    </button>
                  )}

                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => reset(false)}>
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                </div>

                <div>
                  <span className="meta-cell-label">Tick Cadence</span>
                  <div className="filter-tabs">
                    {[
                      { label: 'Slow', ms: 155 },
                      { label: 'Standard', ms: 115 },
                      { label: 'Rapid', ms: 75 },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        className={`filter-tab${speedMs === opt.ms ? ' active' : ''}`}
                        onClick={() => setSpeedMs(opt.ms)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Touch / Pointer D-Pad */}
                <div>
                  <span className="meta-cell-label">Touch Controls</span>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 44px)',
                      gap: '0.4rem',
                      marginTop: '0.5rem',
                    }}
                  >
                    <div />
                    <button type="button" className="icon-btn" aria-label="Up" onClick={() => steer(0, -1)}>
                      <ArrowUp size={16} />
                    </button>
                    <div />
                    <button type="button" className="icon-btn" aria-label="Left" onClick={() => steer(-1, 0)}>
                      <ArrowLeft size={16} />
                    </button>
                    <button type="button" className="icon-btn" aria-label="Down" onClick={() => steer(0, 1)}>
                      <ArrowDown size={16} />
                    </button>
                    <button type="button" className="icon-btn" aria-label="Right" onClick={() => steer(1, 0)}>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
