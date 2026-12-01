import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const ServicesPage: React.FC = () => {
  const { state } = usePortfolio();
  const { services, profile } = state;

  useDocumentMeta(
    `Services — ${profile.name}`,
    'Brand identity systems, UI/UX & web design, editorial print & packaging dielines, and motion graphics by Anil Shrestha.'
  );

  const activeServices = services.filter((s) => s.active).sort((a, b) => a.sort_order - b.sort_order);

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="page-header-grid">
            <div>
              <h1 className="page-h1">Services</h1>
            </div>
            <p className="lead-copy">
              Focused engagements structured around clear deliverables, direct communication, and
              production-ready assets for studios, founders, and publishers.
            </p>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="index-list">
            {activeServices.map((service, idx) => (
              <article key={service.id} className="index-row">
                <span className="index-num">{String(idx + 1).padStart(2, '0')}</span>
                <div>
                  <h2 className="project-h3" style={{ marginBottom: '0.6rem' }}>
                    {service.title}
                  </h2>
                  {service.timeline_note && (
                    <div className="mono" style={{ color: 'var(--text-muted)' }}>
                      Estimated timeline: {service.timeline_note}
                    </div>
                  )}
                </div>
                <div>
                  <p className="muted-copy">{service.description}</p>
                  {service.deliverables.length > 0 && (
                    <ul className="deliverables-list">
                      {service.deliverables.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="page-header-grid">
            <div>
              <span className="section-index-label">Commissioning a Project</span>
              <h2 className="section-h2" style={{ marginBottom: '1rem' }}>
                Have a brief, print specification, or product scope in mind?
              </h2>
              <p className="lead-copy">
                Share your timeline, deliverables, and context. I respond to project inquiries
                within two business days from Pokhara (NPT, UTC+5:45).
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/contact" className="btn btn-primary">
                <span>Submit Project Inquiry</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/work" className="btn btn-secondary">
                <span>Review Past Work</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
