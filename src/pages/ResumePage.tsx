import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Printer } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const ResumePage: React.FC = () => {
  const { state } = usePortfolio();
  const { profile, experience, skills, projects, socialLinks, settings } = state;

  useDocumentMeta(
    `Curriculum Vitae — ${profile.name}`,
    `Print-ready curriculum vitae of ${profile.name}, Multidisciplinary Designer in ${profile.location}.`
  );

  const workItems = experience
    .filter((e) => e.entry_type === 'experience')
    .sort((a, b) => a.sort_order - b.sort_order);
  const eduItems = experience
    .filter((e) => e.entry_type === 'education')
    .sort((a, b) => a.sort_order - b.sort_order);
  const skillCategories = Array.from(new Set(skills.map((s) => s.category)));
  const selectedWorks = projects
    .filter((p) => p.published)
    .sort((a, b) => a.sort_order - b.sort_order)
    .slice(0, 5);

  return (
    <>
      <section className="page-header no-print">
        <div className="container">
          <div className="page-header-grid">
            <div>
              <h1 className="page-h1">Curriculum Vitae</h1>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <p className="lead-copy">
                Structured, distraction-free summary of practice, experience, disciplines, and
                selected works. Formatted for direct PDF export via browser print.
              </p>
              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  id="print-resume-btn"
                  className="btn btn-primary"
                  onClick={() => window.print()}
                >
                  <Printer size={16} />
                  <span>Print / Save as PDF</span>
                </button>
                <Link to="/contact" className="btn btn-secondary">
                  <span>Inquire About Availability</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <article className="resume-sheet">
            <header className="resume-top">
              <div>
                <h2
                  style={{
                    fontSize: 'clamp(1.85rem, 3vw, 2.6rem)',
                    letterSpacing: '-0.03em',
                    marginBottom: '0.35rem',
                  }}
                >
                  {profile.name}
                </h2>
                <div style={{ fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
                  {profile.profession} — Graphic Design, Brand Identity, UI/UX, Web &amp; Motion
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-mono-sm)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span>{profile.location}</span>
                <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>
                <span>https://anilshrestha11.com.np</span>
              </div>
            </header>

            <div className="resume-section">
              <div className="mono" style={{ color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                Profile
              </div>
              <p style={{ color: 'var(--text-secondary)' }}>{profile.long_bio}</p>
            </div>

            <div className="resume-section">
              <div className="mono" style={{ color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                Experience
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {workItems.map((item) => (
                  <div key={item.id}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        marginBottom: '0.25rem',
                      }}
                    >
                      <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
                        {item.position}
                      </strong>
                      <span className="mono" style={{ color: 'var(--text-muted)' }}>
                        {item.start_date} – {item.end_date}
                      </span>
                    </div>
                    <div
                      className="mono"
                      style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}
                    >
                      {item.company} · {item.location}
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="resume-section">
              <div className="mono" style={{ color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                Education
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {eduItems.map((item) => (
                  <div key={item.id}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        marginBottom: '0.25rem',
                      }}
                    >
                      <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>
                        {item.company}
                      </strong>
                      <span className="mono" style={{ color: 'var(--text-muted)' }}>
                        {item.start_date} – {item.end_date}
                      </span>
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                      {item.position} — {item.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="resume-section">
              <div className="mono" style={{ color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                Disciplines &amp; Tools
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {skillCategories.map((cat) => (
                  <div key={cat}>
                    <div className="mono" style={{ color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                      {cat}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.925rem' }}>
                      {skills
                        .filter((s) => s.category === cat)
                        .map((s) => s.name)
                        .join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="resume-section">
              <div className="mono" style={{ color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                Selected Work
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {selectedWorks.map((proj) => (
                  <div
                    key={proj.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                    }}
                  >
                    <div>
                      <Link
                        to={`/work/${proj.slug}`}
                        style={{ fontWeight: 500, color: 'var(--text-primary)' }}
                      >
                        {proj.title}
                      </Link>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        {' '}
                        — {proj.category} ({proj.client})
                      </span>
                    </div>
                    <span className="mono" style={{ color: 'var(--text-muted)' }}>
                      {proj.year}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="resume-section">
              <div className="mono" style={{ color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                Profiles
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem 1.75rem' }}>
                {socialLinks
                  .filter((s) => s.active)
                  .map((soc) => (
                    <a
                      key={soc.id}
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-link mono"
                    >
                      <span>{soc.platform}</span>
                      <ArrowUpRight size={13} />
                    </a>
                  ))}
              </div>
            </div>
          </article>
        </div>
      </section>
    </>
  );
};
