-- =====================================================================
-- 001_initial_schema.sql
-- Normalized PostgreSQL Schema for Mohit Kumar Personal Portfolio & CMS
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(64) PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1. Admin Account (Single ADMIN Role Only)
CREATE TABLE IF NOT EXISTS admin_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  username VARCHAR(100) NOT NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'ADMIN' CHECK (role = 'ADMIN'),
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES admin_accounts(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_admin_id ON refresh_tokens(admin_id);

-- 2. Personal Profile, Interests, About, Education, Social Links, Resumes
CREATE TABLE IF NOT EXISTS personal_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(150) NOT NULL,
  professional_title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255),
  short_intro TEXT NOT NULL,
  summary TEXT NOT NULL,
  profile_image_url TEXT,
  email VARCHAR(255),
  phone VARCHAR(60),
  location VARCHAR(150),
  availability_status VARCHAR(120) DEFAULT 'Open to Opportunities',
  availability_badge BOOLEAN NOT NULL DEFAULT TRUE,
  years_experience_label VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS professional_interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label VARCHAR(120) NOT NULL,
  description TEXT,
  icon_name VARCHAR(80) DEFAULT 'Cpu',
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS about_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  headline VARCHAR(255) NOT NULL,
  journey TEXT,
  background TEXT,
  areas_of_expertise TEXT,
  engineering_interests TEXT,
  development_philosophy TEXT,
  career_goals TEXT,
  show_verified_stats BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution VARCHAR(255) NOT NULL,
  degree VARCHAR(200) NOT NULL,
  field_of_study VARCHAR(200),
  start_date DATE,
  end_date DATE,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  grade_or_gpa VARCHAR(80),
  location VARCHAR(150),
  description TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform VARCHAR(80) NOT NULL,
  label VARCHAR(120) NOT NULL,
  url TEXT NOT NULL,
  icon_name VARCHAR(80) DEFAULT 'Link',
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(180) NOT NULL,
  version VARCHAR(50) NOT NULL DEFAULT '1.0',
  file_url TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_size_bytes BIGINT DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  download_count INT NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Skills, Experiences, Certifications, Achievements
CREATE TABLE IF NOT EXISTS skill_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL UNIQUE,
  slug VARCHAR(160) NOT NULL UNIQUE,
  description TEXT,
  icon_name VARCHAR(80) DEFAULT 'Layers',
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES skill_categories(id) ON DELETE SET NULL,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(140) NOT NULL UNIQUE,
  icon_name VARCHAR(80) DEFAULT 'Code2',
  icon_url TEXT,
  proficiency_level INT CHECK (proficiency_level IS NULL OR (proficiency_level BETWEEN 1 AND 100)),
  experience_years NUMERIC(4,1),
  status VARCHAR(30) NOT NULL DEFAULT 'proficient' CHECK (status IN ('core', 'proficient', 'learning', 'exploring')),
  description TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skills_category ON skills(category_id);

CREATE TABLE IF NOT EXISTS experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name VARCHAR(200) NOT NULL,
  job_title VARCHAR(200) NOT NULL,
  employment_type VARCHAR(80) DEFAULT 'Full-time',
  location VARCHAR(150),
  start_date DATE NOT NULL,
  end_date DATE,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT,
  responsibilities TEXT[] NOT NULL DEFAULT '{}',
  technologies TEXT[] NOT NULL DEFAULT '{}',
  achievements TEXT[] NOT NULL DEFAULT '{}',
  company_url TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  issuing_organization VARCHAR(200) NOT NULL,
  issue_date DATE,
  expiry_date DATE,
  credential_id VARCHAR(150),
  credential_url TEXT,
  certificate_image_url TEXT,
  description TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  issuer_or_context VARCHAR(200),
  achieved_date DATE,
  description TEXT,
  reference_url TEXT,
  badge_image_url TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Projects, Categories, Technologies, Media, Links, Case Studies, Architecture Diagrams
CREATE TABLE IF NOT EXISTS project_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL UNIQUE,
  slug VARCHAR(160) NOT NULL UNIQUE,
  description TEXT,
  color_accent VARCHAR(40) DEFAULT '#3b82f6',
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES project_categories(id) ON DELETE SET NULL,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  tagline VARCHAR(255) NOT NULL,
  short_description TEXT NOT NULL,
  detailed_description TEXT,
  logo_url TEXT,
  thumbnail_url TEXT,
  start_date DATE,
  completion_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'in_progress', 'planned', 'archived', 'prototype')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  view_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category_id);
CREATE INDEX IF NOT EXISTS idx_projects_published_featured ON projects(is_published, is_featured, display_order);

CREATE TABLE IF NOT EXISTS project_technologies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  layer VARCHAR(30) NOT NULL CHECK (layer IN ('frontend', 'backend', 'database', 'architecture', 'tools', 'hosting')),
  icon_name VARCHAR(80),
  display_order INT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_project_tech_project ON project_technologies(project_id);

CREATE TABLE IF NOT EXISTS project_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  media_url TEXT NOT NULL,
  title VARCHAR(200),
  alt_text VARCHAR(255),
  caption TEXT,
  media_type VARCHAR(30) NOT NULL DEFAULT 'screenshot' CHECK (media_type IN ('screenshot', 'diagram', 'video', 'other')),
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_media_project ON project_media(project_id);

CREATE TABLE IF NOT EXISTS project_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  label VARCHAR(120) NOT NULL,
  link_type VARCHAR(40) NOT NULL CHECK (link_type IN ('live', 'github_frontend', 'github_backend', 'github_fullstack', 'documentation', 'demo', 'other')),
  url TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_project_links_project ON project_links(project_id);

