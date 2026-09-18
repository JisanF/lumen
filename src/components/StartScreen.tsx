import { useEffect, useRef, useState } from 'react';
import { Play, Trophy, Sparkles } from 'lucide-react';
import { sounds } from '@/lib/sound';

interface StartScreenProps {
  onStart: () => void;
  highScore: number;
  onShowLeaderboard: () => void;
}

export function StartScreen({ onStart, highScore, onShowLeaderboard }: StartScreenProps) {
  const [showHelp, setShowHelp] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    let raf = 0;
    let t = 0;
    const animate = () => {
      t += 0.02;
      if (el) {
        el.style.textShadow = `0 0 ${20 + Math.sin(t) * 10}px rgba(255, 220, 80, 0.6), 0 0 ${40 + Math.sin(t) * 15}px rgba(255, 200, 50, 0.3)`;
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center z-20 px-6">
      {/* Floating firefly decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 53) % 100}%`,
              width: `${4 + (i % 3) * 2}px`,
              height: `${4 + (i % 3) * 2}px`,
              background: 'rgba(255, 240, 120, 0.8)',
              boxShadow: '0 0 12px rgba(255, 220, 80, 0.8)',
              animation: `firefly-float ${4 + (i % 4)}s ease-in-out infinite`,
              animationDelay: `${i * 0.5}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center">
        <h1
          ref={titleRef}
          className="text-6xl sm:text-7xl font-bold text-amber-100 mb-2 tracking-tight"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Lumen
        </h1>
        <p className="text-amber-200/60 text-sm sm:text-base mb-8 tracking-widest uppercase">
          A Firefly's Journey
        </p>

        {highScore > 0 && (
          <div className="mb-6 text-amber-300/80 text-sm">
            Best Score: <span className="font-bold text-amber-200">{highScore.toLocaleString()}</span>
          </div>
        )}

        <div className="flex flex-col items-center gap-3">
          <button
            onClick={() => {
              sounds.click();
              onStart();
            }}
            className="group relative px-10 py-4 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-900 font-bold text-lg shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 hover:scale-105 transition-all duration-300"
          >
            <Play className="inline mr-2" size={20} fill="currentColor" />
            Play
          </button>

          <button
            onClick={() => {
              sounds.click();
              onShowLeaderboard();
            }}
            className="px-8 py-3 rounded-full bg-white/5 border border-amber-400/30 text-amber-200 hover:bg-amber-400/10 hover:border-amber-400/50 transition-all duration-300"
          >
            <Trophy className="inline mr-2" size={18} />
            Leaderboard
          </button>

          <button
            onClick={() => {
              sounds.click();
              setShowHelp(!showHelp);
            }}
            className="text-amber-200/40 hover:text-amber-200/70 text-sm mt-2 transition-colors"
          >
            <Sparkles className="inline mr-1" size={14} />
            How to Play
          </button>
        </div>

        {showHelp && (
          <div className="mt-6 max-w-sm mx-auto bg-black/40 backdrop-blur-sm rounded-2xl p-5 border border-amber-400/20 text-left text-amber-100/80 text-sm space-y-2 animate-fade-in">
            <p>• Tap, click, or hold anywhere to make your firefly fly upward.</p>
            <p>• Release to let gravity pull it down.</p>
            <p>• Collect glowing light orbs to score points.</p>
            <p>• Avoid thorns, spikes, and spider webs.</p>
            <p>• The further you fly, the faster it gets!</p>
          </div>
        )}
      </div>
    </div>
  );
}
