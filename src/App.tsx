import { useState, useEffect } from 'react';
import MusicPlayer from './components/MusicPlayer';
import SnakeGame from './components/SnakeGame';
import { Gamepad2, Trophy } from 'lucide-react';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem('snakeHighScore');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  const handleScoreChange = (newScore: number) => {
    setScore(newScore);
    if (newScore > highScore) {
      setHighScore(newScore);
      localStorage.setItem('snakeHighScore', newScore.toString());
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans overflow-x-hidden">
      {/* Background ambient light */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[20%] left-[20%] w-[40vw] h-[40vw] bg-cyan-900/20 blur-[120px] rounded-full mix-blend-screen"></div>
        <div className="absolute bottom-[20%] right-[20%] w-[40vw] h-[40vw] bg-pink-900/20 blur-[120px] rounded-full mix-blend-screen"></div>
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 p-6 flex justify-between items-center z-10 backdrop-blur-md border-b border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-900 rounded-lg border border-slate-700 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
            <Gamepad2 className="w-6 h-6 text-cyan-400" />
          </div>
          <h1 className="text-xl font-bold tracking-widest uppercase">
            Synth<span className="text-cyan-400">Snake</span>
          </h1>
        </div>

        {/* Score Board */}
        <div className="flex gap-6">
          <div className="flex flex-col items-end">
            <span className="text-xs uppercase tracking-widest text-slate-500 font-bold">Score</span>
            <span className="text-2xl font-mono font-black text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">
              {score.toString().padStart(4, '0')}
            </span>
          </div>
          <div className="w-px h-10 bg-slate-800"></div>
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1">
              <Trophy className="w-3 h-3 text-pink-500" />
              <span className="text-xs uppercase tracking-widest text-pink-500/80 font-bold">High</span>
            </div>
            <span className="text-2xl font-mono font-black text-pink-400 drop-shadow-[0_0_8px_rgba(236,72,153,0.5)]">
              {highScore.toString().padStart(4, '0')}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24 p-6 pt-32 pb-24 relative z-0">
        <div className="w-full max-w-[400px]">
           <SnakeGame onScoreChange={handleScoreChange} />
        </div>
        
        <div className="w-full max-w-[320px] lg:-mt-12">
           <MusicPlayer />
        </div>
      </main>

      {/* Footer Details */}
      <footer className="fixed bottom-0 left-0 right-0 p-4 text-center z-10">
        <div className="p-3">
          <p className="text-xs font-mono text-slate-600 uppercase tracking-widest">
            // OPERATING FREQUENCY OPTIMAL
          </p>
        </div>
      </footer>
    </div>
  );
}
