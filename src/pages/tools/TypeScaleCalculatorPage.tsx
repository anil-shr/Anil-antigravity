import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

const RATIO_PRESETS = [
  { label: 'Minor Third (1.200)', value: 1.2 },
  { label: 'Major Third (1.250)', value: 1.25 },
  { label: 'Perfect Fourth (1.333)', value: 1.333 },
  { label: 'Augmented Fourth (1.414)', value: 1.414 },
  { label: 'Golden Ratio (1.618)', value: 1.618 },
];

const STEPS = [
  { key: 'hero-h1', label: 'Hero H1', power: 4 },
  { key: 'page-h1', label: 'Page H1', power: 3 },
  { key: 'section-h2', label: 'Section H2', power: 2 },
  { key: 'project-h3', label: 'Project H3', power: 1 },
  { key: 'body', label: 'Body Copy', power: 0 },
];

export const TypeScaleCalculatorPage: React.FC = () => {
  useDocumentMeta(
    'Fluid Type Scale & clamp() Calculator — Anil Shrestha',
    'Modular Swiss typography ratio calculator generating production CSS clamp() formulas.'
  );

  const [minBase, setMinBase] = useState(15);
  const [maxBase, setMaxBase] = useState(18);
  const [ratio, setRatio] = useState(1.333);
  const [minVw, setMinVw] = useState(375);
  const [maxVw, setMaxVw] = useState(1440);
  const [sampleText, setSampleText] = useState('Typographic Order in Kathmandu & Pokhara');
  const [copied, setCopied] = useState(false);

  const computedSteps = useMemo(() => {
    return STEPS.map((step) => {
      const minPx = minBase * Math.pow(ratio * 0.92, step.power);
      const maxPx = maxBase * Math.pow(ratio, step.power);
      const minRem = Number((minPx / 16).toFixed(3));
      const maxRem = Number((maxPx / 16).toFixed(3));
      const slope = ((maxPx - minPx) / Math.max(1, maxVw - minVw)) * 100;
      const interceptRem = (minPx - (slope / 100) * minVw) / 16;
      const clampExpr = `clamp(${minRem}rem, ${interceptRem.toFixed(3)}rem + ${slope.toFixed(
        2
      )}vw, ${maxRem}rem)`;
      return {
        ...step,
        minPx: Math.round(minPx),
        maxPx: Math.round(maxPx),
        clampExpr,
      };
    });
  }, [minBase, maxBase, ratio, minVw, maxVw]);

  const cssOutput = useMemo(
    () =>
      `:root {\n${computedSteps.map((s) => `  --type-${s.key}: ${s.clampExpr};`).join('\n')}\n}`,
    [computedSteps]
  );

  const copyCss = () => {
    navigator.clipboard?.writeText(cssOutput);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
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
            <h1 className="page-h1">Fluid Type Scale Calculator</h1>
            <p className="lead-copy">
              Derive proportional CSS <code>clamp()</code> typography tokens from viewport bounds
              and classic musical intervals.
            </p>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="tool-workspace" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <div className="form-field">
                <label className="form-label" htmlFor="min-base-px">
                  Min Base (px)
                </label>
                <input
                  id="min-base-px"
                  type="number"
                  min={12}
                  max={22}
                  className="editorial-input"
                  value={minBase}
                  onChange={(e) => setMinBase(Number(e.target.value) || 15)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="max-base-px">
                  Max Base (px)
                </label>
                <input
                  id="max-base-px"
                  type="number"
                  min={14}
                  max={26}
                  className="editorial-input"
                  value={maxBase}
                  onChange={(e) => setMaxBase(Number(e.target.value) || 18)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ratio-select">
                  Scale Ratio
                </label>
                <select
                  id="ratio-select"
                  className="editorial-select"
                  value={ratio}
                  onChange={(e) => setRatio(Number(e.target.value))}
                >
                  {RATIO_PRESETS.map((p) => (
                    <option key={p.label} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="min-vw">
                  Min Viewport (px)
                </label>
                <input
                  id="min-vw"
                  type="number"
                  min={320}
                  max={768}
                  className="editorial-input"
                  value={minVw}
                  onChange={(e) => setMinVw(Number(e.target.value) || 375)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="max-vw">
                  Max Viewport (px)
                </label>
                <input
                  id="max-vw"
                  type="number"
                  min={960}
                  max={1920}
                  className="editorial-input"
                  value={maxVw}
                  onChange={(e) => setMaxVw(Number(e.target.value) || 1440)}
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="specimen-text">
                Live Specimen Copy
              </label>
              <input
                id="specimen-text"
                type="text"
                className="editorial-input"
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
              />
            </div>

            <div className="index-list">
              {computedSteps.map((step) => (
                <div
                  key={step.key}
                  style={{
                    paddingBlock: '1.35rem',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                    }}
                  >
                    <span className="mono" style={{ color: 'var(--accent-primary)' }}>
                      {step.label} · {step.minPx}px → {step.maxPx}px
                    </span>
                    <span className="mono" style={{ color: 'var(--text-muted)' }}>
                      {step.clampExpr}
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: step.power > 0 ? 'var(--font-display)' : 'var(--font-body)',
                      fontSize: step.clampExpr,
                      lineHeight: step.power > 0 ? 1.1 : 1.6,
                      letterSpacing: step.power >= 2 ? '-0.03em' : '-0.01em',
                      fontWeight: step.power > 0 ? 600 : 400,
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {sampleText}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span className="meta-cell-label" style={{ marginBottom: 0 }}>
                  Generated CSS Custom Properties
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={copyCss}>
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? 'Copied' : 'Copy CSS'}</span>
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
                {cssOutput}
              </pre>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
