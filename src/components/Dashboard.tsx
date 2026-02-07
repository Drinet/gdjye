import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, User, Link2, Briefcase, FileText, Star, Chrome } from 'lucide-react';
import Profile from './Profile';
import SocialLinks from './SocialLinks';
import Applications from './Applications';
import Documents from './Documents';
import Templates from './Templates';
import ExtensionSetup from './ExtensionSetup';

type Tab = 'profile' | 'social' | 'templates' | 'applications' | 'documents' | 'extension';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('applications');
  const { signOut } = useAuth();

  const tabs = [
    { id: 'profile' as Tab, label: 'Profile', icon: User },
    { id: 'social' as Tab, label: 'Social Links', icon: Link2 },
    { id: 'templates' as Tab, label: 'Templates', icon: Star },
    { id: 'applications' as Tab, label: 'Job Matching', icon: Briefcase },
    { id: 'documents' as Tab, label: 'Documents', icon: FileText },
    { id: 'extension' as Tab, label: 'Extension', icon: Chrome },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-slate-900 p-2 rounded-lg">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-slate-900">Career OS</h1>
            </div>

            <button
              onClick={signOut}
              className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="border-b border-slate-200 overflow-x-auto">
            <nav className="flex">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-slate-900 text-slate-900'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'profile' && <Profile />}
            {activeTab === 'social' && <SocialLinks />}
            {activeTab === 'templates' && <Templates />}
            {activeTab === 'applications' && <Applications />}
            {activeTab === 'documents' && <Documents />}
            {activeTab === 'extension' && <ExtensionSetup />}
          </div>
        </div>
      </div>
    </div>
  );
}
