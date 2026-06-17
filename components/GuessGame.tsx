'use client';

import { useState } from 'react';
import { getRandomPlayer, searchPlayers } from '../lib/api';

type Difficulty = 'easy' | 'medium' | 'hard';

interface GuessGameProps {
  initialPlayer: any;
  playerName: string;
  difficulty: Difficulty;
  isRetired: boolean;
}

export default function GuessGame({ initialPlayer, playerName, difficulty, isRetired }: GuessGameProps) {
  const [player, setPlayer] = useState(initialPlayer);
  const [guess, setGuess] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong' | 'skipped'>('idle');
  const [loadingNext, setLoadingNext] = useState(false);
  
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [questionNumber, setQuestionNumber] = useState(1);
  
  const initialRevealed = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 1 : 0;
  const [revealedCount, setRevealedCount] = useState(initialRevealed);
  const [revealedFirstLetter, setRevealedFirstLetter] = useState(false);

  // دالة التنظيف الاحترافية لكل الدوريات
  const simplifyClubName = (name: string) => {
    if (!name) return '';
    
    if (name.includes('Internazionale Milano')) return 'Inter Milan';
    if (name.includes('Paris Saint-Germain')) return 'PSG';
    
    let cleanName = name
      .replace(/Football Club/gi, '')
      .replace(/Association Football Club/gi, '')
      .replace(/S\.p\.A\./gi, '')
      .replace(/S\.r\.l\./gi, '')
      .replace(/Associazione Calcio/gi, 'AC')
      .replace(/Fußball-Club/gi, 'FC')
      .replace(/Turn- und Sportgemeinschaft 1899/gi, 'TSG')
      .replace(/Fußball-Spielbetriebs/gi, '')
      .replace(/von 1910/gi, '')
      .replace(/1\.FC/gi, 'FC')
      .replace(/1\. FSV/gi, 'FSV');

    cleanName = cleanName
      .replace(/ FC$/i, '')
      .replace(/ AFC$/i, '')
      .replace(/ CF$/i, '')
      .trim();
      
    return cleanName;
  };

  // دالة الفلترة السحرية لمنع تكرار الأندية تماماً وضمان مسار فريد للمسيرة
  const getCleanTimeline = (transfers: any) => {
    if (!transfers) return [];
    const clubs: string[] = [];
    const ignoreList = ['بداية المسيرة / نادي محلي', 'اعتزال / بدون نادٍ'];

    transfers.forEach((t: any) => {
      const fromClean = simplifyClubName(t.fromClubName);
      const toClean = simplifyClubName(t.toClubName);

      if (fromClean && !ignoreList.includes(t.fromClubName)) {
        clubs.push(fromClean);
      }
      if (toClean && !ignoreList.includes(t.toClubName)) {
        clubs.push(toClean);
      }
    });
    
    // استخدام Set يضمن عدم تكرار أي نادي مرتين في القائمة المعروضة
    return Array.from(new Set(clubs));
  };

  const timelineClubs = getCleanTimeline(player?.transfers);

  const translatePosition = (pos: string) => {
    if (!pos) return 'غير معروف';
    const p = pos.toLowerCase();
    if (p.includes('attack') || p.includes('forward') || p.includes('winger')) return 'مهاجم';
    if (p.includes('midfield')) return 'خط وسط';
    if (p.includes('defend') || p.includes('back')) return 'مدافع';
    if (p.includes('goalkeeper')) return 'حارس مرمى';
    return pos;
  };

  const handleInputChange = async (val: string) => {
    setGuess(val);
    setStatus('idle');
    if (val.length >= 2) {
      const results = await searchPlayers(val);
      setSuggestions(results);
    } else {
      setSuggestions([]);
    }
  };

  const handleSelectSuggestion = (selectedName: string) => {
    setGuess(selectedName);
    setSuggestions([]);
    
    if (selectedName.toLowerCase() === player.name.toLowerCase()) {
      setStatus('correct');
      setScore(prev => prev + (difficulty === 'hard' ? 20 : difficulty === 'medium' ? 10 : 5));
      setStreak(prev => prev + 1);
      setRevealedCount(timelineClubs.length);
    } else {
      setStatus('wrong');
      setStreak(0);
      setTimeout(() => setStatus('idle'), 2000);
    }
  };

  // لوجيك التخطي وإظهار اللاعب كود واجهة مستخدم احترافي
  const handleSkipPlayer = () => {
    setStatus('skipped');
    setStreak(0);
    setRevealedCount(timelineClubs.length); // نفتح كل الأندية المقفولة عشان اليوزر يشوف المسيرة كاملة
  };

  const handleNextPlayer = async () => {
    setLoadingNext(true);
    try {
      const nextPlayer = await getRandomPlayer(difficulty, isRetired);
      setPlayer(nextPlayer);
      setGuess('');
      setSuggestions([]);
      setStatus('idle');
      setQuestionNumber(prev => prev + 1);
      setRevealedCount(initialRevealed);
      setRevealedFirstLetter(false);
    } catch (error) {
      console.error("Error fetching next player", error);
    }
    setLoadingNext(false);
  };

  const revealNextClub = () => {
    if (revealedCount < timelineClubs.length) {
      setRevealedCount(prev => prev + 1);
    }
  };

  if (!player) return <div className="text-emerald-400 animate-pulse mt-10 text-center">جاري التجهيز...</div>;

  return (
    <div className="w-full max-w-3xl mt-4 animate-in slide-in-from-bottom-8 duration-500">
      
      {/* شريط الإحصائيات */}
      <div className="grid grid-cols-3 gap-2 md:gap-4 mb-6">
        <div className="bg-slate-900/80 border border-amber-500/30 rounded-xl p-3 md:p-4 flex flex-col items-center shadow-[0_0_15px_rgba(245,158,11,0.1)]">
          <span className="text-amber-500 text-lg md:text-2xl mb-1">🏆</span>
          <span className="text-white font-bold text-lg md:text-xl">{score}</span>
          <span className="text-slate-400 text-xs">النقاط</span>
        </div>
        <div className="bg-slate-900/80 border border-orange-500/30 rounded-xl p-3 md:p-4 flex flex-col items-center shadow-[0_0_15px_rgba(249,115,22,0.1)]">
          <span className="text-orange-500 text-lg md:text-2xl mb-1">🔥</span>
          <span className="text-white font-bold text-lg md:text-xl">{streak}</span>
          <span className="text-slate-400 text-xs">سلسلة</span>
        </div>
        <div className="bg-slate-900/80 border border-cyan-500/30 rounded-xl p-3 md:p-4 flex flex-col items-center shadow-[0_0_15px_rgba(34,211,238,0.1)]">
          <span className="text-cyan-400 text-lg md:text-2xl mb-1">🎯</span>
          <span className="text-white font-bold text-lg md:text-xl">{questionNumber}</span>
          <span className="text-slate-400 text-xs">السؤال</span>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 shadow-[0_0_20px_rgba(52,211,153,0.1)] relative overflow-visible">
        
        <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
          <div className="flex flex-col items-start gap-1">
            <span className="px-4 py-1 rounded-full bg-slate-800 text-emerald-400 border border-emerald-500/30 text-sm">
              {translatePosition(player.position)}
            </span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="px-4 py-1 rounded-full bg-slate-800 text-cyan-400 border border-cyan-500/30 text-sm">
              {player.nationality || 'غير معروف'}
            </span>
          </div>
        </div>

        {/* التايم لاين المقفول الفريد */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-6">
            <button 
              onClick={revealNextClub}
              disabled={revealedCount >= timelineClubs.length || status === 'correct' || status === 'skipped'}
              className="text-xs text-amber-400 hover:text-amber-300 disabled:opacity-50 transition-colors flex items-center gap-1 bg-amber-400/10 px-3 py-1.5 rounded-lg border border-amber-400/20"
            >
              <span>كشف نادي</span>
              <span>👁️</span>
            </button>
            <h3 className={`font-bold text-sm tracking-widest flex items-center gap-2 ${isRetired ? 'text-amber-400' : 'text-emerald-400'}`}>
              المسيرة الاحترافية {isRetired ? '👑' : '📈'}
            </h3>
          </div>
          
          {timelineClubs.length > 0 ? (
            <div className="flex flex-col items-center relative">
              <div className="absolute right-1/2 translate-x-1/2 top-0 bottom-0 w-0.5 bg-slate-800 z-0"></div>

              {timelineClubs.map((club, index) => {
                const isRevealed = index < revealedCount || status === 'correct' || status === 'skipped';
                return (
                  <div key={index} className="flex flex-col items-center w-full z-10 my-2">
                    <div className={`px-6 py-4 w-full max-w-sm rounded-xl border flex items-center justify-between shadow-sm transition-all duration-500 ${
                      isRevealed 
                        ? 'bg-slate-900 border-emerald-500/40 shadow-[0_0_15px_rgba(52,211,153,0.1)]' 
                        : 'bg-slate-900/50 border-slate-700/50'
                    }`}>
                      {isRevealed ? (
                        <span className="text-white font-medium text-center w-full">{club}</span>
                      ) : (
                        <div className="w-full flex justify-center text-slate-500">
                          <span className="text-xl">🔒</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-sm text-center">لا توجد أندية معروفة في مسيرة هذا اللاعب.</p>
          )}
        </div>

        {/* منطقة النتيجة / الإدخال / التخطي */}
        <div className="flex flex-col items-center gap-4 border-t border-white/10 pt-6">
          {status === 'correct' || status === 'skipped' ? (
            <div className="text-center animate-in zoom-in duration-300 w-full">
              <h2 className={`text-3xl font-extrabold mb-2 drop-shadow-[0_0_15px_rgba(52,211,153,0.8)] ${status === 'correct' ? 'text-emerald-400' : 'text-amber-500'}`}>
                {player.name}
              </h2>
              <p className="text-slate-300 mb-6 font-medium">
                {status === 'correct' ? `إجابة أسطورية يا ${playerName}! 👑` : 'تم التخطي! اسم اللاعب مكشوف فوق 👆'}
              </p>
              <button
                onClick={handleNextPlayer}
                disabled={loadingNext}
                className="w-full max-w-sm bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-6 py-4 rounded-xl shadow-[0_0_15px_rgba(34,211,238,0.4)] transition-all flex justify-center items-center gap-2 mx-auto"
              >
                {loadingNext ? 'جاري التجهيز...' : 'التحدي التالي ⏭️'}
              </button>
            </div>
          ) : (
            <div className="w-full flex flex-col gap-3 relative">
              <div className="w-full relative">
                <input
                  type="text"
                  placeholder="...اكتب اسم اللاعب للبحث"
                  value={guess}
                  onChange={(e) => handleInputChange(e.target.value)}
                  className={`w-full bg-slate-900 border rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-1 transition-all ${
                    status === 'wrong' ? 'border-red-500 ring-red-500' : 'border-slate-700 focus:border-emerald-500 focus:ring-emerald-500'
                  }`}
                  dir="ltr"
                />
                
                {suggestions.length > 0 && (
                  <ul className="absolute bottom-full left-0 w-full mb-2 bg-slate-800 border border-slate-600 rounded-xl shadow-2xl overflow-y-auto max-h-60 custom-scrollbar z-50">
                    {suggestions.map((sug) => (
                      <li 
                        key={sug.id}
                        onClick={() => handleSelectSuggestion(sug.name)}
                        className="px-4 py-3 hover:bg-slate-700 cursor-pointer text-white border-b border-slate-700/50 last:border-0 flex justify-between items-center transition-colors"
                      >
                        <span className="font-semibold">{sug.name}</span>
                        <span className="text-xs text-slate-400 bg-slate-900 px-2 py-1 rounded-md">{sug.nationality}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              
              <div className="flex justify-between items-center px-1 mt-2">
                {revealedFirstLetter ? (
                  <span className="text-cyan-400 text-sm font-bold bg-cyan-900/30 px-3 py-1 rounded-lg border border-cyan-500/20">
                    أول حرف: {player.name.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <button 
                    onClick={() => setRevealedFirstLetter(true)}
                    className="text-sm text-cyan-500 hover:text-cyan-400 transition-colors flex items-center gap-1"
                  >
                    <span>💡 تلميح: كشف أول حرف</span>
                  </button>
                )}
                
                <button
                  onClick={handleSkipPlayer}
                  className="text-sm text-slate-500 hover:text-red-400 transition-colors"
                >
                  تخطي اللاعب ⏭️
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}