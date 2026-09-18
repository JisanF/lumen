interface HUDProps {
  score: number;
  level: number;
  orbsCollected: number;
}

export function HUD({ score, level, orbsCollected }: HUDProps) {
  return (
    <div className="absolute top-0 left-0 right-0 z-10 p-4 pointer-events-none">
      <div className="flex justify-between items-start">
        {/* Score */}
        <div className="bg-black/30 backdrop-blur-sm rounded-2xl px-4 py-2 border border-amber-400/20">
          <div className="text-amber-200/50 text-[10px] uppercase tracking-widest">Score</div>
          <div className="text-amber-100 font-bold text-xl font-mono leading-none">
            {score.toLocaleString()}
          </div>
        </div>

        {/* Level + Orbs */}
        <div className="flex gap-2">
          <div className="bg-black/30 backdrop-blur-sm rounded-2xl px-3 py-2 border border-amber-400/20 text-center">
            <div className="text-amber-200/50 text-[10px] uppercase tracking-widest">Level</div>
            <div className="text-amber-100 font-bold text-lg leading-none">{level}</div>
          </div>
          <div className="bg-black/30 backdrop-blur-sm rounded-2xl px-3 py-2 border border-amber-400/20 text-center">
            <div className="text-amber-200/50 text-[10px] uppercase tracking-widest">Orbs</div>
            <div className="text-amber-100 font-bold text-lg leading-none">{orbsCollected}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
