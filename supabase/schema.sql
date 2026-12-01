-- ============================================================================
-- ANIL SHRESTHA — EDITORIAL PORTFOLIO & REALTIME CMS
-- Supabase PostgreSQL Schema, RLS Policies, Storage Bucket & Realtime Setup
-- Zero-Cost Stack (Supabase Free Tier)
-- Idempotent migration: safe to run on existing anilshrestha11.com.np database
-- ============================================================================

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY DEFAULT 'profile-anil-shrestha',
  name TEXT NOT NULL DEFAULT 'Anil Shrestha',
  profession TEXT NOT NULL DEFAULT 'Multidisciplinary Designer',
  headline TEXT NOT NULL DEFAULT 'Multidisciplinary design rooted in typographic order and craft.',
  short_bio TEXT NOT NULL DEFAULT '',
  long_bio TEXT NOT NULL DEFAULT '',
  studio_philosophy TEXT DEFAULT '',
  location TEXT NOT NULL DEFAULT 'Pokhara, Nepal',
  email TEXT NOT NULL DEFAULT 'inquiry@anilshrestha11.com.np',
  availability TEXT NOT NULL DEFAULT 'Available for selected commissions',
  profile_image_url TEXT DEFAULT '/images/anil-portrait.jpg',
  hero_heading TEXT NOT NULL DEFAULT 'Brand systems, print monographs, and digital interfaces built with quiet precision.',
  hero_description TEXT NOT NULL DEFAULT '',
  primary_cta_label TEXT NOT NULL DEFAULT 'Selected Work',
  primary_cta_url TEXT NOT NULL DEFAULT '/work',
  secondary_cta_label TEXT NOT NULL DEFAULT 'Studio Services',
  secondary_cta_url TEXT NOT NULL DEFAULT '/services',
  resume_url TEXT NOT NULL DEFAULT '/resume',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS studio_philosophy TEXT DEFAULT '';

