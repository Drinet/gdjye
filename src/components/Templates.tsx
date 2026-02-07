import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Plus, Trash2, Star, X, Save } from 'lucide-react';

interface Template {
  id: string;
  user_id: string;
  name: string;
  resume_file_id: string | null;
  cover_letter_template: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export default function Templates() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    cover_letter_template: '',
  });
  const [documents, setDocuments] = useState<any[]>([]);
  const [selectedResume, setSelectedResume] = useState<string>('');

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    await Promise.all([loadTemplates(), loadDocuments()]);
    setLoading(false);
  };

  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('application_templates')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const loadDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('id, file_name')
        .eq('user_id', user!.id)
        .order('uploaded_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingTemplate) {
        const { error } = await supabase
          .from('application_templates')
          .update({
            name: formData.name,
            resume_file_id: selectedResume || null,
            cover_letter_template: formData.cover_letter_template,
          })
          .eq('id', editingTemplate.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('application_templates')
          .insert([
            {
              user_id: user!.id,
              name: formData.name,
              resume_file_id: selectedResume || null,
              cover_letter_template: formData.cover_letter_template,
              is_default: templates.length === 0,
            },
          ]);

        if (error) throw error;
      }

      await loadTemplates();
      closeModal();
    } catch (error) {
      console.error('Error saving template:', error);
    }
  };

  const setAsDefault = async (templateId: string) => {
    try {
      await supabase
        .from('application_templates')
        .update({ is_default: false })
        .eq('user_id', user!.id);

      const { error } = await supabase
        .from('application_templates')
        .update({ is_default: true })
        .eq('id', templateId);

      if (error) throw error;
      await loadTemplates();
    } catch (error) {
      console.error('Error setting default template:', error);
    }
  };

  const deleteTemplate = async (templateId: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      const { error } = await supabase
        .from('application_templates')
        .delete()
        .eq('id', templateId);

      if (error) throw error;
      await loadTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  };

  const openModal = (template?: Template) => {
    if (template) {
      setEditingTemplate(template);
      setFormData({
        name: template.name,
        cover_letter_template: template.cover_letter_template || '',
      });
      setSelectedResume(template.resume_file_id || '');
    } else {
      setEditingTemplate(null);
      setFormData({
        name: '',
        cover_letter_template: '',
      });
      setSelectedResume('');
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTemplate(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-slate-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Application Templates</h2>
          <p className="text-slate-600 mt-1">Create different profiles for different job types</p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition"
        >
          <Plus className="w-4 h-4" />
          New Template
        </button>
      </div>

      {templates.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Star className="w-6 h-6 text-slate-400" />
          </div>
          <p className="text-slate-600 mb-4">No templates yet. Create your first one!</p>
          <button
            onClick={() => openModal()}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Template
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {templates.map((template) => (
            <div
              key={template.id}
              className="bg-slate-50 border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition"
            >
              <div className="flex justify-between items-start gap-4 mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-slate-900">{template.name}</h3>
                    {template.is_default && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        <Star className="w-3 h-3" />
                        Default
                      </span>
                    )}
                  </div>

                  {template.resume_file_id && (
                    <div className="text-sm text-slate-600 mb-2">
                      Resume attached:{' '}
                      {documents.find((d) => d.id === template.resume_file_id)?.file_name ||
                        'Unknown file'}
                    </div>
                  )}

                  {template.cover_letter_template && (
                    <p className="text-sm text-slate-600 line-clamp-2">
                      {template.cover_letter_template}
                    </p>
                  )}
                </div>

                <div className="flex gap-2 flex-shrink-0">
                  {!template.is_default && (
                    <button
                      onClick={() => setAsDefault(template.id)}
                      className="p-2 text-slate-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition"
                      title="Set as default"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => openModal(template)}
                    className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteTemplate(template.id)}
                    className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-200">
              <h3 className="text-xl font-bold text-slate-900">
                {editingTemplate ? 'Edit Template' : 'Create Template'}
              </h3>
              <button
                onClick={closeModal}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Template Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition"
                  placeholder="e.g., Senior Engineer, Freelancer"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Resume</label>
                <select
                  value={selectedResume}
                  onChange={(e) => setSelectedResume(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition"
                >
                  <option value="">Select a resume (optional)</option>
                  {documents.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.file_name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-slate-600 mt-1">
                  Upload resumes in the Documents tab first
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Cover Letter Template
                </label>
                <textarea
                  value={formData.cover_letter_template}
                  onChange={(e) => setFormData({ ...formData, cover_letter_template: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition resize-none"
                  rows={6}
                  placeholder="Write your cover letter template here. Use {company}, {role}, {name} as placeholders."
                />
                <p className="text-xs text-slate-600 mt-1">
                  Placeholders: {'{company}'}, {'{role}'}, {'{name}'}
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition"
                >
                  <Save className="w-4 h-4" />
                  {editingTemplate ? 'Update' : 'Create'} Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
