import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Play, RotateCcw } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

const HIGH_SCORE_KEY = 'anil_editorial_dino_highscore_v1';

interface Obstacle {
  x: number;
  w: number;
  h: number;
}

export const DinoRunnerPage: React.FC = () => {
  useDocumentMeta(
    'Monochrome Dino Runner — Anil Shrestha',
    'Minimalist Swiss-editorial canvas endless runner with keyboard and touch controls.'
  );

  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'running' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || 0);
    } catch {
      return 0;
    }
  });

  const gameRef = useRef({
    running: false,
    over: false,
    y: 0,
    vy: 0,
    ducking: false,
    speed: 6,
    score: 0,
    spawnTimer: 60,
    obstacles: [] as Obstacle[],
  });

  const startGame = useCallback(() => {
    gameRef.current = {
      running: true,
      over: false,
      y: 0,
      vy: 0,
      ducking: false,
      speed: 6.2,
      score: 0,
      spawnTimer: 45,
      obstacles: [],
    };
    setScore(0);
    setStatus('running');
  }, []);

  const jump = useCallback(() => {
    const g = gameRef.current;
    if (!g.running) {
      startGame();
      return;
    }
    if (g.y === 0) {
      g.vy = 13.5;
    }
  }, [startGame]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        jump();
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        gameRef.current.ducking = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown') {
        gameRef.current.ducking = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [jump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 820;
    const H = 260;
    const GROUND_Y = 212;
    const DINO_X = 76;

    let rafId = 0;

    const loop = () => {
      const g = gameRef.current;
      const isDark = theme === 'dark';
      const bg = isDark ? '#191C19' : '#FFFFFF';
      const ink = isDark ? '#F2F3EF' : '#191B19';
      const line = isDark ? '#303630' : '#E4E6E0';
      const accent = isDark ? '#D17B6B' : '#A94335';

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle editorial horizon line
      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.lineTo(W, GROUND_Y);
      ctx.stroke();

      if (g.running) {
        g.score += 0.25;
        g.speed = Math.min(13.5, 6.2 + g.score / 220);

        // Physics
        g.y += g.vy;
        if (g.y > 0) {
          g.vy -= g.ducking ? 1.35 : 0.78;
        } else {
          g.y = 0;
          g.vy = 0;
        }

        // Obstacles
        g.spawnTimer -= 1;
        if (g.spawnTimer <= 0) {
          const h = 28 + Math.floor(Math.random() * 28);
          const w = 16 + Math.floor(Math.random() * 16);
          g.obstacles.push({ x: W + 20, w, h });
          g.spawnTimer = Math.max(36, Math.floor(72 - g.speed * 2 + Math.random() * 44));
        }

        const dinoW = g.ducking ? 38 : 26;
        const dinoH = g.ducking ? 22 : 42;
        const dinoTop = GROUND_Y - dinoH - g.y;

        for (let i = g.obstacles.length - 1; i >= 0; i--) {
          const ob = g.obstacles[i];
          ob.x -= g.speed;
          if (ob.x + ob.w < 0) {
            g.obstacles.splice(i, 1);
            continue;
          }
          const obTop = GROUND_Y - ob.h;
          const hit =
            DINO_X + 3 < ob.x + ob.w - 2 &&
            DINO_X + dinoW - 3 > ob.x + 2 &&
            dinoTop + 3 < GROUND_Y &&
            dinoTop + dinoH - 2 > obTop;

          if (hit) {
            g.running = false;
            g.over = true;
            const finalScore = Math.floor(g.score);
            setScore(finalScore);
            setStatus('over');
            setHighScore((prev) => {
              const best = Math.max(prev, finalScore);
              try {
                localStorage.setItem(HIGH_SCORE_KEY, String(best));
              } catch {
                // ignore
              }
              return best;
            });
          }
        }

        if (Math.floor(g.score) % 2 === 0) {
          setScore(Math.floor(g.score));
        }
      }

      // Draw Runner Block (minimal architectural silhouette)
      const dinoW = g.ducking ? 38 : 26;
      const dinoH = g.ducking ? 22 : 42;
      const dinoTop = GROUND_Y - dinoH - g.y;
      ctx.fillStyle = ink;
      ctx.fillRect(DINO_X, dinoTop, dinoW, dinoH);
      // Small vermilion eye dot
      ctx.fillStyle = accent;
      ctx.fillRect(DINO_X + dinoW - 7, dinoTop + 6, 4, 4);

      // Draw Obstacles
      ctx.fillStyle = accent;
      for (const ob of g.obstacles) {
        ctx.fillRect(ob.x, GROUND_Y - ob.h, ob.w, ob.h);
      }

      // Prompt text when idle or game over
      if (!g.running) {
        ctx.fillStyle = ink;
        ctx.font = '500 13px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          g.over
            ? `COLLISION AT ${Math.floor(g.score)} PTS — PRESS SPACE OR TAP TO RESTART`
            : 'PRESS SPACE, ARROW UP, OR TAP CANVAS TO BEGIN',
          W / 2,
          96
        );
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [theme]);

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
            <h1 className="page-h1">Monochrome Dino Runner</h1>
            <p className="lead-copy">
              Space or Up Arrow to jump, Down Arrow to crouch, or tap directly on the canvas.
            </p>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="tool-workspace" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '2rem' }}>
                <div>
                  <span className="meta-cell-label">Score</span>
                  <div className="project-h3" style={{ fontFamily: 'var(--font-mono)' }}>
                    {String(score).padStart(4, '0')}
                  </div>
                </div>
                <div>
                  <span className="meta-cell-label">Record</span>
                  <div className="project-h3" style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)' }}>
                    {String(highScore).padStart(4, '0')}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={startGame}>
                  {status === 'over' ? <RotateCcw size={14} /> : <Play size={14} />}
                  <span>{status === 'over' ? 'Restart Run' : 'Start Run'}</span>
                </button>
              </div>
            </div>

            <div
              style={{
                border: '1px solid var(--border-subtle)',
                overflow: 'hidden',
                cursor: 'pointer',
                touchAction: 'manipulation',
              }}
              onClick={jump}
            >
              <canvas
                ref={canvasRef}
                width={820}
                height={260}
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
