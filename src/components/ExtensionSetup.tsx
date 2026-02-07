import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Chrome, Copy, CheckCircle, Download, Zap } from 'lucide-react';

export default function ExtensionSetup() {
  const { user } = useAuth();
  const [copied, setCopied] = useState<string | null>(null);

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const userId = user?.id || '';

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(null), 2000);
  };

  const downloadExtension = () => {
    alert(
      'To install the extension:\n\n' +
      '1. Go to chrome://extensions/\n' +
      '2. Enable Developer Mode\n' +
      '3. Click "Load unpacked"\n' +
      '4. Select the "extension" folder from your project\n\n' +
      'Then return here to copy your credentials!'
    );
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-slate-900 p-3 rounded-xl">
            <Chrome className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Browser Extension</h2>
            <p className="text-slate-600 text-lg">Apply from anywhere on the web</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-8 mb-6 text-white">
        <div className="flex items-start gap-4 mb-6">
          <Zap className="w-8 h-8 text-yellow-400 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-2xl font-bold mb-2">One-Click Apply from ANY Website</h3>
            <p className="text-slate-300 text-lg">
              LinkedIn, Indeed, Greenhouse, Lever, company career pages - capture any job instantly.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="font-bold mb-1">Auto-Detect Jobs</div>
            <div className="text-sm text-slate-300">Automatically finds job postings</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <div className="font-bold mb-1">Floating Button</div>
            <div className="text-sm text-slate-300">Quick Apply appears instantly</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <div className="font-bold mb-1">Instant Sync</div>
            <div className="text-sm text-slate-300">All applications tracked here</div>
          </div>
        </div>
      </div>

      <div className="bg-white border-2 border-slate-200 rounded-xl p-6 mb-6">
        <h3 className="text-xl font-bold text-slate-900 mb-4">Installation Steps</h3>

        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="bg-slate-900 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">
              1
            </div>
            <div className="flex-1">
              <div className="font-semibold text-slate-900 mb-2">Install the Extension</div>
              <ol className="text-sm text-slate-600 space-y-1 list-decimal list-inside">
                <li>Open Chrome and go to chrome://extensions/</li>
                <li>Enable "Developer mode" (toggle in top right)</li>
                <li>Click "Load unpacked"</li>
                <li>Select the "extension" folder from your project</li>
              </ol>
              <button
                onClick={downloadExtension}
                className="mt-3 flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition"
              >
                <Download className="w-4 h-4" />
                View Instructions
              </button>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-slate-900 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">
              2
            </div>
            <div className="flex-1">
              <div className="font-semibold text-slate-900 mb-3">Copy Your Connection Details</div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Supabase URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={supabaseUrl}
                      readOnly
                      className="flex-1 px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono"
                    />
                    <button
                      onClick={() => copyToClipboard(supabaseUrl, 'url')}
                      className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition flex items-center gap-2"
                    >
                      {copied === 'url' ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Supabase Anon Key
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={supabaseKey}
                      readOnly
                      className="flex-1 px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono overflow-hidden text-ellipsis"
                    />
                    <button
                      onClick={() => copyToClipboard(supabaseKey, 'key')}
                      className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition flex items-center gap-2"
                    >
                      {copied === 'key' ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Your User ID
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={userId}
                      readOnly
                      className="flex-1 px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono"
                    />
                    <button
                      onClick={() => copyToClipboard(userId, 'userId')}
                      className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition flex items-center gap-2"
                    >
                      {copied === 'userId' ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-slate-900 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">
              3
            </div>
            <div className="flex-1">
              <div className="font-semibold text-slate-900 mb-2">Configure Extension</div>
              <ol className="text-sm text-slate-600 space-y-1 list-decimal list-inside">
                <li>Click the Career OS extension icon in your toolbar</li>
                <li>Paste the 3 values from above</li>
                <li>Click "Connect Extension"</li>
                <li>You're ready to apply anywhere!</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 mb-6">
        <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
          <Zap className="w-5 h-5" />
          How It Works
        </h3>
        <ul className="text-sm text-blue-800 space-y-2">
          <li>Visit any job posting on LinkedIn, Indeed, company websites, etc.</li>
          <li>A "Quick Apply" button automatically appears in the bottom-right</li>
          <li>Click it to instantly capture the job using your profile</li>
          <li>All applications appear in your dashboard immediately</li>
          <li>Works on 100+ job platforms and ATS systems</li>
        </ul>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
        <h3 className="font-bold text-slate-900 mb-3">Supported Platforms</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-slate-600">
          <div>LinkedIn Jobs</div>
          <div>Indeed</div>
          <div>Greenhouse</div>
          <div>Lever</div>
          <div>Workday</div>
          <div>AngelList</div>
          <div>Glassdoor</div>
          <div>CV.lt</div>
          <div>Company Sites</div>
          <div>And 100+ more</div>
        </div>
      </div>
    </div>
  );
}
