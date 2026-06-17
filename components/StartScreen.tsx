'use client';

import { useState } from 'react';

type Difficulty = 'easy' | 'medium' | 'hard';
type Category = 'active' | 'retired';

interface StartScreenProps {
  onStart: (playerName: string, difficulty: Difficulty, category: Category) => void;
  isLoading: boolean;
}

export default function StartScreen({ onStart, isLoading }: StartScreenProps) {
  const [playerName, setPlayerName] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [category, setCategory] = useState<Category>('active');

  return (
    <div className="w-full max-w-3xl mt-4 flex flex-col items-center animate-in fade-in zoom-in duration-500">
      
      <h2 className="text-3xl md:text-5xl font-extrabold text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.6)] mb-4 text-center tracking-wide">
        تخمين اللاعب من المسيرة
      </h2>
      <p className="text-slate-400 mb-8 text-center text-sm md:text-base">
        اختبر معلوماتك الكروية! 🏟️ خمن اسم اللاعب بناءً على أندية مسيرته الاحترافية
      </p>

      <div className="w-full mb-8 flex justify-center gap-4">
        <button
          onClick={() => setCategory('active')}
          className={`flex-1 py-4 rounded-xl border-2 font-bold text-lg transition-all ${
            category === 'active'
              ? 'border-emerald-400 bg-emerald-400/10 text-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.2)]'
              : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-600'
          }`}
        >
          ⚽ اللاعبين الحاليين
        </button>
        <button
          onClick={() => setCategory('retired')}
          className={`flex-1 py-4 rounded-xl border-2 font-bold text-lg transition-all ${
            category === 'retired'
              ? 'border-amber-400 bg-amber-400/10 text-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.2)]'
              : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-600'
          }`}
        >
          👑 الأساطير (معتزلين)
        </button>
      </div>

      <div className="w-full mb-8 relative">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-slate-700/50"></div>
        </div>
        <div className="relative flex justify-center">
          <span className="px-4 bg-slate-950 text-slate-400 text-sm">اختر مستوى الصعوبة</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full mb-10">
        <button
          onClick={() => setDifficulty('easy')}
          className={`flex flex-col items-center p-6 rounded-2xl border-2 transition-all ${
            difficulty === 'easy'
              ? 'border-cyan-400 bg-cyan-400/10 shadow-[0_0_20px_rgba(34,211,238,0.2)]'
              : 'border-slate-800 bg-slate-900/50 hover:border-slate-600'
          }`}
        >
          <span className="text-cyan-400 text-2xl mb-2">⚡</span>
          <h3 className="text-white font-bold text-lg mb-1">سهل</h3>
          <p className="text-slate-400 text-xs text-center">ناديين مكشوفين في البداية</p>
        </button>

        <button
          onClick={() => setDifficulty('medium')}
          className={`flex flex-col items-center p-6 rounded-2xl border-2 transition-all ${
            difficulty === 'medium'
              ? 'border-emerald-400 bg-emerald-400/10 shadow-[0_0_20px_rgba(52,211,153,0.2)]'
              : 'border-slate-800 bg-slate-900/50 hover:border-slate-600'
          }`}
        >
          <span className="text-emerald-400 text-2xl mb-2">🎯</span>
          <h3 className="text-white font-bold text-lg mb-1">متوسط</h3>
          <p className="text-slate-400 text-xs text-center">نادي واحد مكشوف في البداية</p>
        </button>

        <button
          onClick={() => setDifficulty('hard')}
          className={`flex flex-col items-center p-6 rounded-2xl border-2 transition-all ${
            difficulty === 'hard'
              ? 'border-red-500 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.2)]'
              : 'border-slate-800 bg-slate-900/50 hover:border-slate-600'
          }`}
        >
          <span className="text-red-500 text-2xl mb-2">🔥</span>
          <h3 className="text-white font-bold text-lg mb-1">صعب</h3>
          <p className="text-slate-400 text-xs text-center">كل الأندية مخفية تماماً</p>
        </button>
      </div>

      <div className="w-full max-w-md flex flex-col gap-4">
        <input
          type="text"
          placeholder="...اسمك (اختياري)"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          dir="rtl"
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-4 text-white text-center focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder:text-slate-500"
        />
        
        <button
          onClick={() => onStart(playerName || 'لاعب مجهول', difficulty, category)}
          disabled={isLoading}
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-lg px-6 py-4 rounded-xl shadow-[0_0_20px_rgba(52,211,153,0.3)] hover:shadow-[0_0_30px_rgba(52,211,153,0.5)] transition-all flex justify-center items-center gap-2 disabled:opacity-50"
        >
          {isLoading ? (
            <span className="animate-pulse">جاري تجهيز التحدي... ⏳</span>
          ) : (
            <>
              <span>ابدأ اللعب</span>
              <span className="text-xl">🚀</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}