CREATE TABLE IF NOT EXISTS project_case_studies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
  overview TEXT,
  objectives TEXT,
  my_role VARCHAR(200),
  my_contribution TEXT,
  responsibilities TEXT[] NOT NULL DEFAULT '{}',
  features_implemented TEXT[] NOT NULL DEFAULT '{}',
  technical_challenges TEXT[] NOT NULL DEFAULT '{}',
  solutions_implemented TEXT[] NOT NULL DEFAULT '{}',
  key_learnings TEXT[] NOT NULL DEFAULT '{}',
  architecture_overview TEXT,
  database_overview TEXT,
  api_microservices_info TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS architecture_diagrams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  diagram_type VARCHAR(40) NOT NULL DEFAULT 'system' CHECK (diagram_type IN ('system', 'database_er', 'microservices', 'data_flow')),
  description TEXT,
  nodes_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  edges_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  mermaid_definition TEXT,
  image_url TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_arch_diagrams_project ON architecture_diagrams(project_id);

-- 5. Media Library
CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  url TEXT NOT NULL,
  public_id VARCHAR(255),
  storage_provider VARCHAR(30) NOT NULL DEFAULT 'local' CHECK (storage_provider IN ('local', 'cloudinary')),
  mime_type VARCHAR(120) NOT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0,
  category VARCHAR(50) NOT NULL DEFAULT 'other' CHECK (category IN ('profile', 'project_logo', 'project_thumbnail', 'screenshot', 'certificate', 'resume', 'diagram', 'other')),
  alt_text VARCHAR(255),
  description TEXT,
  width INT,
  height INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_category ON media_assets(category);

-- 6. Contact Inquiries
CREATE TABLE IF NOT EXISTS contact_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'archived')),
  admin_notes TEXT,
  ip_address VARCHAR(80),
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON contact_inquiries(status, created_at DESC);

-- 7. Currently Working On, Learning Journey, Development Timeline, Activity Logs
CREATE TABLE IF NOT EXISTS current_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_name VARCHAR(200) NOT NULL,
  activity_title VARCHAR(255) NOT NULL,
  description TEXT,
  features_being_implemented TEXT[] NOT NULL DEFAULT '{}',
  technologies TEXT[] NOT NULL DEFAULT '{}',
  current_challenges TEXT[] NOT NULL DEFAULT '{}',
  progress_percentage INT NOT NULL DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
  progress_status VARCHAR(80) NOT NULL DEFAULT 'In Progress',
  latest_update_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learning_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_name VARCHAR(200) NOT NULL,
  description TEXT,
  learning_status VARCHAR(30) NOT NULL DEFAULT 'exploring' CHECK (learning_status IN ('exploring', 'in_progress', 'practicing', 'completed')),
  progress_percentage INT NOT NULL DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
  start_date DATE,
  completion_date DATE,
  related_resources JSONB NOT NULL DEFAULT '[]'::jsonb,
  icon_name VARCHAR(80) DEFAULT 'BookOpen',
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS development_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(220) NOT NULL,
  milestone_type VARCHAR(40) NOT NULL DEFAULT 'growth' CHECK (milestone_type IN ('career', 'project', 'technology', 'achievement', 'growth', 'education')),
  event_date DATE,
  date_label VARCHAR(80),
  organization VARCHAR(180),
  description TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_name VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id VARCHAR(120),
  action VARCHAR(80) NOT NULL,
  summary TEXT NOT NULL,
  actor VARCHAR(150) DEFAULT 'Admin',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at DESC);

-- 8. Website Sections, Navigation, SEO, Settings, Analytics
CREATE TABLE IF NOT EXISTS website_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key VARCHAR(80) NOT NULL UNIQUE,
  title VARCHAR(180) NOT NULL,
  subtitle VARCHAR(255),
  description TEXT,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS navigation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label VARCHAR(100) NOT NULL,
  href VARCHAR(255) NOT NULL,
  location VARCHAR(30) NOT NULL DEFAULT 'header' CHECK (location IN ('header', 'footer')),
  is_external BOOLEAN NOT NULL DEFAULT FALSE,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS seo_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key VARCHAR(100) NOT NULL UNIQUE,
  meta_title VARCHAR(255) NOT NULL,
  meta_description TEXT NOT NULL,
  meta_keywords TEXT,
  og_image_url TEXT,
  canonical_url TEXT,
  robots VARCHAR(100) DEFAULT 'index, follow',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title VARCHAR(180) NOT NULL DEFAULT 'Mohit Kumar — Full Stack Developer',
  site_tagline VARCHAR(255) DEFAULT 'Engineering Scalable Backends & Interactive Web Systems',
  primary_email VARCHAR(255),
  footer_text TEXT,
  copyright_text VARCHAR(255),
  maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
  theme_mode VARCHAR(20) NOT NULL DEFAULT 'dark',
  accent_primary VARCHAR(30) NOT NULL DEFAULT '#3b82f6',
  accent_secondary VARCHAR(30) NOT NULL DEFAULT '#8b5cf6',
  glass_opacity NUMERIC(3,2) NOT NULL DEFAULT 0.65,
  enable_animations BOOLEAN NOT NULL DEFAULT TRUE,
  enable_custom_cursor BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('page_view', 'project_view', 'resume_download', 'contact_submit', 'social_click')),
  path VARCHAR(255) NOT NULL,
  project_slug VARCHAR(220),
  referrer TEXT,
  device_type VARCHAR(40),
  session_id VARCHAR(120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analytics_created_type ON analytics_events(created_at DESC, event_type);
