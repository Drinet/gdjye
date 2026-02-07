/*
  # Automated Job Application System

  ## Overview
  Adds tables and functionality for automated job application system.
  Users can apply to jobs from various sources with one click using pre-configured templates.

  ## New Tables

  ### 1. job_listings
  Stores job postings from various sources (CV bankas, LinkedIn, etc.)
  - `id` (uuid, primary key)
  - `source` (text) - Job source (cv_bankas, linkedin, etc.)
  - `source_job_id` (text) - Unique ID from source
  - `title` (text) - Job title
  - `company_name` (text) - Company name
  - `location` (text) - Job location
  - `salary_min` (integer, nullable) - Minimum salary
  - `salary_max` (integer, nullable) - Maximum salary
  - `description` (text) - Job description
  - `job_url` (text) - URL to job posting
  - `posted_date` (date) - Date job was posted
  - `deadline` (date, nullable) - Application deadline
  - `tags` (text[], nullable) - Job tags/skills
  - `fetched_at` (timestamptz) - When job was fetched
  - `created_at` (timestamptz)

  ### 2. application_templates
  Stores resume and cover letter templates/variants
  - `id` (uuid, primary key)
  - `user_id` (uuid) - References auth.users
  - `name` (text) - Template name (e.g., "Senior Engineer", "Freelancer")
  - `resume_file_id` (uuid, nullable) - References documents table
  - `cover_letter_template` (text, nullable) - Cover letter template with placeholders
  - `is_default` (boolean) - Is this the default template
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. Update applications table
  Link applications to job listings and templates

  ## Security
  - Enable RLS on job_listings (read-only for authenticated)
  - Enable RLS on application_templates (user's own data)
  - Update applications RLS policies
*/

-- Create job_listings table
CREATE TABLE IF NOT EXISTS job_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  source_job_id text NOT NULL,
  title text NOT NULL,
  company_name text NOT NULL,
  location text NOT NULL,
  salary_min integer,
  salary_max integer,
  description text NOT NULL,
  job_url text NOT NULL,
  posted_date date NOT NULL,
  deadline date,
  tags text[],
  fetched_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(source, source_job_id)
);

-- Create application_templates table
CREATE TABLE IF NOT EXISTS application_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  resume_file_id uuid REFERENCES documents ON DELETE SET NULL,
  cover_letter_template text,
  is_default boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add columns to applications table for automated system
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'applications' AND column_name = 'job_listing_id'
  ) THEN
    ALTER TABLE applications ADD COLUMN job_listing_id uuid REFERENCES job_listings ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'applications' AND column_name = 'template_id'
  ) THEN
    ALTER TABLE applications ADD COLUMN template_id uuid REFERENCES application_templates ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'applications' AND column_name = 'auto_applied'
  ) THEN
    ALTER TABLE applications ADD COLUMN auto_applied boolean DEFAULT false;
  END IF;
END $$;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_job_listings_source ON job_listings(source);
CREATE INDEX IF NOT EXISTS idx_job_listings_deadline ON job_listings(deadline);
CREATE INDEX IF NOT EXISTS idx_job_listings_created ON job_listings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_application_templates_user_id ON application_templates(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_job_listing_id ON applications(job_listing_id);
CREATE INDEX IF NOT EXISTS idx_applications_template_id ON applications(template_id);

-- Enable RLS on new tables
ALTER TABLE job_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_templates ENABLE ROW LEVEL SECURITY;

-- RLS Policies for job_listings (read-only for authenticated)
CREATE POLICY "Authenticated users can view all job listings"
  ON job_listings FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for application_templates
CREATE POLICY "Users can view own templates"
  ON application_templates FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own templates"
  ON application_templates FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own templates"
  ON application_templates FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own templates"
  ON application_templates FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Update trigger for application_templates
DROP TRIGGER IF EXISTS update_application_templates_updated_at ON application_templates;
CREATE TRIGGER update_application_templates_updated_at
  BEFORE UPDATE ON application_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();