import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { SEED_PORTFOLIO_STATE } from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  ContactMessage,
  ExperienceItem,
  MediaAsset,
  MessageStatus,
  PortfolioState,
  Profile,
  Project,
  ServiceItem,
  SiteSettings,
  SkillItem,
  SocialLink,
  SyncBackend,
} from '../types/cms';

const STORAGE_KEY = 'anil_shrestha_editorial_cms_v1';
const LOCAL_AUTH_KEY = 'anil_shrestha_local_admin_auth_v1';
const CHANNEL_NAME = 'anil_shrestha_cms_realtime_channel';

export const LOCAL_DEMO_CREDENTIALS = {
  email: 'admin@anilshrestha11.com.np',
  password: 'editorial2026',
};

interface PortfolioContextValue {
  state: PortfolioState;
  loading: boolean;
  syncBackend: SyncBackend;
  realtimeConnected: boolean;
  lastSyncedAt: string | null;
  isAuthenticated: boolean;
  userEmail: string | null;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshAll: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  upsertProject: (project: Project) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  upsertService: (service: ServiceItem) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  upsertSkill: (skill: SkillItem) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  upsertExperience: (item: ExperienceItem) => Promise<void>;
  deleteExperience: (id: string) => Promise<void>;
  upsertSocialLink: (link: SocialLink) => Promise<void>;
  deleteSocialLink: (id: string) => Promise<void>;
  uploadMediaFile: (file: File, altText?: string) => Promise<MediaAsset>;
  addExternalMedia: (url: string, filename: string, altText: string) => Promise<MediaAsset>;
  deleteMedia: (id: string) => Promise<void>;
  submitContactMessage: (
    payload: Omit<ContactMessage, 'id' | 'status' | 'created_at'>
  ) => Promise<{ ok: boolean; error?: string }>;
  updateMessageStatus: (id: string, status: MessageStatus) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  updateSettings: (patch: Partial<SiteSettings>) => Promise<void>;
  resetLocalDemoData: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | undefined>(undefined);

function loadLocalState(): PortfolioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_PORTFOLIO_STATE;
    const parsed = JSON.parse(raw) as Partial<PortfolioState>;
    return {
      profile: { ...SEED_PORTFOLIO_STATE.profile, ...(parsed.profile ?? {}) },
      projects: Array.isArray(parsed.projects) ? parsed.projects : SEED_PORTFOLIO_STATE.projects,
      services: Array.isArray(parsed.services) ? parsed.services : SEED_PORTFOLIO_STATE.services,
      skills: Array.isArray(parsed.skills) ? parsed.skills : SEED_PORTFOLIO_STATE.skills,
      experience: Array.isArray(parsed.experience)
        ? parsed.experience
        : SEED_PORTFOLIO_STATE.experience,
      socialLinks: Array.isArray(parsed.socialLinks)
        ? parsed.socialLinks
        : SEED_PORTFOLIO_STATE.socialLinks,
      media: Array.isArray(parsed.media) ? parsed.media : SEED_PORTFOLIO_STATE.media,
      messages: Array.isArray(parsed.messages) ? parsed.messages : SEED_PORTFOLIO_STATE.messages,
      settings: { ...SEED_PORTFOLIO_STATE.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return SEED_PORTFOLIO_STATE;
  }
}

function saveLocalState(next: PortfolioState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
}

function uid(prefix: string) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PortfolioState>(() =>
    isSupabaseConfigured ? SEED_PORTFOLIO_STATE : loadLocalState()
  );
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [realtimeConnected, setRealtimeConnected] = useState<boolean>(!isSupabaseConfigured);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => new Date().toISOString());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (isSupabaseConfigured) return false;
    try {
      return Boolean(localStorage.getItem(LOCAL_AUTH_KEY));
    } catch {
      return false;
    }
  });
  const [userEmail, setUserEmail] = useState<string | null>(() => {
    if (isSupabaseConfigured) return null;
    try {
      return localStorage.getItem(LOCAL_AUTH_KEY);
    } catch {
      return null;
    }
  });

  const broadcastRef = useRef<BroadcastChannel | null>(null);
  const syncBackend: SyncBackend = isSupabaseConfigured ? 'supabase' : 'local';

  const commitLocal = useCallback((updater: (prev: PortfolioState) => PortfolioState) => {
    setState((prev) => {
      const next = updater(prev);
      saveLocalState(next);
      setLastSyncedAt(new Date().toISOString());
      broadcastRef.current?.postMessage({ type: 'SYNC_STATE', payload: next });
      return next;
    });
  }, []);

  const refreshAll = useCallback(async () => {
    if (!supabase) {
      setState(loadLocalState());
      setLastSyncedAt(new Date().toISOString());
      return;
    }
    setLoading(true);
    try {
      const [
        profileRes,
        projectsRes,
        servicesRes,
        skillsRes,
        expRes,
        socialRes,
        mediaRes,
        settingsRes,
      ] = await Promise.all([
        supabase.from('profiles').select('*').limit(1).maybeSingle(),
        supabase.from('projects').select('*').order('sort_order', { ascending: true }),
        supabase.from('services').select('*').order('sort_order', { ascending: true }),
        supabase.from('skills').select('*').order('sort_order', { ascending: true }),
        supabase.from('experience').select('*').order('sort_order', { ascending: true }),
        supabase.from('social_links').select('*').order('sort_order', { ascending: true }),
        supabase.from('media').select('*').order('created_at', { ascending: false }),
        supabase.from('site_settings').select('*').limit(1).maybeSingle(),
      ]);

      let fetchedMessages: ContactMessage[] = [];
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session) {
        const msgRes = await supabase
          .from('contact_messages')
          .select('*')
          .order('created_at', { ascending: false });
        if (msgRes.data) fetchedMessages = msgRes.data as ContactMessage[];
      }

      setState((prev) => ({
        profile: (profileRes.data as Profile | null) ?? prev.profile,
        projects:
          projectsRes.data && projectsRes.data.length > 0
            ? (projectsRes.data as Project[])
            : prev.projects,
        services:
          servicesRes.data && servicesRes.data.length > 0
            ? (servicesRes.data as ServiceItem[])
            : prev.services,
        skills:
          skillsRes.data && skillsRes.data.length > 0
            ? (skillsRes.data as SkillItem[])
            : prev.skills,
        experience:
          expRes.data && expRes.data.length > 0
            ? (expRes.data as ExperienceItem[])
            : prev.experience,
        socialLinks:
          socialRes.data && socialRes.data.length > 0
            ? (socialRes.data as SocialLink[])
            : prev.socialLinks,
        media:
          mediaRes.data && mediaRes.data.length > 0 ? (mediaRes.data as MediaAsset[]) : prev.media,
        messages: fetchedMessages.length > 0 ? fetchedMessages : prev.messages,
        settings: (settingsRes.data as SiteSettings | null) ?? prev.settings,
      }));
      setLastSyncedAt(new Date().toISOString());
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize Supabase Auth + Realtime OR local BroadcastChannel sync
  useEffect(() => {
    const client = supabase;
    if (client) {
      client.auth.getSession().then(({ data }) => {
        setIsAuthenticated(Boolean(data.session));
        setUserEmail(data.session?.user?.email ?? null);
      });

      const {
        data: { subscription: authSub },
      } = client.auth.onAuthStateChange((_event, session) => {
        setIsAuthenticated(Boolean(session));
        setUserEmail(session?.user?.email ?? null);
        refreshAll();
      });

      refreshAll();

      const channel = client
        .channel('portfolio-cms-realtime')
        .on('postgres_changes', { event: '*', schema: 'public' }, () => {
          refreshAll();
        })
        .subscribe((status) => {
          setRealtimeConnected(status === 'SUBSCRIBED');
        });

      return () => {
        authSub.unsubscribe();
        client.removeChannel(channel);
      };
    }

    // Local BroadcastChannel + storage listener for instant cross-tab realtime preview
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel(CHANNEL_NAME);
      broadcastRef.current = bc;
      bc.onmessage = (ev: MessageEvent) => {
        if (ev.data?.type === 'SYNC_STATE' && ev.data.payload) {
          setState(ev.data.payload as PortfolioState);
          setLastSyncedAt(new Date().toISOString());
        }
      };
      setRealtimeConnected(true);
      return () => {
        bc.close();
        broadcastRef.current = null;
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setState(loadLocalState());
        setLastSyncedAt(new Date().toISOString());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refreshAll]);

  const signIn = async (email: string, password: string) => {
    if (supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }
    if (
      email.trim().toLowerCase() === LOCAL_DEMO_CREDENTIALS.email &&
      password === LOCAL_DEMO_CREDENTIALS.password
    ) {
      setIsAuthenticated(true);
      setUserEmail(email.trim().toLowerCase());
      try {
        localStorage.setItem(LOCAL_AUTH_KEY, email.trim().toLowerCase());
      } catch {
        // ignore
      }
      return { ok: true };
    }
    return {
      ok: false,
      error: `Invalid preview credentials. Use ${LOCAL_DEMO_CREDENTIALS.email} / ${LOCAL_DEMO_CREDENTIALS.password}`,
    };
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
      return;
    }
    setIsAuthenticated(false);
    setUserEmail(null);
    try {
      localStorage.removeItem(LOCAL_AUTH_KEY);
    } catch {
      // ignore
    }
  };

  const updateProfile = async (patch: Partial<Profile>) => {
    const updated: Profile = {
      ...state.profile,
      ...patch,
      updated_at: new Date().toISOString(),
    };
    if (supabase) {
      const { error } = await supabase.from('profiles').upsert(updated);
      if (error) throw error;
      setState((prev) => ({ ...prev, profile: updated }));
      setLastSyncedAt(new Date().toISOString());
      return;
    }
    commitLocal((prev) => ({ ...prev, profile: updated }));
  };

  const upsertProject = async (project: Project) => {
    const now = new Date().toISOString();
    const record: Project = {
      ...project,
      id: project.id || uid('proj'),
      created_at: project.created_at || now,
      updated_at: now,
    };
    if (supabase) {
      const { error } = await supabase.from('projects').upsert(record);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => {
      const exists = prev.projects.some((p) => p.id === record.id);
      const projects = exists
        ? prev.projects.map((p) => (p.id === record.id ? record : p))
        : [...prev.projects, record];
      projects.sort((a, b) => a.sort_order - b.sort_order);
      return { ...prev, projects };
    });
  };

  const deleteProject = async (id: string) => {
    if (supabase) {
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const upsertService = async (service: ServiceItem) => {
    const record: ServiceItem = { ...service, id: service.id || uid('srv') };
    if (supabase) {
      const { error } = await supabase.from('services').upsert(record);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => {
      const exists = prev.services.some((s) => s.id === record.id);
      const services = exists
        ? prev.services.map((s) => (s.id === record.id ? record : s))
        : [...prev.services, record];
      services.sort((a, b) => a.sort_order - b.sort_order);
      return { ...prev, services };
    });
  };

  const deleteService = async (id: string) => {
    if (supabase) {
      const { error } = await supabase.from('services').delete().eq('id', id);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }));
  };

  const upsertSkill = async (skill: SkillItem) => {
    const record: SkillItem = { ...skill, id: skill.id || uid('sk') };
    if (supabase) {
      const { error } = await supabase.from('skills').upsert(record);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => {
      const exists = prev.skills.some((s) => s.id === record.id);
      const skills = exists
        ? prev.skills.map((s) => (s.id === record.id ? record : s))
        : [...prev.skills, record];
      skills.sort((a, b) => a.sort_order - b.sort_order);
      return { ...prev, skills };
    });
  };

  const deleteSkill = async (id: string) => {
    if (supabase) {
      const { error } = await supabase.from('skills').delete().eq('id', id);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id),
    }));
  };

  const upsertExperience = async (item: ExperienceItem) => {
    const record: ExperienceItem = { ...item, id: item.id || uid('exp') };
    if (supabase) {
      const { error } = await supabase.from('experience').upsert(record);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => {
      const exists = prev.experience.some((e) => e.id === record.id);
      const experience = exists
        ? prev.experience.map((e) => (e.id === record.id ? record : e))
        : [...prev.experience, record];
      experience.sort((a, b) => a.sort_order - b.sort_order);
      return { ...prev, experience };
    });
  };

  const deleteExperience = async (id: string) => {
    if (supabase) {
      const { error } = await supabase.from('experience').delete().eq('id', id);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      experience: prev.experience.filter((e) => e.id !== id),
    }));
  };

  const upsertSocialLink = async (link: SocialLink) => {
    const record: SocialLink = { ...link, id: link.id || uid('soc') };
    if (supabase) {
      const { error } = await supabase.from('social_links').upsert(record);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => {
      const exists = prev.socialLinks.some((s) => s.id === record.id);
      const socialLinks = exists
        ? prev.socialLinks.map((s) => (s.id === record.id ? record : s))
        : [...prev.socialLinks, record];
      socialLinks.sort((a, b) => a.sort_order - b.sort_order);
      return { ...prev, socialLinks };
    });
  };

  const deleteSocialLink = async (id: string) => {
    if (supabase) {
      const { error } = await supabase.from('social_links').delete().eq('id', id);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((s) => s.id !== id),
    }));
  };

  const uploadMediaFile = async (file: File, altText = ''): Promise<MediaAsset> => {
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    let url = '';

    if (supabase) {
      const { error: uploadError } = await supabase.storage
        .from('portfolio-media')
        .upload(safeName, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: pub } = supabase.storage.from('portfolio-media').getPublicUrl(safeName);
      url = pub.publicUrl;
    } else {
      url = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });
    }

    const asset: MediaAsset = {
      id: uid('med'),
      filename: safeName,
      original_name: file.name,
      url,
      file_size: file.size,
      mime_type: file.type || 'image/jpeg',
      dimensions: 'Uploaded',
      alt_text: altText || file.name,
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase.from('media').insert(asset);
      if (error) throw error;
      await refreshAll();
    } else {
      commitLocal((prev) => ({ ...prev, media: [asset, ...prev.media] }));
    }
    return asset;
  };

  const addExternalMedia = async (
    url: string,
    filename: string,
    altText: string
  ): Promise<MediaAsset> => {
    const asset: MediaAsset = {
      id: uid('med'),
      filename: filename || 'external-asset',
      original_name: filename || 'external-asset',
      url,
      file_size: 0,
      mime_type: 'image/external',
      dimensions: 'External URL',
      alt_text: altText || filename,
      created_at: new Date().toISOString(),
    };
    if (supabase) {
      const { error } = await supabase.from('media').insert(asset);
      if (error) throw error;
      await refreshAll();
    } else {
      commitLocal((prev) => ({ ...prev, media: [asset, ...prev.media] }));
    }
    return asset;
  };

  const deleteMedia = async (id: string) => {
    if (supabase) {
      const { error } = await supabase.from('media').delete().eq('id', id);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      media: prev.media.filter((m) => m.id !== id),
    }));
  };

  const submitContactMessage = async (
    payload: Omit<ContactMessage, 'id' | 'status' | 'created_at'>
  ) => {
    const record: ContactMessage = {
      ...payload,
      id: uid('msg'),
      status: 'unread',
      created_at: new Date().toISOString(),
    };
    if (supabase) {
      const { error } = await supabase.from('contact_messages').insert(record);
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }
    commitLocal((prev) => ({ ...prev, messages: [record, ...prev.messages] }));
    return { ok: true };
  };

  const updateMessageStatus = async (id: string, status: MessageStatus) => {
    if (supabase) {
      const { error } = await supabase.from('contact_messages').update({ status }).eq('id', id);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
  };

  const deleteMessage = async (id: string) => {
    if (supabase) {
      const { error } = await supabase.from('contact_messages').delete().eq('id', id);
      if (error) throw error;
      await refreshAll();
      return;
    }
    commitLocal((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== id),
    }));
  };

  const updateSettings = async (patch: Partial<SiteSettings>) => {
    const updated: SiteSettings = {
      ...state.settings,
      ...patch,
      updated_at: new Date().toISOString(),
    };
    if (supabase) {
      const { error } = await supabase.from('site_settings').upsert(updated);
      if (error) throw error;
      setState((prev) => ({ ...prev, settings: updated }));
      setLastSyncedAt(new Date().toISOString());
      return;
    }
    commitLocal((prev) => ({ ...prev, settings: updated }));
  };

  const resetLocalDemoData = () => {
    if (supabase) return;
    localStorage.removeItem(STORAGE_KEY);
    setState(SEED_PORTFOLIO_STATE);
    setLastSyncedAt(new Date().toISOString());
    broadcastRef.current?.postMessage({ type: 'SYNC_STATE', payload: SEED_PORTFOLIO_STATE });
  };

  return (
    <PortfolioContext.Provider
      value={{
        state,
        loading,
        syncBackend,
        realtimeConnected,
        lastSyncedAt,
        isAuthenticated,
        userEmail,
        signIn,
        signOut,
        refreshAll,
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
        submitContactMessage,
        updateMessageStatus,
        deleteMessage,
        updateSettings,
        resetLocalDemoData,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
