import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Send, 
  RefreshCw, 
  MessageCircle,
  Quote,
  CheckCircle2,
  Trophy,
  ArrowLeft
} from 'lucide-react';
import { generateArenaResponse } from '../services/gemini';
import { useLanguage } from '../hooks/useLanguage';
import { cn } from '../lib/utils';
import { toast } from 'react-hot-toast';

interface ArenaMessage {
  role: 'user' | 'ai';
  text: string;
}

export default function ReviewArena() {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<ArenaMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [scene, setScene] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scenes = [
    { id: 'business', label: 'Tech Meeting', prompt: 'a business meeting about a new product launch' },
    { id: 'travel', label: 'Airport Check-in', prompt: 'a customer at a busy airport check-in counter' },
    { id: 'dining', label: 'Restaurant', prompt: 'ordering food at a Michelin star restaurant' },
    { id: 'social', label: 'Party', prompt: 'making small talk at a networking party' },
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const startSession = (selectedScene: string) => {
    setScene(selectedScene);
    const welcomeMsg = `Welcome to the ${selectedScene} simulation. I am your counterpart. Let's practice! How can I help you today?`;
    setMessages([{ role: 'ai', text: welcomeMsg }]);
  };

  const handleSend = async () => {
    if (!inputText.trim() || isTyping) return;
    
    const userMsg = { role: 'user', text: inputText } as const;
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);
    
    try {
      const response = await generateArenaResponse(messages, inputText, scene || 'General');
      const aiMsg = { role: 'ai', text: response } as const;
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      toast.error(t('errorArena'));
    } finally {
      setIsTyping(false);
    }
  };

  if (!scene) {
    return (
      <div className="max-w-4xl mx-auto py-6">
        <div className="text-center mb-10">
          <div className="inline-flex p-4 bg-white border border-slate-200 rounded-2xl mb-6 shadow-sm">
             <Trophy className="w-8 h-8 text-indigo-600" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight mb-3 text-slate-900">{t('review')}</h2>
          <p className="text-slate-500 max-w-sm mx-auto text-sm">{t('selectScene')}</p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {scenes.map((s) => (
            <motion.button
              key={s.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => startSession(s.label)}
              className="bg-white border border-slate-200 p-8 rounded-[2.5rem] text-left group shadow-sm hover:border-indigo-500 transition-all"
            >
              <div className="flex justify-between items-start mb-6">
                 <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                    <Sparkles className="w-6 h-6 text-indigo-600" />
                 </div>
                 <div className="text-[9px] uppercase tracking-[0.2em] font-bold text-slate-400">{t('expertModule')}</div>
              </div>
              <h3 className="text-xl font-bold mb-2 text-slate-900 group-hover:text-indigo-600 transition-colors">{s.label}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{s.prompt}</p>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[70vh] bg-white border border-slate-200 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
      {/* Arena Header */}
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setScene(null)}
            className="p-2 hover:bg-slate-50 rounded-xl transition-colors border border-slate-100"
          >
            <ArrowLeft className="w-4 h-4 text-slate-600" />
          </button>
          <div>
            <h3 className="text-sm font-bold text-slate-900">{scene} <span className="text-indigo-600 ml-2 text-[10px] font-medium animate-pulse">● {t('liveStatus')}</span></h3>
            <p className="text-[9px] text-slate-400 uppercase tracking-[0.2em] font-bold mt-0.5">{t('roleplayProgress')}</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 scrollbar-none"
      >
        <AnimatePresence initial={false}>
          {messages.map((m, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                "flex gap-4 max-w-[85%]",
                m.role === 'user' ? "ml-auto flex-row-reverse" : ""
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg",
                m.role === 'ai' ? "bg-indigo-600 text-white shadow-indigo-100" : "bg-slate-900 text-white"
              )}>
                {m.role === 'ai' ? <Sparkles className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
              </div>
              <div className={cn(
                "p-4 rounded-2xl text-xs leading-relaxed shadow-sm",
                m.role === 'ai' 
                  ? "bg-slate-50 border border-slate-100 text-slate-700 rounded-tl-none" 
                  : "bg-indigo-600 text-white rounded-tr-none shadow-indigo-100"
              )}>
                {m.text.includes('[') ? (
                  <div>
                    <p className="mb-2">{m.text.split('[')[0]}</p>
                    <div className="bg-white/50 border border-indigo-100 p-3 rounded-xl text-indigo-700 italic flex gap-3 shadow-inner">
                       <Quote className="w-3 h-3 shrink-0 mt-1 opacity-40 text-indigo-600" />
                       <span className="text-[11px] font-medium">{m.text.split('[')[1].split(']')[0]}</span>
                    </div>
                  </div>
                ) : <p className="font-medium">{m.text}</p>}
              </div>
            </motion.div>
          ))}
          {isTyping && (
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="flex gap-4"
             >
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center animate-pulse">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl rounded-tl-none border border-slate-100 flex items-center justify-center min-w-[60px]">
                   <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-indigo-200 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce delay-75" />
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-150" />
                   </div>
                </div>
             </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Arena Input */}
      <div className="p-6 bg-slate-50/50 border-t border-slate-100">
        <div className="flex items-center gap-3 bg-white rounded-2xl p-2.5 pl-5 border border-slate-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10 transition-all shadow-sm">
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={t('respondToAI')}
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium text-slate-700 placeholder:text-slate-400"
          />
          <button 
            onClick={handleSend}
            disabled={!inputText.trim() || isTyping}
            className="p-3 bg-indigo-600 rounded-full text-white hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100 flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function UserIcon(props: any) {
  return (
    <svg 
      {...props} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}
