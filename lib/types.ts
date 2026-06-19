export interface Game {
  id: string;
  date: string;
  year: number;
  season: string;
  region: string;
  division: string;
  home_team: string;
  away_team: string;
  home_score: number | null;
  away_score: number | null;
  field: string;
  status: string;
}

export interface ScoredGame extends Game {
  home_score: number;
  away_score: number;
  winning_score: number;
  losing_score: number;
  score_key: string;
}

export interface FilterState {
  region: string; // "All" or a specific region
  division: string; // "All" or a specific division
  season: string; // "All" or a specific season
  year: string; // "All" or a specific year (kept as string for <select> simplicity)
}

export const ALL = "All";

export const DEFAULT_EXCLUDED_DIVISIONS = ["Premier"];

export const DEFAULT_FILTERS: FilterState = {
  region: ALL,
  division: ALL,
  season: ALL,
  year: ALL,
};
