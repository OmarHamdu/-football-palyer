import GameWrapper from '../components/GameWrapper';

export const revalidate = 0; 

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 md:p-8 font-sans text-white overflow-x-hidden relative">
      
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[500px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="z-10 w-full flex justify-center">
        <GameWrapper />
      </div>

    </main>
  );
}