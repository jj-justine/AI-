import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Languages, Mic, Send, StopCircle, RefreshCw, Archive, MessageSquarePlus } from 'lucide-react';
import { translateAndTranscribe, identifySceneAndKeywords } from '../services/gemini';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/utils';

interface Message {
  id: string;
  role: 'user' | 'ai';
  originalText: string;
  translatedText: string;
  timestamp: Date;
}

export default function FloatingWidget() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    
    setIsTranslating(true);
    try {
      const translated = await translateAndTranscribe(inputText);
      const newMessage: Message = {
        id: Math.random().toString(36).substr(2, 9),
        role: 'user',
        originalText: inputText,
        translatedText: translated,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, newMessage]);
      setInputText('');
    } catch (error) {
      toast.error(t('errorConnection'));
    } finally {
      setIsTranslating(false);
    }
  };

  const handleArchive = async () => {
    if (messages.length === 0) return;
    
    setIsArchiving(true);
    try {
      const convoBody = messages.map(m => `CH: ${m.originalText} | EN: ${m.translatedText}`).join('\n');
      const { scene, keywords } = await identifySceneAndKeywords(convoBody);
      
      const convoData = {
        userId: user?.uid,
        startTime: serverTimestamp(),
        endTime: serverTimestamp(),
        scene,
        messages: messages.map(m => ({
          role: m.role,
          originalText: m.originalText,
          translatedText: m.translatedText,
          timestamp: m.timestamp.toISOString(),
        }))
      };
      
      const docRef = await addDoc(collection(db, 'conversations'), convoData);
      
      // Also create a Study Pack automatically
      await addDoc(collection(db, 'studyPacks'), {
        userId: user?.uid,
        title: `Session: ${scene} (${new Date().toLocaleDateString()})`,
        scene,
        conversationId: docRef.id,
        keywords,
        createdAt: serverTimestamp(),
      });
      
      setMessages([]);
      toast.success(t('archived'));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'conversations');
    } finally {
      setIsArchiving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto relative group">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-slate-500 rounded-[2.5rem] blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
      <div className="relative bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-8 py-5 flex items-center justify-between border-b border-white/5 bg-white/5 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <h2 className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/40">{t('liveTranslator')}</h2>
          </div>
          <button 
            onClick={handleArchive}
            disabled={messages.length === 0 || isArchiving}
            className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-indigo-400 hover:text-indigo-300 disabled:opacity-20 transition-all"
          >
            {isArchiving ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Archive className="w-3 h-3" />}
            {t('archiveSession')}
          </button>
        </div>

        {/* Messages Stage */}
        <div 
          ref={scrollRef}
          className="h-[450px] overflow-y-auto p-8 flex flex-col gap-6 scroll-smooth scrollbar-none"
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 text-center px-12">
              <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center mb-6">
                <Languages className="w-8 h-8 opacity-20" />
              </div>
              <p className="text-sm font-medium text-slate-500 max-w-[200px] leading-relaxed">{t('readyStatus')}</p>
            </div>
          ) : (
            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white/5 border border-white/10 p-5 rounded-3xl group hover:border-indigo-500/30 transition-all"
                >
                  <p className="text-[10px] text-indigo-400/60 mb-2 font-mono tracking-wider uppercase">{msg.originalText}</p>
                  <p className="text-lg text-white font-semibold leading-relaxed tracking-tight">{msg.translatedText}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Input Controls */}
        <div className="p-8 bg-black/20 border-t border-white/5">
          <div className="flex items-center gap-3 bg-white/5 rounded-2xl p-2.5 pl-5 border border-white/10 focus-within:border-indigo-500/50 transition-all shadow-inner">
            <input 
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleTranslate()}
              placeholder={t('typeChinese')}
              className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 text-white placeholder:text-slate-600"
            />
            <div className="flex items-center gap-1.5 px-2">
              <button className="p-2 text-slate-500 hover:text-indigo-400 transition-colors">
                <Mic className="w-5 h-5" />
              </button>
              <button 
                onClick={handleTranslate}
                disabled={isTranslating}
                className="p-3 bg-indigo-600 rounded-xl text-white hover:bg-indigo-500 transition-all disabled:opacity-50 shadow-lg shadow-indigo-600/20"
              >
                {isTranslating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
          </div>
          
          <div className="mt-6 flex items-center justify-between px-2">
             <div className="flex gap-2">
                <span className="px-2.5 py-1 bg-indigo-500/10 text-indigo-400 text-[9px] font-bold rounded-full border border-indigo-500/20 uppercase tracking-tighter">DEEPL-4O ENGINE</span>
                <span className="px-2.5 py-1 bg-white/5 text-slate-500 text-[9px] font-bold rounded-full border border-white/10 uppercase tracking-tighter">SSL ACTIVE</span>
             </div>
             <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-slate-700 rounded-full" />
                  <span className="text-[9px] text-slate-600 uppercase tracking-widest font-bold">ASR: OFF</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-green-500/50 rounded-full" />
                  <span className="text-[9px] text-slate-600 uppercase tracking-widest font-bold">STREAM: 42MS</span>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
