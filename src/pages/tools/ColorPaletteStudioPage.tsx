import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Lock, RefreshCw, Unlock } from 'lucide-react';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

interface Swatch {
  hex: string;
  locked: boolean;
  role: string;
}

type HarmonyMode = 'editorial' | 'analogous' | 'complementary' | 'triadic' | 'monochrome';

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function hexToHsl(hex: string): [number, number, number] {
  const [r0, g0, b0] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r0, g0, b0);
  const min = Math.min(r0, g0, b0);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r0:
        h = (g0 - b0) / d + (g0 < b0 ? 6 : 0);
        break;
      case g0:
        h = (b0 - r0) / d + 2;
        break;
      case b0:
        h = (r0 - g0) / d + 4;
        break;
    }
    h *= 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

function generatePalette(baseHex: string, mode: HarmonyMode): string[] {
  const [h, s, l] = hexToHsl(baseHex);
  switch (mode) {
    case 'editorial':
      return [
        hslToHex(h, Math.min(12, s), 96),
        hslToHex(h, Math.min(10, s), 90),
        hslToHex(h, Math.min(10, s), 12),
        baseHex.toUpperCase(),
        hslToHex(h + 150, Math.min(48, Math.max(25, s)), 34),
      ];
    case 'analogous':
      return [
        hslToHex(h - 24, s, Math.min(82, l + 24)),
        hslToHex(h - 12, s, l),
        baseHex.toUpperCase(),
        hslToHex(h + 14, s, Math.max(20, l - 10)),
        hslToHex(h + 28, Math.max(15, s - 15), 18),
      ];
    case 'complementary':
      return [
        hslToHex(h, Math.max(12, s - 25), 94),
        baseHex.toUpperCase(),
        hslToHex(h, s, Math.max(18, l - 14)),
        hslToHex(h + 180, Math.min(60, s), 42),
        hslToHex(h + 180, Math.max(12, s - 20), 18),
      ];
    case 'triadic':
      return [
        hslToHex(h, 10, 95),
        baseHex.toUpperCase(),
        hslToHex(h + 120, Math.min(55, s), 38),
        hslToHex(h + 240, Math.min(50, s), 36),
        hslToHex(h, 12, 14),
      ];
    case 'monochrome':
      return [
        hslToHex(h, Math.min(18, s), 96),
        hslToHex(h, Math.min(28, s), 76),
        baseHex.toUpperCase(),
        hslToHex(h, Math.min(55, s), 32),
        hslToHex(h, Math.min(35, s), 14),
      ];
  }
}

const ROLES = ['Paper / BG', 'Surface', 'Ink / Primary', 'Accent', 'Secondary'];

