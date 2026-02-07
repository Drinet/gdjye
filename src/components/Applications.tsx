import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, JobListing, Application } from '../lib/supabase';
import QuickCapture from './QuickCapture';
import {
  Briefcase,
  MapPin,
  DollarSign,
  Calendar,
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
  Zap,
  Loader,
  Sparkles,
  LayoutGrid,
  List,
} from 'lucide-react';

type TabType = 'available' | 'captured';

export default function Applications() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('available');
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [templates, setTemplates] = useState<any[]>([]);
  const [applyingToJob, setApplyingToJob] = useState<string | null>(null);
  const [showQuickCapture, setShowQuickCapture] = useState(false);

  useEffect(() => {
    if (user) {
      loadInitialData();
    }
  }, [user]);

  const loadInitialData = async () => {
    await Promise.all([loadJobs(), loadApplications(), loadTemplates()]);
    setLoading(false);
  };

  const loadJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('job_listings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error loading jobs:', error);
    }
  };

  const loadApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('applications')
        .select('*')
        .eq('user_id', user!.id)
        .order('date_applied', { ascending: false});

      if (error) throw error;
      setApplications(data || []);
    } catch (error) {
      console.error('Error loading applications:', error);
    }
  };

  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('application_templates')
        .select('*')
        .eq('user_id', user!.id);

      if (error) throw error;
      setTemplates(data || []);

      const defaultTemplate = data?.find((t) => t.is_default);
      if (defaultTemplate) {
        setSelectedTemplate(defaultTemplate.id);
      } else if (data && data.length > 0) {
        setSelectedTemplate(data[0].id);
      }
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const refreshJobs = async () => {
    setLoadingJobs(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/fetch_jobs`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        await loadJobs();
      }
    } catch (error) {
      console.error('Error refreshing jobs:', error);
    } finally {
      setLoadingJobs(false);
    }
  };

  const applyToJob = async (job: JobListing) => {
    if (!selectedTemplate) {
      alert('Please set up an application template first');
      return;
    }

    const alreadyApplied = applications.some((app) => app.job_listing_id === job.id);
    if (alreadyApplied) {
      alert('You have already applied to this job');
      return;
    }

    setApplyingToJob(job.id);

    try {
      const { error } = await supabase.from('applications').insert([
        {
          user_id: user!.id,
          job_listing_id: job.id,
          template_id: selectedTemplate,
          company_name: job.company_name,
          role: job.title,
          status: 'applied',
          date_applied: new Date().toISOString().split('T')[0],
          job_url: job.job_url,
          source_type: 'platform',
          applied_via: 'one_click',
          auto_applied: true,
          notes: `Applied via ${job.source}`,
        },
      ]);

      if (error) throw error;

      await loadApplications();
    } catch (error) {
      console.error('Error applying to job:', error);
      alert('Failed to apply. Please try again.');
    } finally {
      setApplyingToJob(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'offered':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'interviewing':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      default:
        return <Briefcase className="w-4 h-4 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'applied':
        return 'bg-blue-100 text-blue-800';
      case 'interviewing':
        return 'bg-yellow-100 text-yellow-800';
      case 'offered':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return 'Not specified';
    if (min && max) return `€${min}k - €${max}k`;
    if (min) return `€${min}k+`;
    return `Up to €${max}k`;
  };

  const isAlreadyApplied = (jobId: string) => applications.some((app) => app.job_listing_id === jobId);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-slate-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">One-Click Applications</h2>
        <p className="text-slate-600 text-lg">
          Every job opportunity, one click away. Forever.
        </p>
      </div>

      {templates.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-6">
          <h3 className="font-semibold text-amber-900 mb-2">Setup Required</h3>
          <p className="text-amber-800">
            Create an application template first to enable instant one-click applications.
            Go to the Templates tab to get started.
          </p>
        </div>
      )}

      {templates.length > 0 && (
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-6 mb-6 text-white">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                <h3 className="text-lg font-bold">Active Profile</h3>
              </div>
              <p className="text-slate-300 text-sm mb-4">
                Your profile is ready. Every application uses this template automatically.
              </p>
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                className="w-full md:w-auto px-4 py-2.5 bg-white text-slate-900 border-0 rounded-lg font-medium focus:ring-2 focus:ring-yellow-400 outline-none transition"
              >
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name} {template.is_default && '★'}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setShowQuickCapture(true)}
              className="flex items-center gap-2 px-5 py-3 bg-yellow-400 text-slate-900 rounded-lg font-bold hover:bg-yellow-300 transition shadow-lg hover:shadow-xl"
            >
              <Zap className="w-5 h-5" />
              Quick Capture
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('available')}
          className={`flex items-center gap-2 px-5 py-3 rounded-lg font-medium transition ${
            activeTab === 'available'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          Available Jobs ({jobs.length})
        </button>
        <button
          onClick={() => setActiveTab('captured')}
          className={`flex items-center gap-2 px-5 py-3 rounded-lg font-medium transition ${
            activeTab === 'captured'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <List className="w-4 h-4" />
          My Applications ({applications.length})
        </button>
        {activeTab === 'available' && (
          <button
            onClick={refreshJobs}
            disabled={loadingJobs}
            className="ml-auto flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition disabled:opacity-50"
          >
            {loadingJobs ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
            Refresh Jobs
          </button>
        )}
      </div>

      {activeTab === 'available' && (
        <div>
          {jobs.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
              <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 text-lg mb-4">No jobs available yet</p>
              <button
                onClick={refreshJobs}
                disabled={loadingJobs}
                className="px-6 py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition disabled:opacity-50"
              >
                {loadingJobs ? 'Loading...' : 'Fetch Jobs'}
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {jobs.map((job) => {
                const applied = isAlreadyApplied(job.id);
                return (
                  <div
                    key={job.id}
                    className="bg-white border-2 border-slate-200 rounded-xl p-6 hover:border-slate-300 hover:shadow-lg transition"
                  >
                    <div className="flex justify-between items-start gap-4 mb-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold text-slate-900 mb-1">{job.title}</h3>
                        <p className="text-slate-600 text-lg">{job.company_name}</p>
                      </div>
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap px-3 py-1 bg-slate-100 rounded-full">
                        {job.source.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-slate-700 mb-4 line-clamp-2">{job.description}</p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <MapPin className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{job.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <DollarSign className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{formatSalary(job.salary_min, job.salary_max)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Calendar className="w-4 h-4 flex-shrink-0" />
                        <span>{new Date(job.posted_date).toLocaleDateString()}</span>
                      </div>
                      {job.deadline && (
                        <div className="flex items-center gap-2 text-slate-600">
                          <Clock className="w-4 h-4 flex-shrink-0" />
                          <span>{new Date(job.deadline).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <a
                        href={job.job_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 px-5 py-3 border-2 border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition"
                      >
                        <ExternalLink className="w-4 h-4" />
                        View Details
                      </a>
                      <button
                        onClick={() => applyToJob(job)}
                        disabled={applied || applyingToJob === job.id || !selectedTemplate}
                        className={`flex-1 px-5 py-3 rounded-lg font-bold transition flex items-center justify-center gap-2 ${
                          applied
                            ? 'bg-green-100 text-green-700 border-2 border-green-300 cursor-not-allowed'
                            : applyingToJob === job.id
                              ? 'bg-slate-400 text-white'
                              : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg hover:shadow-xl'
                        }`}
                      >
                        {applied && <CheckCircle className="w-5 h-5" />}
                        {applied ? 'Applied' : applyingToJob === job.id ? 'Applying...' : '⚡ Apply Now'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'captured' && (
        <div>
          {applications.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
              <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 text-lg mb-2">No applications captured yet</p>
              <p className="text-slate-500 mb-6">
                Start applying to jobs or use Quick Capture for external opportunities
              </p>
              {templates.length > 0 && (
                <button
                  onClick={() => setShowQuickCapture(true)}
                  className="px-6 py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition inline-flex items-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  Quick Capture
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="bg-white border-2 border-slate-200 rounded-xl p-6 hover:border-slate-300 transition"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusIcon(app.status)}
                        <h3 className="text-xl font-bold text-slate-900">{app.company_name}</h3>
                      </div>
                      <p className="text-slate-600 text-lg mb-3">{app.role}</p>

                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Calendar className="w-4 h-4" />
                          {new Date(app.date_applied).toLocaleDateString()}
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusColor(app.status)}`}
                        >
                          {app.status}
                        </span>
                        {app.source_type === 'quick_capture' && (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800 uppercase tracking-wide">
                            <Zap className="w-3 h-3 inline mr-1" />
                            Quick Capture
                          </span>
                        )}
                        {app.auto_applied && (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 uppercase tracking-wide">
                            One-Click
                          </span>
                        )}
                        {app.job_url && (
                          <a
                            href={app.job_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-slate-900 hover:underline font-medium"
                          >
                            <ExternalLink className="w-4 h-4" />
                            View Job
                          </a>
                        )}
                      </div>

                      {app.notes && (
                        <p className="text-sm text-slate-600 mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                          {app.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showQuickCapture && (
        <QuickCapture
          onClose={() => setShowQuickCapture(false)}
          onSuccess={loadApplications}
          templates={templates}
        />
      )}
    </div>
  );
}
