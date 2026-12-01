import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const PROCESS_STAGES = [
  {
    num: '01',
    title: 'Research & Structural Audit',
    detail:
      'Every commission opens with a written brief, competitive visual audit, material or technical constraints review, and clear information hierarchy.',
  },
  {
    num: '02',
    title: 'Grid & System Architecture',
    detail:
      'Establishing modular grids, typographic ratios, color semantics, and structural dielines before decorative refinement begins.',
  },
  {
    num: '03',
    title: 'Iterative Craft & Prototyping',
    detail:
      'Testing typography at print scale or interactive device viewport—refining spacing, legibility, contrast, and interaction state clarity.',
  },
  {
    num: '04',
    title: 'Production & Pre-Press Handoff',
    detail:
      'Delivering clean PDF/X-4 mechanicals, spot color separations, print vendor specifications, or tokenized Figma component libraries.',
  },
];

export const AboutPage: React.FC = () => {
  const { state } = usePortfolio();
  const { profile, experience, socialLinks } = state;

  useDocumentMeta(
    `About — ${profile.name} | ${profile.location}`,
    profile.long_bio
  );

  const workHistory = experience
    .filter((e) => e.entry_type === 'experience')
    .sort((a, b) => a.sort_order - b.sort_order);
  const educationHistory = experience
    .filter((e) => e.entry_type === 'education')
    .sort((a, b) => a.sort_order - b.sort_order);
  const activeSocials = socialLinks.filter((s) => s.active);

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="page-header-grid">
            <div>
              <h1 className="page-h1">About {profile.name}</h1>
            </div>
            <p className="lead-copy">{profile.short_bio}</p>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="hero-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              <div>
                <span className="section-index-label">01 / Practice &amp; Background</span>
                <h2 className="section-h2" style={{ marginBottom: '1.25rem' }}>
                  Typographic discipline across print and screen.
                </h2>
                <p style={{ marginBottom: '1.25rem', color: 'var(--text-secondary)' }}>
                  {profile.long_bio}
                </p>
                <p style={{ color: 'var(--text-secondary)' }}>{profile.studio_philosophy}</p>
              </div>

              <div className="hero-meta-strip">
                <div>
                  <span className="meta-cell-label">Location</span>
                  <span className="meta-cell-value">{profile.location}</span>
                </div>
                <div>
                  <span className="meta-cell-label">Focus</span>
                  <span className="meta-cell-value">Brand, Print, UI/UX, Web, Motion</span>
                </div>
                <div>
                  <span className="meta-cell-label">Direct Contact</span>
                  <a href={`mailto:${profile.email}`} className="inline-link">
                    {profile.email}
                  </a>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <Link to="/work" className="btn btn-primary">
                  <span>Explore Selected Work</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/resume" className="btn btn-secondary">
                  <span>Read Curriculum Vitae</span>
                </Link>
              </div>
            </div>

            <figure className="hero-portrait-frame" style={{ margin: 0 }}>
              <div className="hero-portrait-media">
                <img
                  src={profile.profile_image_url || '/images/anil-portrait.jpg'}
                  alt={profile.name}
                />
              </div>
              <figcaption className="hero-portrait-caption">
                <span>{profile.profession}</span>
                <span>{profile.location}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="section-head-row">
            <div>
              <span className="section-index-label">02 / Methodology</span>
              <h2 className="section-h2">How Projects Move From Brief to Delivery</h2>
            </div>
          </div>

          <div className="index-list">
            {PROCESS_STAGES.map((stage) => (
              <div key={stage.num} className="index-row">
                <span className="index-num">{stage.num}</span>
                <h3 className="project-h3">{stage.title}</h3>
                <p className="muted-copy">{stage.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="section-head-row">
            <div>
              <span className="section-index-label">03 / Chronology</span>
              <h2 className="section-h2">Experience &amp; Education</h2>
            </div>
            <Link to="/resume" className="inline-link">
              <span>Printable PDF View</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="index-list">
            {[...workHistory, ...educationHistory].map((item) => (
              <div key={item.id} className="index-row">
                <span className="mono" style={{ color: 'var(--accent-primary)' }}>
                  {item.start_date}–{item.end_date}
                </span>
                <div>
                  <h3 className="project-h3" style={{ marginBottom: '0.35rem' }}>
                    {item.position}
                  </h3>
                  <span className="mono" style={{ color: 'var(--text-muted)' }}>
                    {item.company} · {item.location}
                  </span>
                </div>
                <p className="muted-copy">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="section-head-row">
            <div>
              <span className="section-index-label">04 / Verified Profiles</span>
              <h2 className="section-h2">Elsewhere Online</h2>
            </div>
          </div>

          <div className="index-list">
            {activeSocials.map((soc, idx) => (
              <a
                key={soc.id}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="tool-directory-row"
              >
                <span className="index-num">{String(idx + 1).padStart(2, '0')}</span>
                <div>
                  <div className="project-h3">{soc.platform}</div>
                  <div className="mono" style={{ color: 'var(--text-muted)' }}>
                    {soc.url}
                  </div>
                </div>
                <span className="inline-link mono">
                  <span>Visit</span>
                  <ArrowUpRight size={14} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
