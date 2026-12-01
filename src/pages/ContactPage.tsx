import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

function getNepalTimeString(): string {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const npt = new Date(utcMs + (5 * 60 + 45) * 60000);
  return npt.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export const ContactPage: React.FC = () => {
  const { state, submitContactMessage } = usePortfolio();
  const { profile, settings, socialLinks } = state;

  useDocumentMeta(
    `Contact — ${profile.name}`,
    `Start a design commission or project inquiry with ${profile.name} in ${profile.location}.`
  );

  const [nptTime, setNptTime] = useState<string>(getNepalTimeString);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [projectType, setProjectType] = useState('Brand Identity & Packaging');
  const [budgetRange, setBudgetRange] = useState('$1,000 – $3,000');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNptTime(getNepalTimeString()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please complete your name, email, and project brief.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        company: company.trim(),
        project_type: projectType,
        budget_range: budgetRange,
        subject: subject.trim() || `${projectType} Inquiry`,
        message: message.trim(),
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not submit inquiry. Please email directly.');
      } else {
        setSubmitted(true);
        setName('');
        setEmail('');
        setCompany('');
        setSubject('');
        setMessage('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="page-header-grid">
            <div>
              <h1 className="page-h1">Contact</h1>
            </div>
            <p className="lead-copy">
              Direct inquiries for brand identity, editorial print, packaging dielines, UI/UX
              systems, and web design collaborations.
            </p>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="contact-layout">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div style={{ borderTop: '2px solid var(--text-primary)', paddingTop: '1.25rem' }}>
                <span className="meta-cell-label">Direct Email</span>
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="project-h3 inline-link"
                  style={{ borderBottomWidth: '1px' }}
                >
                  {settings.contact_email}
                </a>
              </div>

              {settings.enable_whatsapp && settings.whatsapp_url && (
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
                  <span className="meta-cell-label">WhatsApp Direct</span>
                  <a
                    href={settings.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-link"
                  >
                    <span>Message on WhatsApp</span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              )}

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
                <span className="meta-cell-label">Studio Base &amp; Local Time</span>
                <div style={{ fontWeight: 500, marginBottom: '0.25rem' }}>{profile.location}</div>
                <div className="mono" style={{ color: 'var(--accent-primary)' }}>
                  NPT (UTC+5:45) — {nptTime}
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
                <span className="meta-cell-label">Availability</span>
                <div style={{ color: 'var(--text-secondary)' }}>{profile.availability}</div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
                <span className="meta-cell-label">Social Profiles</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem 1.25rem', marginTop: '0.5rem' }}>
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
            </div>

            <div className="tool-workspace">
              {submitted ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'var(--status-success)' }}>
                    <CheckCircle2 size={22} />
                    <span className="mono-md">INQUIRY LOGGED IN CMS</span>
                  </div>
                  <h2 className="section-h2">Thank you for reaching out.</h2>
                  <p className="muted-copy">
                    Your brief has been stored securely in the studio inbox. Expect a direct
                    response within two business days.
                  </p>
                  <div>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setSubmitted(false)}
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="form-grid" noValidate>
                  <div className="form-field">
                    <label htmlFor="contact-name" className="form-label">
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      className="editorial-input"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-email" className="form-label">
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      className="editorial-input"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-company" className="form-label">
                      Studio / Organization
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      className="editorial-input"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-type" className="form-label">
                      Discipline
                    </label>
                    <select
                      id="contact-type"
                      className="editorial-select"
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                    >
                      <option>Brand Identity &amp; Packaging</option>
                      <option>UI/UX &amp; Design System</option>
                      <option>Editorial Print &amp; Book Design</option>
                      <option>Web Design &amp; Frontend</option>
                      <option>Poster, Collateral &amp; Motion</option>
                      <option>General Inquiry</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-budget" className="form-label">
                      Estimated Budget
                    </label>
                    <select
                      id="contact-budget"
                      className="editorial-select"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                    >
                      <option>Under $1,000</option>
                      <option>$1,000 – $3,000</option>
                      <option>$3,000 – $6,000</option>
                      <option>$6,000+</option>
                      <option>To be scoped</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-subject" className="form-label">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      className="editorial-input"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Brief title"
                    />
                  </div>

                  <div className="form-field full">
                    <label htmlFor="contact-message" className="form-label">
                      Project Brief, Scope &amp; Timeline *
                    </label>
                    <textarea
                      id="contact-message"
                      className="editorial-textarea"
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your goals, deliverables, print or digital requirements, and target launch window..."
                    />
                  </div>

                  {errorMsg && (
                    <div
                      className="form-field full mono"
                      style={{ color: 'var(--status-error)' }}
                      role="alert"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="form-field full" style={{ marginTop: '0.5rem' }}>
                    <button
                      type="submit"
                      id="contact-submit-btn"
                      className="btn btn-primary"
                      disabled={submitting}
                      style={{ width: 'fit-content' }}
                    >
                      <Send size={15} />
                      <span>{submitting ? 'Sending Inquiry...' : 'Submit Project Inquiry'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
