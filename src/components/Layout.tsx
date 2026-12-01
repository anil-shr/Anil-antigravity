import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { usePortfolio } from '../context/PortfolioContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/skills', label: 'Skills' },
  { to: '/services', label: 'Services' },
  { to: '/work', label: 'Work' },
  { to: '/games-tools', label: 'Games & Tools' },
  { to: '/resume', label: 'Resume' },
  { to: '/contact', label: 'Contact' },
];

export const Layout: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { state } = usePortfolio();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const activeSocials = state.socialLinks.filter((s) => s.active);

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-mark" aria-label="Anil Shrestha Home">
            <span className="brand-monogram" aria-hidden="true">
              AS
            </span>
            <span>{state.profile.name}</span>
          </Link>

          <nav className="primary-nav" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              id="theme-toggle-btn"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              <span className="mono">{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>

            <button
              type="button"
              id="mobile-menu-btn"
              className="icon-btn mobile-menu-toggle"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Toggle Navigation Menu"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="mobile-drawer">
            <div className="container">
              <nav className="mobile-nav-list" aria-label="Mobile Navigation">
                {NAV_ITEMS.map((item, idx) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}
                  >
                    <span>{item.label}</span>
                    <span className="mono">0{idx + 1}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>
        )}
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <Link to="/" className="brand-mark" style={{ marginBottom: '1rem' }}>
                <span className="brand-monogram" aria-hidden="true">
                  AS
                </span>
                <span>{state.profile.name}</span>
              </Link>
              <p className="muted-copy" style={{ fontSize: '0.925rem', marginBottom: '1.25rem' }}>
                {state.profile.short_bio}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <span className="mono">{state.profile.location}</span>
                <a
                  href={`mailto:${state.settings.contact_email}`}
                  className="inline-link"
                  style={{ width: 'fit-content', fontSize: '0.925rem' }}
                >
                  {state.settings.contact_email}
                </a>
              </div>
            </div>

            <div>
              <h2 className="footer-heading">Index</h2>
              <ul className="footer-list">
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/about">About</Link>
                </li>
                <li>
                  <Link to="/skills">Skills</Link>
                </li>
                <li>
                  <Link to="/services">Services</Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="footer-heading">Practice</h2>
              <ul className="footer-list">
                <li>
                  <Link to="/work">Selected Work</Link>
                </li>
                <li>
                  <Link to="/games-tools">Games &amp; Tools</Link>
                </li>
                <li>
                  <Link to="/resume">Curriculum Vitae</Link>
                </li>
                <li>
                  <Link to="/contact">Project Inquiry</Link>
                </li>
                <li>
                  <Link to="/admin">Studio CMS</Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="footer-heading">Profiles</h2>
              <ul className="footer-list">
                {activeSocials.map((soc) => (
                  <li key={soc.id}>
                    <a
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                    >
                      <span>{soc.platform}</span>
                      <ArrowUpRight size={13} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              &copy; {new Date().getFullYear()} {state.profile.name}. All rights reserved.
            </span>
            <span>{state.settings.colophon || 'Designed with intention in Nepal.'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
