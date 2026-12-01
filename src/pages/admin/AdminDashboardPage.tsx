import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Copy,
  FileImage,
  FolderKanban,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Moon,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Sun,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useTheme } from '../../context/ThemeContext';
import { ProjectPlate } from '../../components/ProjectPlate';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import type {
  ExperienceItem,
  MessageStatus,
  Project,
  ProjectAspectRatio,
  ProjectObjectFit,
  ServiceItem,
  SkillItem,
  SocialLink,
} from '../../types/cms';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'services'
  | 'skills'
  | 'media'
  | 'inbox'
  | 'profile'
  | 'settings';

function createBlankProject(nextOrder: number): Project {
  const now = new Date().toISOString();
  return {
    id: '',
    title: 'New Case Study',
    slug: `new-case-study-${Date.now().toString(36).slice(-4)}`,
    category: 'Branding',
    subcategory: 'Identity',
    tags: ['Branding', 'Typography'],
    description: '',
    short_description: '',
    full_description: '',
    year: String(new Date().getFullYear()),
    client: '',
    role: 'Multidisciplinary Designer',
    services: ['Brand Identity'],
    deliverables: ['Visual Identity Suite'],
    tools: ['Figma', 'Adobe Illustrator'],
    challenge: '',
    approach: '',
    solution: '',
    process_notes: '',
    cover_image_url: '/images/kora-organic.jpg',
    gallery_urls: [],
    aspect_ratio: 'landscape',
    object_fit: 'cover',
    project_url: '',
    featured: false,
    published: true,
    sort_order: nextOrder,
    seo_title: '',
    seo_description: '',
    created_at: now,
    updated_at: now,
  };
}

