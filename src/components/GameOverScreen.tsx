import { useState } from 'react';
import { RotateCcw, Trophy, Home } from 'lucide-react';
import { sounds } from '@/lib/sound';
import type { LeaderboardEntry } from '@/lib/supabase';

interface GameOverScreenProps {
  score: number;
  level: number;
  orbsCollected: number;
  highScore: number;
  isNewHighScore: boolean;
  onRestart: () => void;
  onHome: () => void;
  onSubmitScore: (name: string) => void;
  leaderboard: LeaderboardEntry[];
  scoreSubmitted: boolean;
}

export function GameOverScreen({
  score,
  level,
  orbsCollected,
  highScore,
  isNewHighScore,
  onRestart,
  onHome,
  onSubmitScore,
  leaderboard,
  scoreSubmitted,
}: GameOverScreenProps) {
  const [playerName, setPlayerName] = useState('');
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center z-20 px-6 bg-black/60 backdrop-blur-sm">
      <div className="relative z-10 text-center max-w-md w-full">
        <h2 className="text-4xl font-bold text-rose-300 mb-2" style={{ fontFamily: 'Georgia, serif' }}>
          {isNewHighScore ? 'New Best!' : 'Game Over'}
        </h2>

        {isNewHighScore && (
          <p className="text-amber-300 text-sm mb-4 animate-pulse">
            You set a new record!
          </p>
        )}

        {/* Score card */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 mb-4 border border-amber-400/20">
          <div className="text-5xl font-bold text-amber-200 mb-4">
            {score.toLocaleString()}
          </div>
          <div className="flex justify-center gap-6 text-sm">
            <div>
              <div className="text-amber-200/50 uppercase tracking-wide text-xs">Level</div>
              <div className="text-amber-100 font-bold text-lg">{level}</div>
            </div>
            <div className="w-px bg-amber-400/20" />
            <div>
              <div className="text-amber-200/50 uppercase tracking-wide text-xs">Orbs</div>
              <div className="text-amber-100 font-bold text-lg">{orbsCollected}</div>
            </div>
            <div className="w-px bg-amber-400/20" />
            <div>
              <div className="text-amber-200/50 uppercase tracking-wide text-xs">Best</div>
              <div className="text-amber-100 font-bold text-lg">{Math.max(highScore, score).toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Submit score */}
        {!scoreSubmitted && score > 0 ? (
          <div className="mb-4">
            <p className="text-amber-200/60 text-sm mb-2">Save your score to the leaderboard:</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value.slice(0, 16))}
                placeholder="Your name"
                className="flex-1 px-4 py-2 rounded-full bg-white/10 border border-amber-400/30 text-amber-100 placeholder-amber-200/30 focus:outline-none focus:border-amber-400/60 text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && playerName.trim()) {
                    sounds.click();
                    onSubmitScore(playerName.trim());
                  }
                }}
              />
              <button
                onClick={() => {
                  if (playerName.trim()) {
                    sounds.click();
                    onSubmitScore(playerName.trim());
                  }
                }}
                disabled={!playerName.trim()}
                className="px-5 py-2 rounded-full bg-amber-400 text-slate-900 font-bold text-sm disabled:opacity-40 hover:bg-amber-300 transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        ) : scoreSubmitted ? (
          <div className="mb-4 text-amber-300/80 text-sm">
            Score saved to leaderboard!
          </div>
        ) : null}

        {/* Leaderboard toggle */}
        {leaderboard.length > 0 && (
          <div className="mb-4">
            <button
              onClick={() => {
                sounds.click();
                setShowLeaderboard(!showLeaderboard);
              }}
              className="text-amber-200/60 hover:text-amber-200 text-sm transition-colors"
            >
              <Trophy className="inline mr-1" size={14} />
              {showLeaderboard ? 'Hide' : 'Show'} Leaderboard
            </button>

            {showLeaderboard && (
              <div className="mt-3 bg-black/40 rounded-xl p-4 border border-amber-400/20 max-h-48 overflow-y-auto text-left">
                {leaderboard.slice(0, 10).map((entry, i) => (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between py-1.5 text-sm ${
                      i === 0 ? 'text-amber-300 font-bold' : 'text-amber-100/70'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-5 text-amber-400/50">{i + 1}.</span>
                      {entry.player_name}
                    </span>
                    <span className="font-mono">{entry.score.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-center gap-3">
          <button
            onClick={() => {
              sounds.click();
              onRestart();
            }}
            className="px-8 py-3 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-900 font-bold shadow-lg shadow-amber-500/30 hover:scale-105 transition-all"
          >
            <RotateCcw className="inline mr-2" size={18} />
            Retry
          </button>
          <button
            onClick={() => {
              sounds.click();
              onHome();
            }}
            className="px-6 py-3 rounded-full bg-white/5 border border-amber-400/30 text-amber-200 hover:bg-amber-400/10 transition-all"
          >
            <Home className="inline mr-1" size={18} />
            Home
          </button>
        </div>
      </div>
    </div>
  );
}
