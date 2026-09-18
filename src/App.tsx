import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createGameState,
  resetGame,
  updateGame,
  type GameState,
} from '@/lib/gameEngine';
import { renderGame } from '@/lib/gameRenderer';
import { sounds, unlockAudio } from '@/lib/sound';
import {
  fetchLeaderboard,
  submitScore,
  type LeaderboardEntry,
} from '@/lib/supabase';
import { StartScreen } from '@/components/StartScreen';
import { GameOverScreen } from '@/components/GameOverScreen';
import { LeaderboardScreen } from '@/components/LeaderboardScreen';
import { HUD } from '@/components/HUD';

type Screen = 'menu' | 'playing' | 'gameover' | 'leaderboard';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState | null>(null);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const inputRef = useRef<{ active: boolean; y: number | null }>({ active: false, y: null });

  const [screen, setScreen] = useState<Screen>('menu');
  const [hudState, setHudState] = useState({ score: 0, level: 1, orbsCollected: 0 });
  const [highScore, setHighScore] = useState(0);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [scoreSubmitted, setScoreSubmitted] = useState(false);

  // Load high score from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('lumen-highscore');
    if (stored) setHighScore(parseInt(stored, 10) || 0);
  }, []);

  // Resize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }
      if (stateRef.current) {
        stateRef.current.width = w;
        stateRef.current.height = h;
      }
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Initialize game state
  useEffect(() => {
    if (!stateRef.current) {
      stateRef.current = createGameState(window.innerWidth, window.innerHeight);
    }
  }, []);

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = (timestamp: number) => {
      const state = stateRef.current;
      if (!state) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      const dt = lastTimeRef.current ? Math.min((timestamp - lastTimeRef.current) / 1000, 0.05) : 0.016;
      lastTimeRef.current = timestamp;

      const wasPlaying = state.status === 'playing';

      updateGame(state, dt, inputRef.current.y, inputRef.current.active);
      renderGame(ctx, state);

      // Sync HUD
      if (state.status === 'playing') {
        setHudState({
          score: state.score,
          level: state.level,
          orbsCollected: state.orbsCollected,
        });
      }

      // Detect game over transition
      if (wasPlaying && state.status === 'gameover') {
        sounds.gameOver();
        const finalScore = state.score;
        const prevHigh = parseInt(localStorage.getItem('lumen-highscore') || '0', 10);
        if (finalScore > prevHigh) {
          localStorage.setItem('lumen-highscore', String(finalScore));
          setHighScore(finalScore);
          setIsNewHighScore(true);
        } else {
          setIsNewHighScore(false);
        }
        setScoreSubmitted(false);
        setScreen('gameover');
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Input handlers
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    unlockAudio();
    const state = stateRef.current;
    if (!state || state.status !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    inputRef.current = { active: true, y: e.clientY - rect.top };
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!inputRef.current.active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    inputRef.current.y = e.clientY - rect.top;
  }, []);

  const handlePointerUp = useCallback(() => {
    inputRef.current = { active: false, y: null };
  }, []);

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const state = stateRef.current;
      if (!state) return;
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        unlockAudio();
        if (state.status === 'playing') {
          inputRef.current = { active: true, y: null };
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        inputRef.current = { active: false, y: null };
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Game control functions
  const startGame = useCallback(() => {
    unlockAudio();
    sounds.start();
    const state = stateRef.current;
    if (state) {
      resetGame(state);
      setScreen('playing');
      setIsNewHighScore(false);
      setScoreSubmitted(false);
    }
  }, []);

  const restartGame = useCallback(() => {
    sounds.start();
    const state = stateRef.current;
    if (state) {
      resetGame(state);
      setScreen('playing');
      setIsNewHighScore(false);
      setScoreSubmitted(false);
    }
  }, []);

  const goHome = useCallback(() => {
    const state = stateRef.current;
    if (state) {
      state.status = 'menu';
    }
    setScreen('menu');
  }, []);

  const showLeaderboard = useCallback(async () => {
    setScreen('leaderboard');
    setLeaderboardLoading(true);
    const entries = await fetchLeaderboard(50);
    setLeaderboard(entries);
    setLeaderboardLoading(false);
  }, []);

  const handleSubmitScore = useCallback(
    async (name: string) => {
      const state = stateRef.current;
      if (!state) return;
      const success = await submitScore(name, state.score, state.level, state.orbsCollected);
      if (success) {
        setScoreSubmitted(true);
        const entries = await fetchLeaderboard(50);
        setLeaderboard(entries);
      }
    },
    []
  );

  return (
    <div
      className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none touch-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <canvas ref={canvasRef} className="absolute inset-0" />

      {screen === 'playing' && (
        <HUD
          score={hudState.score}
          level={hudState.level}
          orbsCollected={hudState.orbsCollected}
        />
      )}

      {screen === 'menu' && (
        <StartScreen
          onStart={startGame}
          highScore={highScore}
          onShowLeaderboard={showLeaderboard}
        />
      )}

      {screen === 'gameover' && stateRef.current && (
        <GameOverScreen
          score={stateRef.current.score}
          level={stateRef.current.level}
          orbsCollected={stateRef.current.orbsCollected}
          highScore={highScore}
          isNewHighScore={isNewHighScore}
          onRestart={restartGame}
          onHome={goHome}
          onSubmitScore={handleSubmitScore}
          leaderboard={leaderboard}
          scoreSubmitted={scoreSubmitted}
        />
      )}

      {screen === 'leaderboard' && (
        <LeaderboardScreen
          leaderboard={leaderboard}
          onBack={() => setScreen('menu')}
          loading={leaderboardLoading}
        />
      )}
    </div>
  );
}
