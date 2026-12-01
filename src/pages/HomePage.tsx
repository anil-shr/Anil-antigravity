import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectPlate } from '../components/ProjectPlate';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const HomePage: React.FC = () => {
  const { state } = usePortfolio();
  const { profile, projects, services, skills } = state;

  useDocumentMeta(
    `${profile.name} — ${profile.profession} | ${profile.location}`,
    profile.short_bio
  );

  const publishedProjects = projects
    .filter((p) => p.published)
    .sort((a, b) => a.sort_order - b.sort_order);

  const featuredProjects = publishedProjects.filter((p) => p.featured).slice(0, 4);
  const showcaseProjects = featuredProjects.length > 0 ? featuredProjects : publishedProjects.slice(0, 4);
  const activeServices = services.filter((s) => s.active).sort((a, b) => a.sort_order - b.sort_order);

  const skillCategories = Array.from(new Set(skills.map((s) => s.category))).slice(0, 3);

  const spanPattern = ['work-span-7', 'work-span-5', 'work-span-5', 'work-span-7'];

  return (
    <>
      {/* ASYMMETRIC SPLIT HERO — Starts cleanly with display H1, zero hero pills */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content">
              <h1 className="hero-h1">{profile.hero_heading}</h1>
              <p className="lead-copy">{profile.hero_description}</p>

              <div className="hero-actions">
                <Link to={profile.primary_cta_url || '/work'} className="btn btn-primary">
                  <span>{profile.primary_cta_label || 'View Selected Work'}</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to={profile.secondary_cta_url || '/services'} className="btn btn-secondary">
                  <span>{profile.secondary_cta_label || 'Explore Services'}</span>
                </Link>
                <Link to="/contact" className="btn btn-ghost">
                  <span>Start an Inquiry</span>
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="hero-meta-strip">
                <div>
                  <span className="meta-cell-label">Studio Base</span>
                  <span className="meta-cell-value">{profile.location}</span>
                </div>
                <div>
                  <span className="meta-cell-label">Disciplines</span>
                  <span className="meta-cell-value">
                    Graphic, Brand, UI/UX, Web &amp; Motion
                  </span>
                </div>
                <div>
                  <span className="meta-cell-label">Availability</span>
                  <span className="meta-cell-value">{profile.availability}</span>
                </div>
              </div>
            </div>

            <figure className="hero-portrait-frame" style={{ margin: 0 }}>
              <div className="hero-portrait-media">
                <img
                  src={profile.profile_image_url || '/images/anil-portrait.jpg'}
                  alt={`${profile.name}, ${profile.profession}`}
                  loading="eager"
                />
              </div>
              <figcaption className="hero-portrait-caption">
                <span>{profile.name}</span>
                <span>28.2096° N, 83.9856° E</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* CURATED WORK — Mixed Aspect Ratios & Admin-Controlled Object Fit */}
      <section className="section-block">
        <div className="container">
          <div className="section-head-row">
            <div>
              <span className="section-index-label">01 / Selected Case Studies</span>
              <h2 className="section-h2">Selected Work</h2>
            </div>
            <Link to="/work" className="inline-link">
              <span>View complete archive ({publishedProjects.length})</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="editorial-work-grid">
            {showcaseProjects.map((project, idx) => (
              <article
                key={project.id}
                className={`project-article ${spanPattern[idx % spanPattern.length]}`}
              >
                <Link
                  to={`/work/${project.slug}`}
                  className="project-plate-link"
                  aria-label={`Read case study: ${project.title}`}
                >
                  <ProjectPlate
                    src={project.cover_image_url}
                    alt={project.title}
                    aspectRatio={project.aspect_ratio}
                    objectFit={project.object_fit}
                    loading={idx < 2 ? 'eager' : 'lazy'}
                  />
                </Link>

                <div className="project-meta-row">
                  <span>
                    {String(idx + 1).padStart(2, '0')} — {project.category}
                    {project.subcategory ? ` / ${project.subcategory}` : ''}
                  </span>
                  <span>{project.year}</span>
                </div>

                <h3 className="project-h3">
                  <Link to={`/work/${project.slug}`} className="project-title-link">
                    {project.title}
                  </Link>
                </h3>

                <p className="project-summary">
                  {project.short_description || project.description}
                </p>

                <div>
                  <Link to={`/work/${project.slug}`} className="inline-link mono">
                    <span>Case Study &amp; Process</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* EDITORIAL SERVICES INDEX — Hairline Rows, Zero Card Clutter */}
      <section className="section-block">
        <div className="container">
          <div className="section-head-row">
            <div>
              <span className="section-index-label">02 / Capabilities</span>
              <h2 className="section-h2">Services &amp; Scope</h2>
            </div>
            <Link to="/services" className="inline-link">
              <span>Detailed deliverables &amp; workflow</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="index-list">
            {activeServices.map((service, idx) => (
              <div key={service.id} className="index-row">
                <span className="index-num">{String(idx + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="project-h3" style={{ marginBottom: '0.5rem' }}>
                    {service.title}
                  </h3>
                  {service.timeline_note && (
                    <span className="mono" style={{ color: 'var(--text-muted)' }}>
                      Typical cadence: {service.timeline_note}
                    </span>
                  )}
                </div>
                <div>
                  <p className="muted-copy">{service.description}</p>
                  {service.deliverables.length > 0 && (
                    <ul className="deliverables-list">
                      {service.deliverables.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TYPOGRAPHIC COLUMNS — Skills & Disciplines */}
      <section className="section-block">
        <div className="container">
          <div className="section-head-row">
            <div>
              <span className="section-index-label">03 / Craft &amp; Tools</span>
              <h2 className="section-h2">Disciplines &amp; Software</h2>
            </div>
            <Link to="/skills" className="inline-link">
              <span>Full technical index</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="skills-columns">
            {skillCategories.map((cat) => (
              <div key={cat} className="skill-column">
                <h3 className="skill-column-heading">{cat}</h3>
                {skills
                  .filter((s) => s.category === cat)
                  .sort((a, b) => a.sort_order - b.sort_order)
                  .slice(0, 4)
                  .map((skill) => (
                    <div key={skill.id} className="skill-entry">
                      <div className="skill-entry-name">{skill.name}</div>
                      {skill.proficiency_note && (
                        <div className="skill-entry-note">{skill.proficiency_note}</div>
                      )}
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CURRICULUM VITAE & DIRECT COMMISSION CALLOUT */}
      <section className="section-block">
        <div className="container">
          <div className="page-header-grid">
            <div>
              <span className="section-index-label">04 / Commission &amp; Credentials</span>
              <h2 className="section-h2" style={{ marginBottom: '1rem' }}>
                Available for brand identities, editorial print, and product interfaces.
              </h2>
              <p className="lead-copy">
                Working directly with founders, publishers, and engineering teams in Pokhara,
                Kathmandu, and globally.
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1rem',
                justifyContent: 'flex-start',
              }}
            >
              <Link to="/contact" className="btn btn-primary">
                <span>Discuss a Project</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/resume" className="btn btn-secondary">
                <span>View Printable CV</span>
              </Link>
              <Link to="/games-tools" className="btn btn-ghost">
                <span>Designer Tools &amp; Arcade</span>
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
