/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AuthProvider, useAuth } from './hooks/useAuth';
import { LanguageProvider, useLanguage } from './hooks/useLanguage';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Languages, 
  Library, 
  Zap, 
  Mic, 
  Settings, 
  LogOut,
  User as UserIcon,
  MessageSquare,
  Sparkles,
  Globe
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import { cn } from './lib/utils';
import FloatingWidget from './components/FloatingWidget';
import StudyLibrary from './components/StudyLibrary';
import ReviewArena from './components/ReviewArena';

function Dashboard() {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'translate' | 'library' | 'review'>('translate');

  const tabs = [
    { id: 'translate', icon: Languages, label: t('translate') },
    { id: 'library', icon: Library, label: t('library') },
    { id: 'review', icon: Zap, label: t('review') },
  ] as const;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans selection:bg-indigo-500/30 flex flex-col items-center">
      {/* Mobile-like Container */}
      <div className="w-full max-w-md min-h-screen bg-white shadow-2xl flex flex-col relative overflow-hidden">
        <div className="atmosphere absolute inset-0 pointer-events-none" />
        
        {/* Header */}
        <header className="px-6 pt-8 pb-4 flex justify-between items-center z-10">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              FluentFlow <span className="text-indigo-600 font-medium text-base ml-0.5">AI</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}
              className="p-2 bg-slate-100 rounded-xl text-slate-500 hover:text-indigo-600 transition-all flex items-center gap-1 text-[10px] font-bold uppercase"
            >
              <Globe className="w-4 h-4" />
              {language === 'en' ? 'EN' : 'ZH'}
            </button>
            <div className="w-10 h-10 rounded-full border-2 border-white shadow-sm overflow-hidden bg-slate-100 flex items-center justify-center">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-5 h-5 text-slate-400" />
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Content Area */}
        <main className="flex-1 overflow-y-auto px-6 pb-32 z-10 scrollbar-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {activeTab === 'translate' && <FloatingWidget />}
              {activeTab === 'library' && <StudyLibrary />}
              {activeTab === 'review' && <ReviewArena />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2.5rem)] max-w-[calc(28rem-2.5rem)] bg-slate-950 text-white rounded-[2rem] px-4 py-3 flex items-center justify-between shadow-2xl z-50">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex flex-col items-center gap-1 flex-1 py-1 transition-all duration-300",
                activeTab === tab.id ? "text-white" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <div className={cn(
                "p-2 rounded-2xl transition-all duration-300",
                activeTab === tab.id && "bg-indigo-600 shadow-lg shadow-indigo-600/40"
              )}>
                <tab.icon className="w-5 h-5" />
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider">{tab.label}</span>
            </button>
          ))}
          <div className="w-px h-6 bg-slate-800 mx-1" />
          <button 
            onClick={() => logout()}
            className="flex flex-col items-center gap-1 flex-1 py-1 text-slate-500 hover:text-red-400 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-[9px] font-bold uppercase tracking-wider">{t('logout')}</span>
          </button>
        </nav>
      </div>
      
      <Toaster position="top-center" toastOptions={{
        style: {
          background: '#ffffff',
          color: '#1e293b',
          border: '1px solid #e2e8f0',
          borderRadius: '1rem',
          fontSize: '0.75rem'
        }
      }} />
    </div>
  );
}

function Login() {
  const { login, signInAsGuest, loading } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="atmosphere absolute inset-0 pointer-events-none" />
      
      <button 
        onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}
        disabled={loading}
        className="absolute top-8 right-8 p-3 bg-white border border-slate-200 rounded-2xl text-slate-500 hover:text-indigo-600 transition-all z-20 flex items-center gap-2 text-xs font-bold shadow-sm disabled:opacity-50"
      >
        <Globe className="w-4 h-4" />
        {language === 'en' ? 'English' : '简体中文'}
      </button>

      <div className="max-w-md w-full text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-200 rounded-[3rem] p-12 shadow-2xl"
        >
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-10 shadow-xl shadow-indigo-200">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-3 text-slate-900 tracking-tight">FluentFlow AI</h1>
          <p className="text-slate-500 mb-12 leading-relaxed text-sm">{t('tagline')}</p>
          
          <div className="flex flex-col gap-4">
            <button
              onClick={() => login()}
              disabled={loading}
              className="w-full py-4 bg-slate-100 text-slate-900 font-bold rounded-2xl hover:bg-slate-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              <UserIcon className="w-5 h-5 text-indigo-600" />
              {t('signInGoogle')}
            </button>

            <button
              onClick={() => signInAsGuest()}
              disabled={loading}
              className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 shadow-lg shadow-slate-200 disabled:opacity-50"
            >
              <Zap className="w-5 h-5 text-indigo-400" />
              {t('continueAsGuest')}
            </button>
          </div>
          
          <div className="mt-10 text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
            {t('privacyGuaranteed')}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}

function AppContent() {
  const { user, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-[10px] font-bold tracking-[0.3em] uppercase">{t('booting')}</p>
        </div>
      </div>
    );
  }

  return user ? <Dashboard /> : <Login />;
}