-- 2. PROJECTS TABLE (with aspect_ratio & object_fit presentation controls)
CREATE TABLE IF NOT EXISTS public.projects (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL DEFAULT 'Branding',
  subcategory TEXT DEFAULT '',
  tags TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL DEFAULT '',
  short_description TEXT DEFAULT '',
  full_description TEXT DEFAULT '',
  year TEXT NOT NULL DEFAULT '2025',
  client TEXT DEFAULT '',
  role TEXT DEFAULT '',
  services TEXT[] NOT NULL DEFAULT '{}',
  deliverables TEXT[] NOT NULL DEFAULT '{}',
  tools TEXT[] NOT NULL DEFAULT '{}',
  challenge TEXT DEFAULT '',
  approach TEXT DEFAULT '',
  solution TEXT DEFAULT '',
  process_notes TEXT DEFAULT '',
  cover_image_url TEXT NOT NULL DEFAULT '',
  gallery_urls TEXT[] NOT NULL DEFAULT '{}',
  aspect_ratio TEXT NOT NULL DEFAULT 'landscape'
    CHECK (aspect_ratio IN ('landscape', 'portrait', 'square', 'wide')),
  object_fit TEXT NOT NULL DEFAULT 'cover'
    CHECK (object_fit IN ('cover', 'contain', 'original')),
  project_url TEXT DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  seo_title TEXT DEFAULT '',
  seo_description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS short_description TEXT DEFAULT '';
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS full_description TEXT DEFAULT '';
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS deliverables TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS process_notes TEXT DEFAULT '';
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS aspect_ratio TEXT NOT NULL DEFAULT 'landscape';
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS object_fit TEXT NOT NULL DEFAULT 'cover';

-- 3. SERVICES TABLE
CREATE TABLE IF NOT EXISTS public.services (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  deliverables TEXT[] NOT NULL DEFAULT '{}',
  timeline_note TEXT DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.services ADD COLUMN IF NOT EXISTS timeline_note TEXT DEFAULT '';

-- 4. SKILLS TABLE
CREATE TABLE IF NOT EXISTS public.skills (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Graphic Design',
  proficiency_note TEXT DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS proficiency_note TEXT DEFAULT '';

-- 5. EXPERIENCE & EDUCATION TABLE
CREATE TABLE IF NOT EXISTS public.experience (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  entry_type TEXT NOT NULL DEFAULT 'experience' CHECK (entry_type IN ('experience', 'education')),
  company TEXT NOT NULL,
  position TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL DEFAULT '',
  end_date TEXT NOT NULL DEFAULT 'Present',
  current BOOLEAN NOT NULL DEFAULT false,
  location TEXT NOT NULL DEFAULT 'Pokhara, Nepal',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.experience ADD COLUMN IF NOT EXISTS entry_type TEXT NOT NULL DEFAULT 'experience';

-- 6. SOCIAL LINKS TABLE
CREATE TABLE IF NOT EXISTS public.social_links (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  platform TEXT NOT NULL,
  handle TEXT DEFAULT '',
  url TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.social_links ADD COLUMN IF NOT EXISTS handle TEXT DEFAULT '';

-- 7. MEDIA LIBRARY TABLE
CREATE TABLE IF NOT EXISTS public.media (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  url TEXT NOT NULL,
  file_size BIGINT DEFAULT 0,
  mime_type TEXT DEFAULT 'image/jpeg',
  dimensions TEXT DEFAULT '',
  alt_text TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. CONTACT MESSAGES TABLE
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT DEFAULT '',
  project_type TEXT DEFAULT 'General Inquiry',
  budget_range TEXT DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contact_messages ADD COLUMN IF NOT EXISTS company TEXT DEFAULT '';
ALTER TABLE public.contact_messages ADD COLUMN IF NOT EXISTS project_type TEXT DEFAULT 'General Inquiry';
ALTER TABLE public.contact_messages ADD COLUMN IF NOT EXISTS budget_range TEXT DEFAULT '';

-- 9. SITE SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'settings-1',
  site_name TEXT NOT NULL DEFAULT 'Anil Shrestha — Multidisciplinary Designer',
  colophon TEXT NOT NULL DEFAULT 'Designed with intention in Nepal.',
  contact_email TEXT NOT NULL DEFAULT 'inquiry@anilshrestha11.com.np',
  whatsapp_url TEXT DEFAULT 'https://wa.me/anilstha.pkr',
  enable_whatsapp BOOLEAN NOT NULL DEFAULT true,
  allow_indexing BOOLEAN NOT NULL DEFAULT true,
  maintenance_mode BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS colophon TEXT NOT NULL DEFAULT 'Designed with intention in Nepal.';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS whatsapp_url TEXT DEFAULT 'https://wa.me/anilstha.pkr';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS enable_whatsapp BOOLEAN NOT NULL DEFAULT true;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
DROP POLICY IF EXISTS "Public read profiles" ON public.profiles;
CREATE POLICY "Public read profiles" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read published projects" ON public.projects;
CREATE POLICY "Public read published projects" ON public.projects FOR SELECT USING (published = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public read active services" ON public.services;
CREATE POLICY "Public read active services" ON public.services FOR SELECT USING (active = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public read skills" ON public.skills;
CREATE POLICY "Public read skills" ON public.skills FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read experience" ON public.experience;
CREATE POLICY "Public read experience" ON public.experience FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read active social_links" ON public.social_links;
CREATE POLICY "Public read active social_links" ON public.social_links FOR SELECT USING (active = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public read media" ON public.media;
CREATE POLICY "Public read media" ON public.media FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (true);

-- Public Contact Submission (Insert Only)
DROP POLICY IF EXISTS "Public insert contact_messages" ON public.contact_messages;
CREATE POLICY "Public insert contact_messages" ON public.contact_messages FOR INSERT WITH CHECK (true);

-- Authenticated Admin Full Access
DROP POLICY IF EXISTS "Admin all profiles" ON public.profiles;
CREATE POLICY "Admin all profiles" ON public.profiles FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all projects" ON public.projects;
CREATE POLICY "Admin all projects" ON public.projects FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all services" ON public.services;
CREATE POLICY "Admin all services" ON public.services FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all skills" ON public.skills;
CREATE POLICY "Admin all skills" ON public.skills FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all experience" ON public.experience;
CREATE POLICY "Admin all experience" ON public.experience FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all social_links" ON public.social_links;
CREATE POLICY "Admin all social_links" ON public.social_links FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all media" ON public.media;
CREATE POLICY "Admin all media" ON public.media FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all contact_messages" ON public.contact_messages;
CREATE POLICY "Admin all contact_messages" ON public.contact_messages FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin all site_settings" ON public.site_settings;
CREATE POLICY "Admin all site_settings" ON public.site_settings FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- ============================================================================
-- STORAGE BUCKET (portfolio-media)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-media', 'portfolio-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public view portfolio-media" ON storage.objects;
CREATE POLICY "Public view portfolio-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'portfolio-media');

DROP POLICY IF EXISTS "Admin upload portfolio-media" ON storage.objects;
CREATE POLICY "Admin upload portfolio-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'portfolio-media' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin update portfolio-media" ON storage.objects;
CREATE POLICY "Admin update portfolio-media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'portfolio-media' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin delete portfolio-media" ON storage.objects;
CREATE POLICY "Admin delete portfolio-media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'portfolio-media' AND auth.role() = 'authenticated');

-- ============================================================================
-- SUPABASE REALTIME PUBLICATION
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles', 'projects', 'services', 'skills',
    'experience', 'social_links', 'media',
    'contact_messages', 'site_settings'
  ]
  LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    EXCEPTION
      WHEN duplicate_object THEN NULL;
      WHEN undefined_object THEN NULL;
    END;
  END LOOP;
END $$;
