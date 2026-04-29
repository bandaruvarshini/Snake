import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music } from 'lucide-react';

const AI_SONGS = [
  {
    id: 1,
    title: "Synthwave Dreams",
    artist: "AI Gen Alpha",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "from-cyan-500 to-blue-600"
  },
  {
    id: 2,
    title: "Neon Pulse",
    artist: "AI Gen Beta",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    color: "from-pink-500 to-rose-600"
  },
  {
    id: 3,
    title: "Cybernetic Groove",
    artist: "AI Gen Gamma",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    color: "from-purple-500 to-indigo-600"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const currentTrack = AI_SONGS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log("Audio play failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = useCallback(() => {
    setCurrentTrackIndex((prev) => (prev + 1) % AI_SONGS.length);
    setIsPlaying(true);
  }, []);

  const prevTrack = useCallback(() => {
    setCurrentTrackIndex((prev) => (prev - 1 + AI_SONGS.length) % AI_SONGS.length);
    setIsPlaying(true);
  }, []);

  return (
    <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-6 shadow-[0_0_30px_rgba(30,58,138,0.2)] relative overflow-hidden backdrop-blur-xl">
      {/* Decorative neon glow */}
      <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${currentTrack.color} rounded-full blur-[60px] opacity-20 transition-all duration-1000`}></div>
      <div className={`absolute -bottom-10 -left-10 w-32 h-32 bg-gradient-to-br ${currentTrack.color} rounded-full blur-[60px] opacity-20 transition-all duration-1000 delay-500`}></div>

      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center border border-slate-700 shadow-inner">
            <Music className={`w-6 h-6 ${isPlaying ? 'text-pink-400 animate-pulse' : 'text-slate-500'}`} />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 uppercase tracking-wider text-sm">{currentTrack.title}</h3>
            <p className="text-slate-400 text-xs tracking-wide">{currentTrack.artist}</p>
          </div>
        </div>

        <audio 
          ref={audioRef} 
          src={currentTrack.url} 
          onEnded={nextTrack}
          loop={false}
        />

        <div className="space-y-4">
          {/* Progress bar dummy */}
          <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className={`h-full bg-gradient-to-r ${currentTrack.color} w-2/3 ${isPlaying ? 'animate-pulse' : ''}`}></div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button 
              onClick={prevTrack}
              className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded-full transition-all"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            <button 
              onClick={togglePlay}
              className={`p-4 rounded-full transition-all shadow-[0_0_15px_rgba(0,0,0,0.5)] ${
                isPlaying 
                  ? 'bg-slate-800 text-pink-400 border border-pink-500/30' 
                  : 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white hover:scale-105'
              }`}
            >
              {isPlaying ? <Pause className="w-6 h-6" fill="currentColor" /> : <Play fill="currentColor" className="w-6 h-6 ml-1" />}
            </button>
            <button 
              onClick={nextTrack}
              className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded-full transition-all"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
