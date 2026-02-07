/*
  # Add Profile Preferences and Quick Apply Features

  ## Changes
  
  1. Profiles Table Updates
    - Add `preferences` (jsonb) - job preferences like remote, hybrid, industries
    - Add `availability` (text) - immediate, 2 weeks, 1 month, etc
    - Add `min_salary` (integer) - minimum salary expectation
    - Add `max_salary` (integer) - maximum salary expectation
    - Add `currency` (text) - salary currency (EUR, USD, etc)
    - Add `location_preference` (text) - preferred work location
    - Add `work_type` (text) - full-time, contract, freelance
  
  2. Applications Table Updates
    - Add `source_type` (text) - 'platform', 'external', 'quick_capture'
    - Add `external_url` (text) - for jobs found outside the platform
    - Add `company_website` (text) - company career page
    - Add `applied_via` (text) - method of application
  
  3. Security
    - All existing RLS policies remain in place
*/

-- Add new columns to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'preferences'
  ) THEN
    ALTER TABLE profiles ADD COLUMN preferences jsonb DEFAULT '{}'::jsonb;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'availability'
  ) THEN
    ALTER TABLE profiles ADD COLUMN availability text DEFAULT 'immediate';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'min_salary'
  ) THEN
    ALTER TABLE profiles ADD COLUMN min_salary integer;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'max_salary'
  ) THEN
    ALTER TABLE profiles ADD COLUMN max_salary integer;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'currency'
  ) THEN
    ALTER TABLE profiles ADD COLUMN currency text DEFAULT 'EUR';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'location_preference'
  ) THEN
    ALTER TABLE profiles ADD COLUMN location_preference text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'work_type'
  ) THEN
    ALTER TABLE profiles ADD COLUMN work_type text DEFAULT 'full-time';
  END IF;
END $$;

-- Add new columns to applications table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'applications' AND column_name = 'source_type'
  ) THEN
    ALTER TABLE applications ADD COLUMN source_type text DEFAULT 'platform';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'applications' AND column_name = 'external_url'
  ) THEN
    ALTER TABLE applications ADD COLUMN external_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'applications' AND column_name = 'company_website'
  ) THEN
    ALTER TABLE applications ADD COLUMN company_website text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'applications' AND column_name = 'applied_via'
  ) THEN
    ALTER TABLE applications ADD COLUMN applied_via text DEFAULT 'manual';
  END IF;
END $$;