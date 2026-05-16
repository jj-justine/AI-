import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'zh';

interface Translations {
  [key: string]: {
    en: string;
    zh: string;
  };
}

export const translations: Translations = {
  // Navigation
  translate: { en: 'Translate', zh: '翻译' },
  library: { en: 'Library', zh: '库' },
  review: { en: 'Review', zh: '复习' },
  settings: { en: 'Settings', zh: '设置' },
  logout: { en: 'Logout', zh: '退出' },

  // Dashboard
  welcome: { en: 'Welcome to FluentFlow', zh: '欢迎使用 FluentFlow' },
  tagline: { en: 'Integrated translation & immersive revision workspace', zh: '集翻译与沉浸式复习于一体的工作空间' },
  booting: { en: 'Booting Engine', zh: '引擎启动中' },

  // FloatingWidget
  liveTranslator: { en: 'Live Translator', zh: '实时翻译' },
  archiveSession: { en: 'Archive to Library', zh: '归档至库' },
  typeChinese: { en: 'Type Chinese...', zh: '输入中文...' },
  readyStatus: { en: 'System ready. Speak or type to begin translation.', zh: '系统就绪。请说话或输入以开始翻译' },
  archived: { en: 'Conversation archived to Study Library!', zh: '对话已成功归档至学习库！' },

  // StudyLibrary
  learningPackages: { en: 'Learning Packages', zh: '学习包' },
  reviewContext: { en: 'Review your generated context packs', zh: '复习你生成的语境包' },
  searchCollections: { en: 'Search collections...', zh: '搜索集合...' },
  noPacks: { en: 'No packages found', zh: '未找到学习包' },
  startPackTip: { en: 'Start a translation session to generate your first study pack.', zh: '开始一次翻译会话以生成你的第一个学习包' },
  practiceArena: { en: 'Practice Arena', zh: '开始练习' },

  // ReviewArena
  selectScene: { en: 'Select a high-stakes scenario to battle-test your English skills.', zh: '选择一个高频场景来实战测试你的英语能力' },
  expertModule: { en: 'Expert Module', zh: '专家模块' },
  liveStatus: { en: 'LIVE', zh: '直播中' },
  roleplayProgress: { en: 'Scenario Evolution Active', zh: '场景演化激活中' },
  respondToAI: { en: 'Respond to AI counterpart...', zh: '回应AI对手...' },
  back: { en: 'Back', zh: '返回' },

  // Login
  signInGoogle: { en: 'Sign in with Google', zh: '使用 Google 登录' },
  continueAsGuest: { en: 'Continue as Guest', zh: '游客模式直接使用' },
  privacyGuaranteed: { en: 'Private AI • Secure Connection', zh: '私有化 AI • 安全连接' },

  // Actions
  confirmDelete: { en: 'Are you sure you want to delete this study pack?', zh: '你确定要删除这个学习包吗？' },
  packRemoved: { en: 'Pack removed.', zh: '学习包已删除。' },
  errorConnection: { en: 'Translation failed. Check connection.', zh: '翻译失败。请检查网络连接。' },
  errorArena: { en: 'AI arena disconnected.', zh: 'AI 竞技场已断开。' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('app-language');
    return (saved as Language) || 'zh';
  });

  useEffect(() => {
    localStorage.setItem('app-language', language);
  }, [language]);

  const t = (key: string) => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
