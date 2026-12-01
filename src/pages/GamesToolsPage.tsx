import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const TOOLS_DIRECTORY = [
  {
    num: '01',
    slug: 'nepali-date-converter',
    category: 'Utility · Nepal',
    title: 'Nepali Date Converter (B.S. ↔ A.D.)',
    summary:
      'Bidirectional Bikram Sambat and Gregorian calendar converter (2000–2090 B.S.) paired with a live Nepal Standard Time (UTC+5:45) studio clock.',
  },
  {
    num: '02',
    slug: 'color-palette-studio',
    category: 'Utility · Color Systems',
    title: 'Editorial Color Palette & WCAG Studio',
    summary:
      'Generate restrained Swiss color harmonies, lock swatches, audit WCAG 2.1 AA/AAA text contrast ratios, and export CSS custom properties.',
  },
  {
    num: '03',
    slug: 'type-scale-calculator',
    category: 'Utility · Typography',
    title: 'Fluid Type Scale & clamp() Calculator',
    summary:
      'Compute modular typographic hierarchies and exact CSS clamp() formulas across viewport bounds with live editorial specimen preview.',
  },
  {
    num: '04',
    slug: 'dino-runner',
    category: 'Arcade · Canvas',
    title: 'Monochrome Dino Runner',
    summary:
      'Minimalist 60fps HTML5 canvas endless runner stripped down to Swiss ink-and-paper aesthetics with progressive velocity and local high scores.',
  },
  {
    num: '05',
    slug: 'snake-arcade',
    category: 'Arcade · Canvas',
    title: 'Grid Snake Arcade',
    summary:
      'Architectural grid-snapped Snake experiment with keyboard and touch D-pad controls, speed selectors, and persisted personal records.',
  },
];

export const GamesToolsPage: React.FC = () => {
  const { state } = usePortfolio();

  useDocumentMeta(
    `Games & Tools — ${state.profile.name}`,
    'Five dedicated interactive design utilities and minimalist browser arcade tools built by Anil Shrestha.'
  );

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="page-header-grid">
            <div>
              <h1 className="page-h1">Games &amp; Tools</h1>
            </div>
            <p className="lead-copy">
              Five standalone browser instruments—three practical utilities for daily Nepali and
              editorial design workflows, plus two monochrome canvas arcade breaks.
            </p>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="index-list">
            {TOOLS_DIRECTORY.map((tool) => (
              <Link
                key={tool.slug}
                to={`/games-tools/${tool.slug}`}
                className="tool-directory-row"
              >
                <span className="index-num">{tool.num}</span>
                <div>
                  <span className="mono" style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                    {tool.category}
                  </span>
                  <h2 className="project-h3" style={{ marginBottom: '0.45rem' }}>
                    {tool.title}
                  </h2>
                  <p className="muted-copy" style={{ fontSize: '0.95rem' }}>
                    {tool.summary}
                  </p>
                </div>
                <span className="inline-link mono">
                  <span>Open Route</span>
                  <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
