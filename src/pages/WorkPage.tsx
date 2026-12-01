import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectPlate } from '../components/ProjectPlate';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const WorkPage: React.FC = () => {
  const { state } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useDocumentMeta(
    `Selected Work — ${state.profile.name}`,
    'Curated portfolio archive of brand identities, print monographs, silkscreen posters, packaging systems, and UI/UX interfaces.'
  );

  const publishedProjects = useMemo(
    () =>
      state.projects
        .filter((p) => p.published)
        .sort((a, b) => a.sort_order - b.sort_order),
    [state.projects]
  );

  const categories = useMemo(() => {
    const cats = Array.from(new Set(publishedProjects.map((p) => p.category)));
    return ['All', ...cats];
  }, [publishedProjects]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedProjects.filter((p) => {
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [publishedProjects, selectedCategory, searchQuery]);

  const getSpanClass = (ratio: string, index: number) => {
    if (ratio === 'wide' && index % 3 === 0) return 'work-span-full';
    if (ratio === 'portrait') return 'work-span-5';
    return index % 2 === 0 ? 'work-span-7' : 'work-span-6';
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="page-header-grid">
            <div>
              <h1 className="page-h1">Selected Work</h1>
            </div>
            <p className="lead-copy">
              Brand systems, tactile packaging, editorial monographs, exhibition posters, and
              digital product interfaces—framed to honor each medium&apos;s native proportions.
            </p>
          </div>
        </div>
      </section>

      <section className="section-block" style={{ paddingTop: '0' }}>
        <div className="container">
          <div className="filter-toolbar">
            <div className="filter-tabs" role="tablist" aria-label="Filter projects by discipline">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`filter-tab${selectedCategory === cat ? ' active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={{ position: 'relative', minWidth: '240px', flex: '0 1 300px' }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="search"
                id="work-search-input"
                className="editorial-input"
                style={{ paddingLeft: '2.3rem', paddingBlock: '0.55rem' }}
                placeholder="Search title, client, or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search portfolio projects"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div style={{ paddingBlock: '4rem', textAlign: 'left' }}>
              <p className="lead-copy" style={{ marginBottom: '1rem' }}>
                No published case studies match &ldquo;{searchQuery}&rdquo; in {selectedCategory}.
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="editorial-work-grid">
              {filtered.map((project, idx) => (
                <article
                  key={project.id}
                  className={`project-article ${getSpanClass(project.aspect_ratio, idx)}`}
                >
                  <Link
                    to={`/work/${project.slug}`}
                    className="project-plate-link"
                    aria-label={`Open ${project.title}`}
                  >
                    <ProjectPlate
                      src={project.cover_image_url}
                      alt={project.title}
                      aspectRatio={project.aspect_ratio}
                      objectFit={project.object_fit}
                    />
                  </Link>

                  <div className="project-meta-row">
                    <span>
                      {String(idx + 1).padStart(2, '0')} — {project.category}
                      {project.subcategory ? ` / ${project.subcategory}` : ''}
                    </span>
                    <span>
                      {project.client} · {project.year}
                    </span>
                  </div>

                  <h2 className="project-h3">
                    <Link to={`/work/${project.slug}`} className="project-title-link">
                      {project.title}
                    </Link>
                  </h2>

                  <p className="project-summary">
                    {project.short_description || project.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                    <Link to={`/work/${project.slug}`} className="inline-link mono">
                      <span>Read Case Study</span>
                      <ArrowRight size={14} />
                    </Link>
                    <span className="mono" style={{ color: 'var(--text-muted)' }}>
                      Frame: {project.aspect_ratio} / {project.object_fit}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
