'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  LogOut,
  Save,
  Check,
  AlertCircle,
  ChevronRight,
  Plus,
  Trash2,
  Menu,
  X,
} from 'lucide-react';

interface Toast {
  id: string;
  type: 'success' | 'error';
  message: string;
}

interface ContentData {
  [key: string]: any;
}

const SECTIONS = {
  hero: 'Hero sekcija',
  about: 'Par biedrību',
  mission: 'Misija un vērtības',
  activities: 'Aktivitātes',
  whyMatters: 'Kāpēc svarīgi',
  inclusive: 'Iekļaušana',
  youth: 'Nodarbības',
  simulator: 'Simulators',
  tricycles: 'Tricikli',
  callToAction: 'Aicinājums',
  contact: 'Kontakti',
};

export default function AdminDashboard() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [content, setContent] = useState<ContentData>({});
  const [selectedSection, setSelectedSection] = useState<string>('hero');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Check auth and load content on mount
  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        // Check authentication
        const authResponse = await fetch('/api/auth');
        if (!authResponse.ok) {
          router.push('/admin');
          return;
        }

        // Load content
        const contentResponse = await fetch('/api/content');
        if (!contentResponse.ok) {
          addToast('Kļūda ielādējot saturu', 'error');
          return;
        }

        const contentData = await contentResponse.json();
        setContent(contentData);
      } catch (error) {
        addToast('Kļūda inicializējot paneli', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    initializeDashboard();
  }, [router]);

  const addToast = useCallback((message: string, type: 'success' | 'error') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth', { method: 'DELETE' });
      if (response.ok) {
        router.push('/admin');
      } else {
        addToast('Kļūda izejot', 'error');
      }
    } catch (error) {
      addToast('Savienojuma kļūda izejot', 'error');
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });

      if (response.ok) {
        addToast('Saturs veiksmīgi saglabāts!', 'success');
        setHasUnsavedChanges(false);
      } else {
        addToast('Kļūda saglabājot saturu', 'error');
      }
    } catch (error) {
      addToast('Savienojuma kļūda', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const updateContent = useCallback(
    (path: string[], value: any) => {
      const newContent = JSON.parse(JSON.stringify(content));
      let current = newContent;

      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }

      current[path[path.length - 1]] = value;
      setContent(newContent);
      setHasUnsavedChanges(true);
    },
    [content]
  );

  const addArrayItem = useCallback(
    (path: string[], template: any) => {
      const newContent = JSON.parse(JSON.stringify(content));
      let current = newContent;

      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }

      if (!Array.isArray(current[path[path.length - 1]])) {
        current[path[path.length - 1]] = [];
      }

      current[path[path.length - 1]].push(template);
      setContent(newContent);
      setHasUnsavedChanges(true);
    },
    [content]
  );

  const removeArrayItem = useCallback(
    (path: string[], index: number) => {
      const newContent = JSON.parse(JSON.stringify(content));
      let current = newContent;

      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }

      const array = current[path[path.length - 1]];
      if (Array.isArray(array)) {
        array.splice(index, 1);
      }

      setContent(newContent);
      setHasUnsavedChanges(true);
    },
    [content]
  );

  const renderField = useCallback(
    (value: any, path: string[], label: string): React.ReactNode => {
      if (typeof value === 'string') {
        return (
          <div key={path.join('.')} className="mb-4">
            <label className="block text-sm font-semibold text-orange-400 mb-2">
              {label}
            </label>
            <textarea
              value={value}
              onChange={(e) => updateContent(path, e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 p-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              rows={3}
            />
          </div>
        );
      }

      if (Array.isArray(value)) {
        if (value.length === 0) {
          return null;
        }

        if (typeof value[0] === 'string') {
          return (
            <div key={path.join('.')} className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold text-orange-400">
                  {label}
                </label>
                <button
                  onClick={() => addArrayItem(path, '')}
                  className="flex items-center gap-1 text-orange-400 hover:text-orange-300 text-sm"
                >
                  <Plus size={16} /> Pievienot
                </button>
              </div>
              <div className="space-y-2">
                {value.map((item: string, index: number) => (
                  <div key={index} className="flex gap-2">
                    <textarea
                      value={item}
                      onChange={(e) =>
                        updateContent(
                          path,
                          value.map((v: string, i: number) =>
                            i === index ? e.target.value : v
                          )
                        )
                      }
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 p-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                      rows={2}
                    />
                    <button
                      onClick={() => removeArrayItem(path, index)}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (typeof value[0] === 'object' && value[0] !== null) {
          return (
            <div key={path.join('.')} className="mb-4">
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-semibold text-orange-400">
                  {label}
                </label>
                <button
                  onClick={() => {
                    const firstItem = value[0];
                    const template = Object.keys(firstItem).reduce(
                      (acc, key) => {
                        acc[key] = '';
                        return acc;
                      },
                      {} as any
                    );
                    addArrayItem(path, template);
                  }}
                  className="flex items-center gap-1 text-orange-400 hover:text-orange-300 text-sm"
                >
                  <Plus size={16} /> Pievienot
                </button>
              </div>
              <div className="space-y-3">
                {value.map((item: any, index: number) => (
                  <div
                    key={index}
                    className="bg-white/5 border border-white/10 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-white/60 text-sm">
                        Pozīcija {index + 1}
                      </span>
                      <button
                        onClick={() => removeArrayItem(path, index)}
                        className="p-1 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="space-y-3">
                      {Object.entries(item).map(([key, val]) =>
                        renderField(
                          val,
                          [...path, index.toString(), key],
                          key.charAt(0).toUpperCase() +
                            key
                              .slice(1)
                              .replace(/([A-Z])/g, ' $1')
                              .trim()
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }
      }

      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        return (
          <fieldset
            key={path.join('.')}
            className="mb-4 bg-white/5 border border-white/10 rounded-lg p-4"
          >
            <legend className="text-sm font-semibold text-orange-400 mb-3">
              {label}
            </legend>
            <div className="space-y-3">
              {Object.entries(value).map(([key, val]) =>
                renderField(
                  val,
                  [...path, key],
                  key.charAt(0).toUpperCase() +
                    key
                      .slice(1)
                      .replace(/([A-Z])/g, ' $1')
                      .trim()
                )
              )}
            </div>
          </fieldset>
        );
      }

      return null;
    },
    [updateContent, addArrayItem, removeArrayItem]
  );

  if (isLoading) {
    return (
      <div className="h-screen bg-gradient-to-br from-[#050508] to-[#1a1a1f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">Ielādē saturu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050508] to-[#1a1a1f]">
      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-black/40 backdrop-blur-xl border-b border-white/5 z-40">
        <div className="h-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors lg:hidden"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="text-white font-bold text-xl">DriftaSkola.lv Admin</h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Iziet</span>
          </button>
        </div>
      </div>

      <div className="flex pt-16">
        {/* Sidebar */}
        <div
          className={`fixed lg:static left-0 top-16 bottom-0 w-64 bg-black/20 backdrop-blur-xl border-r border-white/5 transform transition-transform lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } z-30 overflow-y-auto`}
        >
          <div className="p-4 space-y-2">
            {Object.entries(SECTIONS).map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  setSelectedSection(key);
                  setSidebarOpen(false);
                }}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center justify-between ${
                  selectedSection === key
                    ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="font-medium">{label}</span>
                {selectedSection === key && <ChevronRight size={18} />}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">
                {SECTIONS[selectedSection as keyof typeof SECTIONS]}
              </h2>
              <p className="text-white/40">
                Rediģējiet šīs sadaļas saturu zemāk
              </p>
            </div>

            {/* Form Content */}
            <div className="space-y-4">
              {content[selectedSection] &&
                Object.entries(content[selectedSection]).map(([key, value]) =>
                  renderField(
                    value,
                    [selectedSection, key],
                    key.charAt(0).toUpperCase() +
                      key
                        .slice(1)
                        .replace(/([A-Z])/g, ' $1')
                        .trim()
                  )
                )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Save Button */}
      <button
        onClick={handleSave}
        disabled={!hasUnsavedChanges || isSaving}
        className={`fixed bottom-6 right-6 flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
          hasUnsavedChanges
            ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-lg hover:shadow-orange-500/50'
            : 'bg-white/10 text-white/40 cursor-not-allowed'
        } ${isSaving ? 'opacity-75' : ''}`}
      >
        {isSaving ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            Saglabā...
          </>
        ) : (
          <>
            <Save size={20} />
            Saglabāt
          </>
        )}
      </button>

      {/* Toast Notifications */}
      <div className="fixed top-20 right-6 space-y-3 max-w-sm z-50">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl border animate-fade-in-up ${
              toast.type === 'success'
                ? 'bg-green-900/90 border-green-500/40 text-green-200'
                : 'bg-red-900/90 border-red-500/40 text-red-200'
            }`}
          >
            {toast.type === 'success' ? (
              <Check size={22} className="flex-shrink-0" />
            ) : (
              <AlertCircle size={22} className="flex-shrink-0" />
            )}
            <span className="font-semibold text-base">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
        />
      )}
    </div>
  );
}
