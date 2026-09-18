import { Trophy, X } from 'lucide-react';
import { sounds } from '@/lib/sound';
import type { LeaderboardEntry } from '@/lib/supabase';

interface LeaderboardScreenProps {
  leaderboard: LeaderboardEntry[];
  onBack: () => void;
  loading: boolean;
}

export function LeaderboardScreen({ leaderboard, onBack, loading }: LeaderboardScreenProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center z-20 px-6 bg-black/70 backdrop-blur-md">
      <div className="relative z-10 max-w-md w-full">
        <div className="text-center mb-6">
          <Trophy className="inline mb-2 text-amber-400" size={36} />
          <h2 className="text-3xl font-bold text-amber-200" style={{ fontFamily: 'Georgia, serif' }}>
            Leaderboard
          </h2>
        </div>

        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-5 border border-amber-400/20 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="text-center text-amber-200/50 py-8">Loading...</div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center text-amber-200/50 py-8">
              No scores yet. Be the first!
            </div>
          ) : (
            <div className="space-y-1">
              {leaderboard.map((entry, i) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-xl transition-colors ${
                    i === 0
                      ? 'bg-amber-400/15 border border-amber-400/30'
                      : i < 3
                      ? 'bg-white/5'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 text-center font-bold text-sm ${
                        i === 0
                          ? 'text-amber-300'
                          : i === 1
                          ? 'text-slate-300'
                          : i === 2
                          ? 'text-orange-300'
                          : 'text-amber-200/40'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-amber-100 text-sm font-semibold truncate">
                        {entry.player_name}
                      </div>
                      <div className="text-amber-200/40 text-xs">
                        Lv {entry.level} · {entry.orbs_collected} orbs
                      </div>
                    </div>
                  </div>
                  <span className="text-amber-200 font-mono text-sm font-bold ml-2">
                    {entry.score.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => {
            sounds.click();
            onBack();
          }}
          className="mt-6 mx-auto block px-8 py-3 rounded-full bg-white/5 border border-amber-400/30 text-amber-200 hover:bg-amber-400/10 transition-all"
        >
          <X className="inline mr-2" size={18} />
          Close
        </button>
      </div>
    </div>
  );
}
