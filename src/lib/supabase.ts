import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface LeaderboardEntry {
  id: string;
  player_name: string;
  score: number;
  level: number;
  orbs_collected: number;
  created_at: string;
}

export async function fetchLeaderboard(limit = 10): Promise<LeaderboardEntry[]> {
  const { data, error } = await supabase
    .from('lumen_scores')
    .select('id, player_name, score, level, orbs_collected, created_at')
    .order('score', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Failed to fetch leaderboard:', error.message);
    return [];
  }

  return (data ?? []) as LeaderboardEntry[];
}

export async function submitScore(
  playerName: string,
  score: number,
  level: number,
  orbsCollected: number
): Promise<boolean> {
  const { error } = await supabase.from('lumen_scores').insert({
    player_name: playerName,
    score,
    level,
    orbs_collected: orbsCollected,
  });

  if (error) {
    console.error('Failed to submit score:', error.message);
    return false;
  }

  return true;
}
