import {
  ALL,
  DEFAULT_EXCLUDED_DIVISIONS,
  FilterState,
  Game,
  ScoredGame,
} from "./types";

/**
 * A game only "counts" toward the scorigami if it actually has a final,
 * numeric score. Postponed/cancelled/scheduled games are ignored.
 */
function isFinalWithScore(game: Game): boolean {
  return (
    game.status?.toLowerCase() === "final" &&
    typeof game.home_score === "number" &&
    typeof game.away_score === "number"
  );
}

/**
 * Converts a raw Game into a ScoredGame with winning_score, losing_score,
 * and score_key derived, per the spec:
 *   winning_score = max(home_score, away_score)
 *   losing_score  = min(home_score, away_score)
 *   score_key     = `${winning_score}-${losing_score}`
 */
export function toScoredGame(game: Game): ScoredGame | null {
  if (!isFinalWithScore(game)) return null;
  const home = game.home_score as number;
  const away = game.away_score as number;
  const winning_score = Math.max(home, away);
  const losing_score = Math.min(home, away);
  return {
    ...(game as ScoredGame),
    home_score: home,
    away_score: away,
    winning_score,
    losing_score,
    score_key: `${winning_score}-${losing_score}`,
  };
}

/** Returns sorted unique values for a given field, used to populate filter dropdowns. */
export function uniqueValues<T extends string | number>(
  games: Game[],
  key: keyof Game
): T[] {
  const set = new Set<T>();
  for (const g of games) {
    const val = g[key];
    if (val !== null && val !== undefined) set.add(val as T);
  }
  return Array.from(set).sort((a, b) => (a > b ? 1 : a < b ? -1 : 0));
}

/**
 * Applies the active filters to the full game list.
 * - Defaults to all recreational divisions (i.e. excludes "Premier") unless
 *   the user explicitly selects "Premier" or "All" via the division filter.
 */
export function applyFilters(games: Game[], filters: FilterState): Game[] {
  return games.filter((g) => {
    if (filters.region !== ALL && g.region !== filters.region) return false;
    if (filters.season !== ALL && g.season !== filters.season) return false;
    if (filters.year !== ALL && String(g.year) !== filters.year) return false;

    if (filters.division === ALL) {
      // Default view: show all recreational divisions, excluding Premier.
      if (DEFAULT_EXCLUDED_DIVISIONS.includes(g.division)) return false;
    } else if (g.division !== filters.division) {
      return false;
    }
    return true;
  });
}

export interface ScorigamiCell {
  score_key: string;
  winning_score: number;
  losing_score: number;
  count: number;
  games: ScoredGame[];
}

export interface ScorigamiData {
  cells: Map<string, ScorigamiCell>;
  maxWinningScore: number;
  maxLosingScore: number;
  maxCount: number;
  totalGames: number;
}

/**
 * Builds the full scorigami dataset: a map of score_key -> cell info,
 * plus the bounds needed to size the grid and color scale.
 */
export function buildScorigamiData(games: Game[]): ScorigamiData {
  const cells = new Map<string, ScorigamiCell>();
  let maxWinningScore = 10; // sensible minimum grid size
  let maxLosingScore = 5;
  let maxCount = 0;

  for (const raw of games) {
    const scored = toScoredGame(raw);
    if (!scored) continue;

    maxWinningScore = Math.max(maxWinningScore, scored.winning_score);
    maxLosingScore = Math.max(maxLosingScore, scored.losing_score);

    const existing = cells.get(scored.score_key);
    if (existing) {
      existing.count += 1;
      existing.games.push(scored);
    } else {
      cells.set(scored.score_key, {
        score_key: scored.score_key,
        winning_score: scored.winning_score,
        losing_score: scored.losing_score,
        count: 1,
        games: [scored],
      });
    }
  }

  for (const cell of cells.values()) {
    maxCount = Math.max(maxCount, cell.count);
  }

  const totalGames = Array.from(cells.values()).reduce(
    (sum, c) => sum + c.count,
    0
  );

  return { cells, maxWinningScore, maxLosingScore, maxCount, totalGames };
}

export function scoreKey(winning: number, losing: number): string {
  return `${winning}-${losing}`;
}
