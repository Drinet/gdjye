import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  console.error('VITE_SUPABASE_URL:', supabaseUrl ? 'Set' : 'Missing');
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? 'Set' : 'Missing');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  bio: string | null;
  preferences: any;
  availability: string | null;
  min_salary: number | null;
  max_salary: number | null;
  currency: string | null;
  location_preference: string | null;
  work_type: string | null;
  created_at: string;
  updated_at: string;
};

export type SocialLinks = {
  id: string;
  user_id: string;
  linkedin: string | null;
  github: string | null;
  portfolio: string | null;
  created_at: string;
  updated_at: string;
};

export type Application = {
  id: string;
  user_id: string;
  company_name: string;
  role: string;
  status: 'applied' | 'interviewing' | 'offered' | 'rejected';
  date_applied: string;
  job_url: string | null;
  notes: string | null;
  job_listing_id: string | null;
  template_id: string | null;
  auto_applied: boolean;
  source_type: string | null;
  external_url: string | null;
  company_website: string | null;
  applied_via: string | null;
  created_at: string;
  updated_at: string;
};

export type Document = {
  id: string;
  user_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  uploaded_at: string;
};

export type JobListing = {
  id: string;
  source: string;
  source_job_id: string;
  title: string;
  company_name: string;
  location: string;
  salary_min: number | null;
  salary_max: number | null;
  description: string;
  job_url: string;
  posted_date: string;
  deadline: string | null;
  tags: string[] | null;
  fetched_at: string;
  created_at: string;
};

export type ApplicationTemplate = {
  id: string;
  user_id: string;
  name: string;
  resume_file_id: string | null;
  cover_letter_template: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};