export const ColorPaletteStudioPage: React.FC = () => {
  useDocumentMeta(
    'Editorial Color Palette & WCAG Studio — Anil Shrestha',
    'Generate Swiss editorial color palettes, check WCAG 2.1 contrast ratios, and export CSS custom properties.'
  );

  const [baseHex, setBaseHex] = useState('#A94335');
  const [mode, setMode] = useState<HarmonyMode>('editorial');
  const [swatches, setSwatches] = useState<Swatch[]>(() =>
    generatePalette('#A94335', 'editorial').map((hex, i) => ({
      hex,
      locked: false,
      role: ROLES[i],
    }))
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const regenerate = (nextBase = baseHex, nextMode = mode) => {
    const fresh = generatePalette(nextBase, nextMode);
    setSwatches((prev) =>
      prev.map((sw, idx) => (sw.locked ? sw : { ...sw, hex: fresh[idx] }))
    );
  };

  const randomize = () => {
    const h = Math.floor(Math.random() * 360);
    const s = 38 + Math.floor(Math.random() * 34);
    const l = 34 + Math.floor(Math.random() * 20);
    const next = hslToHex(h, s, l);
    setBaseHex(next);
    regenerate(next, mode);
  };

  const cssSnippet = useMemo(
    () =>
      `:root {\n${swatches
        .map((s, i) => `  --color-${ROLES[i].toLowerCase().replace(/[^a-z]+/g, '-')}: ${s.hex};`)
        .join('\n')}\n}`,
    [swatches]
  );

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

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
            <h1 className="page-h1">Color Palette Studio</h1>
            <p className="lead-copy">
              Restrained palette generator with live WCAG 2.1 text contrast scoring and copyable CSS
              custom properties.
            </p>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="tool-workspace" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                <label className="mono" htmlFor="base-color-picker">
                  Seed Accent:
                </label>
                <input
                  id="base-color-picker"
                  type="color"
                  value={baseHex}
                  onChange={(e) => {
                    setBaseHex(e.target.value.toUpperCase());
                    regenerate(e.target.value.toUpperCase(), mode);
                  }}
                  style={{ width: '44px', height: '36px', border: '1px solid var(--border-subtle)', background: 'none', cursor: 'pointer' }}
                />
                <span className="mono">{baseHex}</span>
              </div>

              <div className="filter-tabs">
                {(['editorial', 'analogous', 'complementary', 'triadic', 'monochrome'] as HarmonyMode[]).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      className={`filter-tab${mode === m ? ' active' : ''}`}
                      onClick={() => {
                        setMode(m);
                        regenerate(baseHex, m);
                      }}
                    >
                      {m}
                    </button>
                  )
                )}
              </div>

              <button type="button" className="btn btn-primary btn-sm" onClick={randomize}>
                <RefreshCw size={14} />
                <span>Randomize Unlocked</span>
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: '1rem',
              }}
            >
              {swatches.map((sw, idx) => {
                const onWhite = contrastRatio(sw.hex, '#FFFFFF');
                const onDark = contrastRatio(sw.hex, '#191B19');
                const bestFg = onWhite >= onDark ? '#FFFFFF' : '#191B19';
                const bestRatio = Math.max(onWhite, onDark);
                const grade = bestRatio >= 7 ? 'AAA' : bestRatio >= 4.5 ? 'AA' : 'AA Large';

                return (
                  <div
                    key={sw.role}
                    style={{
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-main)',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: sw.hex,
                        color: bestFg,
                        height: '150px',
                        padding: '1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="mono">{sw.role}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setSwatches((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, locked: !item.locked } : item
                              )
                            )
                          }
                          aria-label={sw.locked ? 'Unlock swatch' : 'Lock swatch'}
                          style={{
                            background: 'transparent',
                            border: `1px solid ${bestFg}`,
                            color: bestFg,
                            padding: '0.25rem',
                            cursor: 'pointer',
                          }}
                        >
                          {sw.locked ? <Lock size={13} /> : <Unlock size={13} />}
                        </button>
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.05rem', fontWeight: 500 }}>
                        {sw.hex}
                      </div>
                    </div>

                    <div style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      <div className="mono" style={{ color: 'var(--text-secondary)' }}>
                        WCAG {grade} ({bestRatio}:1)
                      </div>
                      <div className="mono" style={{ color: 'var(--text-muted)' }}>
                        vs #FFF: {onWhite}:1 · vs #191B19: {onDark}:1
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ marginTop: '0.35rem' }}
                        onClick={() => copyText(sw.role, sw.hex)}
                      >
                        {copiedId === sw.role ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copiedId === sw.role ? 'Copied' : 'Copy HEX'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span className="meta-cell-label" style={{ marginBottom: 0 }}>
                  CSS Custom Properties Export
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => copyText('css', cssSnippet)}
                >
                  {copiedId === 'css' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedId === 'css' ? 'Copied CSS' : 'Copy CSS Tokens'}</span>
                </button>
              </div>
              <pre
                className="mono-md"
                style={{
                  margin: 0,
                  padding: '1.25rem',
                  backgroundColor: 'var(--surface-secondary)',
                  border: '1px solid var(--border-subtle)',
                  overflowX: 'auto',
                }}
              >
                {cssSnippet}
              </pre>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
