import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { 
  BookOpen, 
  Clock, 
  Trash2, 
  Zap, 
  Search,
  Tag,
  ArrowRight
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';

interface StudyPack {
  id: string;
  title: string;
  scene: string;
  keywords: string[];
  createdAt: any;
  conversationId: string;
}

export default function StudyLibrary() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [packs, setPacks] = useState<StudyPack[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user) return;
    
    const q = query(
      collection(db, 'studyPacks'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as StudyPack[];
      
      // Local sort by date (desc) since we might lack index for multiple orderings
      data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      
      setPacks(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'studyPacks');
    });

    return unsubscribe;
  }, [user]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(t('confirmDelete'))) return;
    
    try {
      await deleteDoc(doc(db, 'studyPacks', id));
      toast.success(t('packRemoved'));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `studyPacks/${id}`);
    }
  };

  const filteredPacks = packs.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.scene.toLowerCase().includes(search.toLowerCase()) ||
    p.keywords.some(k => k.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col gap-10">
        <header className="flex flex-col gap-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">{t('learningPackages')}</h2>
            <p className="text-slate-500 text-sm mt-1">{t('reviewContext')}</p>
          </div>
          
          <div className="relative group w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
            <input 
              type="text" 
              placeholder={t('searchCollections')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none shadow-sm"
            />
          </div>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 gap-6">
            {[1, 2].map(i => (
              <div key={i} className="h-56 bg-white border border-slate-100 animate-pulse rounded-[2.5rem]" />
            ))}
          </div>
        ) : filteredPacks.length === 0 ? (
          <div className="py-24 text-center bg-white border border-slate-200 rounded-[2.5rem] shadow-sm">
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">{t('noPacks')}</h3>
            <p className="text-slate-500 text-sm max-w-xs mx-auto mt-2">{t('startPackTip')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredPacks.map((pack) => (
              <motion.div
                key={pack.id}
                layoutId={pack.id}
                className="group relative bg-white border border-slate-200 rounded-[2.5rem] p-8 hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/5 transition-all cursor-pointer"
                whileHover={{ y: -6 }}
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center group-hover:bg-indigo-50 group-hover:border-indigo-100 transition-colors">
                    <Zap className="w-6 h-6 text-indigo-600" />
                  </div>
                  <button 
                    onClick={(e) => handleDelete(pack.id, e)}
                    className="p-2 text-slate-300 hover:text-red-500 transition-colors opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-xl font-bold mb-1 text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">{pack.title}</h3>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-6 uppercase tracking-[0.2em] font-bold">
                  <Tag className="w-3 h-3" />
                  {pack.scene}
                </div>

                <div className="flex flex-wrap gap-2 mb-8">
                  {pack.keywords.map((k, idx) => (
                    <span key={idx} className="px-3 py-1.5 bg-slate-100 text-[10px] font-bold text-slate-500 rounded-lg group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
                      {k}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    <Clock className="w-3 h-3" />
                    {pack.createdAt ? format(pack.createdAt.toDate(), 'MMM d, yyyy') : 'Recent'}
                  </div>
                  <div className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-600 flex items-center gap-1 group-hover:gap-3 transition-all">
                    {t('practiceArena')} <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
