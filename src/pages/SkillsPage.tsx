import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const SkillsPage: React.FC = () => {
  const { state } = usePortfolio();
  const { skills, profile } = state;

  useDocumentMeta(
    `Skills & Software — ${profile.name}`,
    'Design disciplines, typographic systems, pre-press specifications, UI/UX engineering, and software stack of Anil Shrestha.'
  );

  const categories = Array.from(new Set(skills.map((s) => s.category)));

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="page-header-grid">
            <div>
              <h1 className="page-h1">Skills &amp; Software</h1>
            </div>
            <p className="lead-copy">
              A multidisciplinary toolkit spanning physical print production, brand identity
              architecture, and tokenized digital product design.
            </p>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="skills-columns">
            {categories.map((category, catIdx) => {
              const items = skills
                .filter((s) => s.category === category)
                .sort((a, b) => a.sort_order - b.sort_order);

              return (
                <div key={category} className="skill-column">
                  <div className="mono" style={{ color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    0{catIdx + 1}
                  </div>
                  <h2 className="skill-column-heading">{category}</h2>
                  {items.map((item) => (
                    <div key={item.id} className="skill-entry">
                      <div className="skill-entry-name">{item.name}</div>
                      {item.proficiency_note && (
                        <div className="skill-entry-note">{item.proficiency_note}</div>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="section-head-row">
            <div>
              <span className="section-index-label">Production Standards</span>
              <h2 className="section-h2">Technical Handoff Commitments</h2>
            </div>
          </div>

          <div className="index-list">
            <div className="index-row">
              <span className="index-num">A</span>
              <h3 className="project-h3">Print &amp; Pre-Press Accuracy</h3>
              <p className="muted-copy">
                CMYK ICC profiles, spot Pantone layers, overprint trap verification, bleed/slug
                marks, and structural dielines built cleanly in Illustrator and InDesign.
              </p>
            </div>
            <div className="index-row">
              <span className="index-num">B</span>
              <h3 className="project-h3">Design Systems &amp; Accessibility</h3>
              <p className="muted-copy">
                Figma variables mapped directly to CSS custom properties, fluid clamp typography,
                semantic dark/light token parity, and WCAG 2.1 AA/AAA contrast audits.
              </p>
            </div>
            <div className="index-row">
              <span className="index-num">C</span>
              <h3 className="project-h3">Design-to-Code Fluency</h3>
              <p className="muted-copy">
                Direct familiarity with semantic HTML, modular CSS, React, and TypeScript—ensuring
                visual intent survives engineering implementation without drift.
              </p>
            </div>
          </div>

          <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/work" className="btn btn-primary">
              <span>See Skills Applied in Case Studies</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/games-tools" className="btn btn-secondary">
              <span>Try Interactive Design Utilities</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