export const AdminDashboardPage: React.FC = () => {
  const {
    state,
    isAuthenticated,
    userEmail,
    syncBackend,
    realtimeConnected,
    lastSyncedAt,
    signOut,
    updateProfile,
    upsertProject,
    deleteProject,
    upsertService,
    deleteService,
    upsertSkill,
    deleteSkill,
    upsertExperience,
    deleteExperience,
    upsertSocialLink,
    deleteSocialLink,
    uploadMediaFile,
    addExternalMedia,
    deleteMedia,
    updateMessageStatus,
    deleteMessage,
    updateSettings,
    resetLocalDemoData,
  } = usePortfolio();

  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<string | null>(null);

  // Project editor state
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Quick-add states
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Graphic Design & Print');
  const [newSkillNote, setNewSkillNote] = useState('');

  const [newExpType, setNewExpType] = useState<'experience' | 'education'>('experience');
  const [newExpCompany, setNewExpCompany] = useState('');
  const [newExpPosition, setNewExpPosition] = useState('');
  const [newExpStart, setNewExpStart] = useState('2025');
  const [newExpEnd, setNewExpEnd] = useState('Present');
  const [newExpLocation, setNewExpLocation] = useState('Pokhara, Nepal');
  const [newExpDesc, setNewExpDesc] = useState('');

  const [newSrvTitle, setNewSrvTitle] = useState('');
  const [newSrvTimeline, setNewSrvTimeline] = useState('2–4 Weeks');
  const [newSrvDesc, setNewSrvDesc] = useState('');
  const [newSrvDeliverables, setNewSrvDeliverables] = useState('');

  const [newSocialPlatform, setNewSocialPlatform] = useState('');
  const [newSocialUrl, setNewSocialUrl] = useState('');

  const [extMediaUrl, setExtMediaUrl] = useState('');
  const [extMediaName, setExtMediaName] = useState('');
  const [extMediaAlt, setExtMediaAlt] = useState('');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const [inboxFilter, setInboxFilter] = useState<'all' | MessageStatus>('all');

  // Profile & settings controlled copies
  const [profileDraft, setProfileDraft] = useState(state.profile);
  const [settingsDraft, setSettingsDraft] = useState(state.settings);

  useDocumentMeta('Studio CMS — Anil Shrestha', 'Private Realtime Portfolio CMS');

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const unreadCount = state.messages.filter((m) => m.status === 'unread').length;

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    await upsertProject(editingProject);
    setEditingProject(null);
    notify('Case study saved and synced in realtime.');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const asset = await uploadMediaFile(file, file.name);
      notify(`Uploaded ${asset.original_name}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      e.target.value = '';
    }
  };

  const NAV: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban size={16} />, badge: state.projects.length },
    { id: 'services', label: 'Services', icon: <Layers size={16} />, badge: state.services.length },
    { id: 'skills', label: 'Skills & CV', icon: <Briefcase size={16} /> },
    { id: 'media', label: 'Media Library', icon: <FileImage size={16} />, badge: state.media.length },
    { id: 'inbox', label: 'Inquiries', icon: <Inbox size={16} />, badge: unreadCount || undefined },
    { id: 'profile', label: 'Profile & Socials', icon: <User size={16} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={16} /> },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div>
          <Link to="/" className="brand-mark">
            <span className="brand-monogram">AS</span>
            <span>Studio CMS</span>
          </Link>

          <div
            style={{
              marginTop: '1rem',
              padding: '0.65rem 0.75rem',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-main)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
            }}
          >
            <span className={`status-dot ${realtimeConnected ? 'online' : 'offline'}`} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="mono" style={{ color: 'var(--text-primary)' }}>
                {syncBackend === 'supabase' ? 'Supabase Realtime' : 'Local Realtime Sync'}
              </div>
              <div
                className="mono"
                title={userEmail ?? ''}
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.68rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {userEmail}
              </div>
            </div>
          </div>

          <nav className="admin-nav" aria-label="CMS Sections">
            {NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-btn${tab === item.id ? ' active' : ''}`}
                onClick={() => {
                  setTab(item.id);
                  if (item.id === 'profile') setProfileDraft(state.profile);
                  if (item.id === 'settings') setSettingsDraft(state.settings);
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && <span className="mono">{item.badge}</span>}
              </button>
            ))}
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-subtle)' }}>
          <Link to="/" className="btn btn-secondary btn-sm">
            <span>View Public Site</span>
            <ArrowUpRight size={14} />
          </Link>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              style={{ whiteSpace: 'nowrap', paddingInline: '0.45rem' }}
            >
              {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
              <span className="mono">{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => signOut()}
              style={{ whiteSpace: 'nowrap', paddingInline: '0.45rem' }}
            >
              <LogOut size={13} />
              <span className="mono">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <span className="mono" style={{ color: 'var(--accent-primary)' }}>
              ANIL SHRESTHA / EDITORIAL CMS
            </span>
            <h1 style={{ fontSize: '1.85rem', letterSpacing: '-0.025em', textTransform: 'capitalize' }}>
              {tab === 'skills' ? 'Skills & Curriculum Vitae' : tab}
            </h1>
          </div>
          {toast && (
            <div
              role="status"
              className="mono"
              style={{
                padding: '0.55rem 0.9rem',
                border: '1px solid var(--status-success)',
                color: 'var(--status-success)',
                backgroundColor: 'var(--surface-primary)',
              }}
            >
              {toast}
            </div>
          )}
        </div>

        {/* 1. OVERVIEW */}
        {tab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            <div className="admin-metrics">
              <div className="admin-card">
                <span className="meta-cell-label">Published Projects</span>
                <div className="section-h2">
                  {state.projects.filter((p) => p.published).length} / {state.projects.length}
                </div>
              </div>
              <div className="admin-card">
                <span className="meta-cell-label">Unread Inquiries</span>
                <div className="section-h2" style={{ color: unreadCount > 0 ? 'var(--accent-primary)' : undefined }}>
                  {unreadCount}
                </div>
              </div>
              <div className="admin-card">
                <span className="meta-cell-label">Active Services</span>
                <div className="section-h2">{state.services.filter((s) => s.active).length}</div>
              </div>
              <div className="admin-card">
                <span className="meta-cell-label">Media Assets</span>
                <div className="section-h2">{state.media.length}</div>
              </div>
            </div>

            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Realtime Publishing Architecture</h2>
              <p className="muted-copy">
                Changes saved in this CMS immediately broadcast to all open tabs and public routes
                via{' '}
                <strong>
                  {syncBackend === 'supabase'
                    ? 'Supabase Postgres Realtime (postgres_changes)'
                    : 'Browser BroadcastChannel + localStorage preview sync'}
                </strong>
                . Last synchronized:{' '}
                <span className="mono">{lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString() : '—'}</span>
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setEditingProject(createBlankProject(state.projects.length + 1));
                    setTab('projects');
                  }}
                >
                  <Plus size={14} />
                  <span>New Case Study</span>
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setTab('inbox')}>
                  <span>Open Inquiries ({unreadCount} unread)</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. PROJECTS MANAGER (WITH ASPECT_RATIO & OBJECT_FIT LIVE PREVIEW) */}
        {tab === 'projects' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {editingProject ? (
              <form onSubmit={handleSaveProject} className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                  <h2 style={{ fontSize: '1.35rem' }}>
                    {editingProject.id ? `Edit: ${editingProject.title}` : 'Create Case Study'}
                  </h2>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setEditingProject(null)}
                  >
                    Cancel
                  </button>
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label className="form-label">Project Title *</label>
                    <input
                      className="editorial-input"
                      required
                      value={editingProject.title}
                      onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">URL Slug *</label>
                    <input
                      className="editorial-input"
                      required
                      value={editingProject.slug}
                      onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Discipline Category</label>
                    <select
                      className="editorial-select"
                      value={editingProject.category}
                      onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                    >
                      <option>Branding</option>
                      <option>UI/UX Design</option>
                      <option>Graphic Design</option>
                      <option>Web Design</option>
                      <option>Motion Graphics</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Subcategory</label>
                    <input
                      className="editorial-input"
                      value={editingProject.subcategory}
                      onChange={(e) => setEditingProject({ ...editingProject, subcategory: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Client</label>
                    <input
                      className="editorial-input"
                      value={editingProject.client}
                      onChange={(e) => setEditingProject({ ...editingProject, client: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Year</label>
                    <input
                      className="editorial-input"
                      value={editingProject.year}
                      onChange={(e) => setEditingProject({ ...editingProject, year: e.target.value })}
                    />
                  </div>

                  {/* MEDIA PRESENTATION CONTROLS: aspect_ratio & object_fit */}
                  <div className="form-field">
                    <label className="form-label">Aspect Ratio Framing</label>
                    <select
                      className="editorial-select"
                      value={editingProject.aspect_ratio}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          aspect_ratio: e.target.value as ProjectAspectRatio,
                        })
                      }
                    >
                      <option value="landscape">Landscape (4:3) — Monographs, Packaging</option>
                      <option value="portrait">Portrait (3:4) — Posters, Vertical Print</option>
                      <option value="square">Square (1:1) — Identity Marks, Social</option>
                      <option value="wide">Wide (16:9) — Web &amp; UI/UX Interfaces</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label">Object-Fit Mode (Prevent Awkward Cropping)</label>
                    <select
                      className="editorial-select"
                      value={editingProject.object_fit}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          object_fit: e.target.value as ProjectObjectFit,
                        })
                      }
                    >
                      <option value="cover">cover — Fill frame edge-to-edge</option>
                      <option value="contain">contain — Preserve full poster / packaging margins</option>
                      <option value="original">original — Natural uncropped intrinsic aspect</option>
                    </select>
                  </div>

                  <div className="form-field full">
                    <label className="form-label">Cover Image URL (or pick from Media Library below)</label>
                    <input
                      className="editorial-input"
                      value={editingProject.cover_image_url}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, cover_image_url: e.target.value })
                      }
                    />
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.5rem' }}>
                      {state.media.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          className="filter-tab"
                          onClick={() =>
                            setEditingProject({ ...editingProject, cover_image_url: m.url })
                          }
                        >
                          Use {m.filename}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field full">
                    <span className="form-label">Live Framing Preview ({editingProject.aspect_ratio} / {editingProject.object_fit})</span>
                    <div style={{ maxWidth: '420px', border: '1px solid var(--border-subtle)' }}>
                      <ProjectPlate
                        src={editingProject.cover_image_url}
                        alt={editingProject.title}
                        aspectRatio={editingProject.aspect_ratio}
                        objectFit={editingProject.object_fit}
                      />
                    </div>
                  </div>

                  <div className="form-field full">
                    <label className="form-label">Short Editorial Summary</label>
                    <input
                      className="editorial-input"
                      value={editingProject.short_description}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          short_description: e.target.value,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="form-field full">
                    <label className="form-label">Full Case Study Overview</label>
                    <textarea
                      className="editorial-textarea"
                      value={editingProject.full_description}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, full_description: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Challenge</label>
                    <textarea
                      className="editorial-textarea"
                      value={editingProject.challenge}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, challenge: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Solution</label>
                    <textarea
                      className="editorial-textarea"
                      value={editingProject.solution}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, solution: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Deliverables (one per line)</label>
                    <textarea
                      className="editorial-textarea"
                      value={editingProject.deliverables.join('\n')}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          deliverables: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Process / Pre-Press Notes</label>
                    <textarea
                      className="editorial-textarea"
                      value={editingProject.process_notes}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, process_notes: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">External Project URL</label>
                    <input
                      className="editorial-input"
                      value={editingProject.project_url}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, project_url: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Sort Order</label>
                    <input
                      type="number"
                      className="editorial-input"
                      value={editingProject.sort_order}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          sort_order: Number(e.target.value) || 0,
                        })
                      }
                    />
                  </div>

                  <div className="form-field full" style={{ flexDirection: 'row', gap: '2rem', alignItems: 'center' }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={editingProject.published}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, published: e.target.checked })
                        }
                      />
                      <span>Published on public site</span>
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={editingProject.featured}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, featured: e.target.checked })
                        }
                      />
                      <span>Featured on Home page</span>
                    </label>
                  </div>
                </div>

                <div>
                  <button type="submit" className="btn btn-primary">
                    <Save size={15} />
                    <span>Save &amp; Sync Case Study</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="admin-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
                  <h2 style={{ fontSize: '1.25rem' }}>Case Studies ({state.projects.length})</h2>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setEditingProject(createBlankProject(state.projects.length + 1))}
                  >
                    <Plus size={14} />
                    <span>Add Case Study</span>
                  </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Discipline</th>
                        <th>Framing</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {state.projects
                        .slice()
                        .sort((a, b) => a.sort_order - b.sort_order)
                        .map((proj) => (
                          <tr key={proj.id}>
                            <td>
                              <strong>{proj.title}</strong>
                              <div className="mono" style={{ color: 'var(--text-muted)' }}>
                                /work/{proj.slug}
                              </div>
                            </td>
                            <td>{proj.category}</td>
                            <td className="mono">
                              {proj.aspect_ratio} / {proj.object_fit}
                            </td>
                            <td className="mono">
                              {proj.published ? 'Published' : 'Draft'}
                              {proj.featured ? ' · Featured' : ''}
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => setEditingProject(proj)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn"
                                  aria-label={`Delete ${proj.title}`}
                                  onClick={async () => {
                                    await deleteProject(proj.id);
                                    notify(`Deleted "${proj.title}"`);
                                  }}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. SERVICES MANAGER */}
        {tab === 'services' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="admin-card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Active Services</h2>
              <div className="index-list">
                {state.services.map((srv) => (
                  <div
                    key={srv.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '1rem',
                      paddingBlock: '1rem',
                      borderBottom: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <strong>{srv.title}</strong>{' '}
                      <span className="mono" style={{ color: 'var(--text-muted)' }}>
                        ({srv.timeline_note || 'Flexible'})
                      </span>
                      <p className="muted-copy" style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>
                        {srv.description}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={async () => {
                          await upsertService({ ...srv, active: !srv.active });
                          notify(`Service ${srv.active ? 'hidden' : 'activated'}.`);
                        }}
                      >
                        {srv.active ? 'Active' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={async () => {
                          await deleteService(srv.id);
                          notify('Service removed.');
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form
              className="admin-card form-grid"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newSrvTitle.trim()) return;
                const item: ServiceItem = {
                  id: '',
                  title: newSrvTitle.trim(),
                  description: newSrvDesc.trim(),
                  deliverables: newSrvDeliverables
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                  timeline_note: newSrvTimeline.trim(),
                  featured: true,
                  sort_order: state.services.length + 1,
                  active: true,
                };
                await upsertService(item);
                setNewSrvTitle('');
                setNewSrvDesc('');
                setNewSrvDeliverables('');
                notify('New service published.');
              }}
            >
              <div className="form-field">
                <label className="form-label">New Service Title *</label>
                <input
                  className="editorial-input"
                  required
                  value={newSrvTitle}
                  onChange={(e) => setNewSrvTitle(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Timeline Estimate</label>
                <input
                  className="editorial-input"
                  value={newSrvTimeline}
                  onChange={(e) => setNewSrvTimeline(e.target.value)}
                />
              </div>
              <div className="form-field full">
                <label className="form-label">Description</label>
                <textarea
                  className="editorial-textarea"
                  value={newSrvDesc}
                  onChange={(e) => setNewSrvDesc(e.target.value)}
                />
              </div>
              <div className="form-field full">
                <label className="form-label">Deliverables (one per line)</label>
                <textarea
                  className="editorial-textarea"
                  value={newSrvDeliverables}
                  onChange={(e) => setNewSrvDeliverables(e.target.value)}
                />
              </div>
              <div className="form-field full">
                <button type="submit" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
                  <Plus size={14} />
                  <span>Add Service</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 4. SKILLS & EXPERIENCE */}
        {tab === 'skills' && (
          <div className="tool-grid-2">
            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Skills ({state.skills.length})</h2>
              <form
                style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newSkillName.trim()) return;
                  const sk: SkillItem = {
                    id: '',
                    name: newSkillName.trim(),
                    category: newSkillCategory,
                    proficiency_note: newSkillNote.trim(),
                    sort_order: state.skills.length + 1,
                  };
                  await upsertSkill(sk);
                  setNewSkillName('');
                  setNewSkillNote('');
                  notify('Skill added.');
                }}
              >
                <input
                  className="editorial-input"
                  placeholder="Skill or software name"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  required
                />
                <select
                  className="editorial-select"
                  value={newSkillCategory}
                  onChange={(e) => setNewSkillCategory(e.target.value)}
                >
                  <option>Graphic Design &amp; Print</option>
                  <option>UI/UX &amp; Digital Systems</option>
                  <option>Software &amp; Production</option>
                </select>
                <input
                  className="editorial-input"
                  placeholder="Focus note (e.g. CMYK, Figma variables)"
                  value={newSkillNote}
                  onChange={(e) => setNewSkillNote(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
                  <Plus size={14} />
                  <span>Add Skill</span>
                </button>
              </form>

              <div>
                {state.skills.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBlock: '0.65rem',
                      borderBottom: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 500 }}>{s.name}</div>
                      <div className="mono" style={{ color: 'var(--text-muted)' }}>
                        {s.category}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={async () => {
                        await deleteSkill(s.id);
                        notify('Skill removed.');
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Experience &amp; Education ({state.experience.length})</h2>
              <form
                style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newExpCompany.trim() || !newExpPosition.trim()) return;
                  const ex: ExperienceItem = {
                    id: '',
                    entry_type: newExpType,
                    company: newExpCompany.trim(),
                    position: newExpPosition.trim(),
                    start_date: newExpStart.trim(),
                    end_date: newExpEnd.trim(),
                    current: newExpEnd.toLowerCase() === 'present',
                    location: newExpLocation.trim(),
                    description: newExpDesc.trim(),
                    sort_order: state.experience.length + 1,
                  };
                  await upsertExperience(ex);
                  setNewExpCompany('');
                  setNewExpPosition('');
                  setNewExpDesc('');
                  notify('CV chronology updated.');
                }}
              >
                <select
                  className="editorial-select"
                  value={newExpType}
                  onChange={(e) => setNewExpType(e.target.value as 'experience' | 'education')}
                >
                  <option value="experience">Work Experience</option>
                  <option value="education">Education</option>
                </select>
                <input
                  className="editorial-input"
                  placeholder="Role or Degree"
                  value={newExpPosition}
                  onChange={(e) => setNewExpPosition(e.target.value)}
                  required
                />
                <input
                  className="editorial-input"
                  placeholder="Studio, Company, or Institution"
                  value={newExpCompany}
                  onChange={(e) => setNewExpCompany(e.target.value)}
                  required
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                  <input
                    className="editorial-input"
                    placeholder="Start"
                    value={newExpStart}
                    onChange={(e) => setNewExpStart(e.target.value)}
                  />
                  <input
                    className="editorial-input"
                    placeholder="End"
                    value={newExpEnd}
                    onChange={(e) => setNewExpEnd(e.target.value)}
                  />
                  <input
                    className="editorial-input"
                    placeholder="Location"
                    value={newExpLocation}
                    onChange={(e) => setNewExpLocation(e.target.value)}
                  />
                </div>
                <textarea
                  className="editorial-textarea"
                  style={{ minHeight: '5rem' }}
                  placeholder="Summary of responsibilities or study"
                  value={newExpDesc}
                  onChange={(e) => setNewExpDesc(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
                  <Plus size={14} />
                  <span>Add CV Entry</span>
                </button>
              </form>

              <div>
                {state.experience.map((ex) => (
                  <div
                    key={ex.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBlock: '0.75rem',
                      borderBottom: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 500 }}>{ex.position}</div>
                      <div className="mono" style={{ color: 'var(--text-muted)' }}>
                        {ex.company} · {ex.start_date}–{ex.end_date}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={async () => {
                        await deleteExperience(ex.id);
                        notify('Entry deleted.');
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. MEDIA LIBRARY */}
        {tab === 'media' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="admin-card tool-grid-2">
              <div>
                <h2 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Upload Image File</h2>
                <p className="muted-copy" style={{ fontSize: '0.88rem', marginBottom: '1rem' }}>
                  {syncBackend === 'supabase'
                    ? 'Uploads directly to Supabase Storage bucket "portfolio-media".'
                    : 'Stores image cleanly in local preview library for immediate use in Projects.'}
                </p>
                <label className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
                  <Upload size={14} />
                  <span>Choose Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleFileUpload}
                  />
                </label>
              </div>

              <form
                style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!extMediaUrl.trim()) return;
                  await addExternalMedia(
                    extMediaUrl.trim(),
                    extMediaName.trim() || 'external-image',
                    extMediaAlt.trim()
                  );
                  setExtMediaUrl('');
                  setExtMediaName('');
                  setExtMediaAlt('');
                  notify('External media URL added.');
                }}
              >
                <h2 style={{ fontSize: '1.15rem' }}>Register External URL</h2>
                <input
                  className="editorial-input"
                  placeholder="https://..."
                  value={extMediaUrl}
                  onChange={(e) => setExtMediaUrl(e.target.value)}
                  required
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <input
                    className="editorial-input"
                    placeholder="Filename"
                    value={extMediaName}
                    onChange={(e) => setExtMediaName(e.target.value)}
                  />
                  <input
                    className="editorial-input"
                    placeholder="Alt text"
                    value={extMediaAlt}
                    onChange={(e) => setExtMediaAlt(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
                  Add URL Asset
                </button>
              </form>
            </div>

            <div className="media-grid">
              {state.media.map((m) => (
                <div
                  key={m.id}
                  style={{
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--surface-primary)',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div style={{ aspectRatio: '4 / 3', backgroundColor: 'var(--surface-secondary)', overflow: 'hidden' }}>
                    <img
                      src={m.url}
                      alt={m.alt_text || m.filename}
                      style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '0.5rem' }}
                    />
                  </div>
                  <div style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <div className="mono" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {m.filename}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => {
                          navigator.clipboard?.writeText(m.url);
                          setCopiedUrl(m.id);
                          window.setTimeout(() => setCopiedUrl(null), 1500);
                        }}
                      >
                        {copiedUrl === m.id ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copiedUrl === m.id ? 'Copied' : 'Copy URL'}</span>
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={async () => {
                          await deleteMedia(m.id);
                          notify('Asset deleted.');
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. INQUIRIES INBOX */}
        {tab === 'inbox' && (
          <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Client Inquiries ({state.messages.length})</h2>
              <div className="filter-tabs">
                {(['all', 'unread', 'read', 'replied', 'archived'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-tab${inboxFilter === st ? ' active' : ''}`}
                    onClick={() => setInboxFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {state.messages
              .filter((m) => inboxFilter === 'all' || m.status === inboxFilter)
              .map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    border: '1px solid var(--border-subtle)',
                    borderLeft:
                      msg.status === 'unread' ? '3px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div>
                      <strong>{msg.subject || 'Project Inquiry'}</strong>
                      <div className="mono" style={{ color: 'var(--text-muted)' }}>
                        {msg.name} ({msg.email}) {msg.company ? `· ${msg.company}` : ''} ·{' '}
                        {msg.project_type} {msg.budget_range ? `· ${msg.budget_range}` : ''}
                      </div>
                    </div>
                    <span className="mono" style={{ color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                      {msg.status}
                    </span>
                  </div>

                  <p className="muted-copy" style={{ fontSize: '0.94rem' }}>
                    {msg.message}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                    <a
                      href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}
                      className="btn btn-primary btn-sm"
                      onClick={() => updateMessageStatus(msg.id, 'replied')}
                    >
                      Reply via Email
                    </a>
                    {(['read', 'replied', 'archived'] as MessageStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={async () => {
                          await updateMessageStatus(msg.id, st);
                          notify(`Marked as ${st}`);
                        }}
                      >
                        Mark {st}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={async () => {
                        await deleteMessage(msg.id);
                        notify('Inquiry deleted.');
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* 7. PROFILE & SOCIALS */}
        {tab === 'profile' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <form
              className="admin-card form-grid"
              onSubmit={async (e) => {
                e.preventDefault();
                await updateProfile(profileDraft);
                notify('Profile updated in realtime.');
              }}
            >
              <div className="form-field">
                <label className="form-label">Full Name</label>
                <input
                  className="editorial-input"
                  value={profileDraft.name}
                  onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Profession Title</label>
                <input
                  className="editorial-input"
                  value={profileDraft.profession}
                  onChange={(e) => setProfileDraft({ ...profileDraft, profession: e.target.value })}
                />
              </div>
              <div className="form-field full">
                <label className="form-label">Hero Display Heading (H1)</label>
                <input
                  className="editorial-input"
                  value={profileDraft.hero_heading}
                  onChange={(e) => setProfileDraft({ ...profileDraft, hero_heading: e.target.value })}
                />
              </div>
              <div className="form-field full">
                <label className="form-label">Hero Description</label>
                <textarea
                  className="editorial-textarea"
                  value={profileDraft.hero_description}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, hero_description: e.target.value })
                  }
                />
              </div>
              <div className="form-field full">
                <label className="form-label">About Biography</label>
                <textarea
                  className="editorial-textarea"
                  value={profileDraft.long_bio}
                  onChange={(e) => setProfileDraft({ ...profileDraft, long_bio: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Location</label>
                <input
                  className="editorial-input"
                  value={profileDraft.location}
                  onChange={(e) => setProfileDraft({ ...profileDraft, location: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Availability Note</label>
                <input
                  className="editorial-input"
                  value={profileDraft.availability}
                  onChange={(e) => setProfileDraft({ ...profileDraft, availability: e.target.value })}
                />
              </div>
              <div className="form-field full">
                <button type="submit" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
                  <Save size={14} />
                  <span>Save Profile</span>
                </button>
              </div>
            </form>

            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2 style={{ fontSize: '1.2rem' }}>Verified Social Profiles</h2>
              {state.socialLinks.map((soc) => (
                <div
                  key={soc.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '140px 1fr auto',
                    gap: '0.75rem',
                    alignItems: 'center',
                  }}
                >
                  <strong className="mono-md">{soc.platform}</strong>
                  <input
                    className="editorial-input"
                    value={soc.url}
                    onChange={(e) => upsertSocialLink({ ...soc, url: e.target.value })}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => deleteSocialLink(soc.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}

              <form
                style={{ display: 'grid', gridTemplateColumns: '140px 1fr auto', gap: '0.75rem', marginTop: '0.75rem' }}
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newSocialPlatform.trim() || !newSocialUrl.trim()) return;
                  const item: SocialLink = {
                    id: '',
                    platform: newSocialPlatform.trim(),
                    handle: newSocialPlatform.trim(),
                    url: newSocialUrl.trim(),
                    sort_order: state.socialLinks.length + 1,
                    active: true,
                  };
                  await upsertSocialLink(item);
                  setNewSocialPlatform('');
                  setNewSocialUrl('');
                  notify('Social profile added.');
                }}
              >
                <input
                  className="editorial-input"
                  placeholder="Platform"
                  value={newSocialPlatform}
                  onChange={(e) => setNewSocialPlatform(e.target.value)}
                />
                <input
                  className="editorial-input"
                  placeholder="https://..."
                  value={newSocialUrl}
                  onChange={(e) => setNewSocialUrl(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  Add
                </button>
              </form>
            </div>
          </div>
        )}

        {/* 8. SITE SETTINGS */}
        {tab === 'settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <form
              className="admin-card form-grid"
              onSubmit={async (e) => {
                e.preventDefault();
                await updateSettings(settingsDraft);
                notify('Site settings saved.');
              }}
            >
              <div className="form-field full">
                <label className="form-label">Site Name</label>
                <input
                  className="editorial-input"
                  value={settingsDraft.site_name}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, site_name: e.target.value })}
                />
              </div>
              <div className="form-field full">
                <label className="form-label">Footer Colophon</label>
                <input
                  className="editorial-input"
                  value={settingsDraft.colophon}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, colophon: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Contact Email</label>
                <input
                  className="editorial-input"
                  value={settingsDraft.contact_email}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, contact_email: e.target.value })
                  }
                />
              </div>
              <div className="form-field">
                <label className="form-label">WhatsApp Target URL</label>
                <input
                  className="editorial-input"
                  value={settingsDraft.whatsapp_url}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, whatsapp_url: e.target.value })
                  }
                />
              </div>
              <div className="form-field full">
                <button type="submit" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
                  <Save size={14} />
                  <span>Save Settings</span>
                </button>
              </div>
            </form>

            {syncBackend === 'local' && (
              <div className="admin-card">
                <h2 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Local Preview Reset</h2>
                <p className="muted-copy" style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
                  Restore the default migrated baseline for Anil Shrestha in local storage.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    resetLocalDemoData();
                    notify('Local demo data restored.');
                  }}
                >
                  <RotateCcw size={14} />
                  <span>Reset Baseline Data</span>
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
