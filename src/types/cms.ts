export type ProjectAspectRatio = 'landscape' | 'portrait' | 'square' | 'wide';
export type ProjectObjectFit = 'cover' | 'contain' | 'original';

export interface Profile {
  id: string;
  name: string;
  profession: string;
  headline: string;
  short_bio: string;
  long_bio: string;
  studio_philosophy: string;
  location: string;
  email: string;
  availability: string;
  profile_image_url: string;
  hero_heading: string;
  hero_description: string;
  primary_cta_label: string;
  primary_cta_url: string;
  secondary_cta_label: string;
  secondary_cta_url: string;
  resume_url: string;
  updated_at: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  subcategory: string;
  tags: string[];
  description: string;
  short_description: string;
  full_description: string;
  year: string;
  client: string;
  role: string;
  services: string[];
  deliverables: string[];
  tools: string[];
  challenge: string;
  approach: string;
  solution: string;
  process_notes: string;
  cover_image_url: string;
  gallery_urls: string[];
  aspect_ratio: ProjectAspectRatio;
  object_fit: ProjectObjectFit;
  project_url: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
  seo_title: string;
  seo_description: string;
  created_at: string;
  updated_at: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  timeline_note: string;
  featured: boolean;
  sort_order: number;
  active: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  proficiency_note: string;
  sort_order: number;
}

export interface ExperienceItem {
  id: string;
  entry_type: 'experience' | 'education';
  company: string;
  position: string;
  description: string;
  start_date: string;
  end_date: string;
  current: boolean;
  location: string;
  sort_order: number;
}

export interface SocialLink {
  id: string;
  platform: string;
  handle: string;
  url: string;
  sort_order: number;
  active: boolean;
}

export interface MediaAsset {
  id: string;
  filename: string;
  original_name: string;
  url: string;
  file_size: number;
  mime_type: string;
  dimensions: string;
  alt_text: string;
  created_at: string;
}

export type MessageStatus = 'unread' | 'read' | 'replied' | 'archived';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  company: string;
  project_type: string;
  budget_range: string;
  subject: string;
  message: string;
  status: MessageStatus;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  site_name: string;
  colophon: string;
  contact_email: string;
  whatsapp_url: string;
  enable_whatsapp: boolean;
  allow_indexing: boolean;
  maintenance_mode: boolean;
  updated_at: string;
}

export interface PortfolioState {
  profile: Profile;
  projects: Project[];
  services: ServiceItem[];
  skills: SkillItem[];
  experience: ExperienceItem[];
  socialLinks: SocialLink[];
  media: MediaAsset[];
  messages: ContactMessage[];
  settings: SiteSettings;
}

export type SyncBackend = 'supabase' | 'local';
