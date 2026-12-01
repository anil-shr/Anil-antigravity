import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Maximize2, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectPlate } from '../components/ProjectPlate';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const CaseStudyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { state } = usePortfolio();
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const published = state.projects
    .filter((p) => p.published)
    .sort((a, b) => a.sort_order - b.sort_order);

  const projectIndex = published.findIndex((p) => p.slug === slug);
  const project = projectIndex >= 0 ? published[projectIndex] : undefined;

  useDocumentMeta(
    project
      ? project.seo_title || `${project.title} — ${state.profile.name}`
      : `Case Study Not Found — ${state.profile.name}`,
    project ? project.seo_description || project.description : 'Case study archive'
  );

  if (!project) {
    return (
      <section className="page-header">
        <div className="container">
          <h1 className="page-h1" style={{ marginBottom: '1rem' }}>
            Case Study Not Found
          </h1>
          <p className="lead-copy" style={{ marginBottom: '2rem' }}>
            The requested project slug does not exist or is currently unpublished.
          </p>
          <Link to="/work" className="btn btn-primary">
            <ArrowLeft size={16} />
            <span>Return to Work Archive</span>
          </Link>
        </div>
      </section>
    );
  }

  const prevProject = projectIndex > 0 ? published[projectIndex - 1] : published[published.length - 1];
  const nextProject = projectIndex < published.length - 1 ? published[projectIndex + 1] : published[0];

  const gallery =
    project.gallery_urls && project.gallery_urls.length > 0
      ? project.gallery_urls
      : [project.cover_image_url];

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div style={{ marginBottom: '1.75rem' }}>
            <Link to="/work" className="inline-link mono">
              <ArrowLeft size={14} />
              <span>All Selected Work</span>
            </Link>
          </div>

          <h1 className="page-h1" style={{ marginBottom: '1.5rem' }}>
            {project.title}
          </h1>
          <p className="lead-copy">{project.full_description || project.description}</p>

          <div className="case-meta-grid">
            <div className="case-meta-cell">
              <span className="meta-cell-label">Client</span>
              <span className="meta-cell-value">{project.client || 'Independent'}</span>
            </div>
            <div className="case-meta-cell">
              <span className="meta-cell-label">Year</span>
              <span className="meta-cell-value">{project.year}</span>
            </div>
            <div className="case-meta-cell">
              <span className="meta-cell-label">Role</span>
              <span className="meta-cell-value">{project.role || 'Lead Designer'}</span>
            </div>
            <div className="case-meta-cell">
              <span className="meta-cell-label">Discipline</span>
              <span className="meta-cell-value">
                {project.category}
                {project.subcategory ? ` / ${project.subcategory}` : ''}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          {/* Primary Plate respecting admin-selectable aspect_ratio and object_fit */}
          <div
            style={{
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--surface-secondary)',
              position: 'relative',
            }}
          >
            <ProjectPlate
              src={project.cover_image_url}
              alt={project.title}
              aspectRatio={project.aspect_ratio}
              objectFit={project.object_fit}
              loading="eager"
            />
            <button
              type="button"
              className="icon-btn"
              onClick={() => setLightboxSrc(project.cover_image_url)}
              style={{ position: 'absolute', right: '1rem', bottom: '1rem' }}
              aria-label="Inspect full-resolution plate"
            >
              <Maximize2 size={14} />
              <span className="mono">Inspect</span>
            </button>
          </div>

          <div className="case-narrative-grid">
            <div>
              <span className="section-index-label">01 / Brief &amp; Problem</span>
              <h2 className="section-h2">The Challenge</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <p style={{ color: 'var(--text-secondary)' }}>
                {project.challenge || project.description}
              </p>
              {project.approach && (
                <div>
                  <span className="meta-cell-label" style={{ marginBottom: '0.45rem' }}>
                    Approach
                  </span>
                  <p style={{ color: 'var(--text-secondary)' }}>{project.approach}</p>
                </div>
              )}
            </div>
          </div>

          <div className="case-narrative-grid">
            <div>
              <span className="section-index-label">02 / Execution</span>
              <h2 className="section-h2">Design Solution</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <p style={{ color: 'var(--text-secondary)' }}>
                {project.solution || project.full_description}
              </p>
              {project.process_notes && (
                <div
                  style={{
                    borderLeft: '2px solid var(--accent-primary)',
                    paddingLeft: '1.25rem',
                  }}
                >
                  <span className="meta-cell-label">Production &amp; Process Note</span>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                    {project.process_notes}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="case-narrative-grid">
            <div>
              <span className="section-index-label">03 / Scope &amp; Deliverables</span>
              <h2 className="section-h2">Artifacts Delivered</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {project.deliverables.length > 0 && (
                <div>
                  <span className="meta-cell-label">Deliverables</span>
                  <ul className="deliverables-list" style={{ marginTop: '0.5rem' }}>
                    {project.deliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="hero-meta-strip" style={{ marginTop: 0 }}>
                <div>
                  <span className="meta-cell-label">Services</span>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.925rem' }}>
                    {project.services.join(', ') || project.category}
                  </div>
                </div>
                <div>
                  <span className="meta-cell-label">Software &amp; Stack</span>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.925rem' }}>
                    {project.tools.join(', ') || 'Figma, Adobe CC'}
                  </div>
                </div>
                <div>
                  <span className="meta-cell-label">External Archive</span>
                  {project.project_url ? (
                    <a
                      href={project.project_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-link"
                    >
                      <span>Open External Link</span>
                      <ArrowUpRight size={14} />
                    </a>
                  ) : (
                    <span className="mono">Private Archive</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {gallery.length > 1 && (
            <div style={{ paddingBlock: '3rem' }}>
              <span className="section-index-label">04 / Additional Plates</span>
              <div className="editorial-work-grid" style={{ marginTop: '1.5rem' }}>
                {gallery.slice(1).map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="work-span-6"
                    style={{
                      border: '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                    }}
                    onClick={() => setLightboxSrc(imgUrl)}
                  >
                    <ProjectPlate
                      src={imgUrl}
                      alt={`${project.title} plate ${idx + 2}`}
                      aspectRatio={project.aspect_ratio}
                      objectFit={project.object_fit}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Previous / Next Case Study */}
          {published.length > 1 && (
            <nav className="case-prev-next" aria-label="Case study pagination">
              <Link to={`/work/${prevProject.slug}`} className="case-nav-card">
                <span className="mono" style={{ color: 'var(--text-muted)' }}>
                  &larr; Previous Case Study
                </span>
                <span className="project-h3">{prevProject.title}</span>
              </Link>
              <Link to={`/work/${nextProject.slug}`} className="case-nav-card">
                <span className="mono" style={{ color: 'var(--text-muted)' }}>
                  Next Case Study &rarr;
                </span>
                <span className="project-h3">{nextProject.title}</span>
              </Link>
            </nav>
          )}
        </div>
      </section>

      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full resolution plate viewer"
          onClick={() => setLightboxSrc(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            backgroundColor: 'rgba(17, 19, 17, 0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Close lightbox"
            className="icon-btn"
            style={{ position: 'fixed', top: '1.5rem', right: '1.5rem' }}
          >
            <X size={18} />
            <span className="mono">Close</span>
          </button>
          <img
            src={lightboxSrc}
            alt={project.title}
            onClick={(e) => e.stopPropagation()}
            style={{ maxHeight: '90vh', maxWidth: '92vw', objectFit: 'contain' }}
          />
        </div>
      )}
    </>
  );
};
