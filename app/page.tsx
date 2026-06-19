"use client";

import { useMemo, useState } from "react";
import rawGames from "@/data/games.json";
import FilterBar from "@/components/FilterBar";
import ScorigamiChart from "@/components/ScorigamiChart";
import GameModal from "@/components/GameModal";
import { applyFilters, buildScorigamiData, scoreKey } from "@/lib/scorigami";
import { DEFAULT_FILTERS, FilterState, Game } from "@/lib/types";

const games = rawGames as Game[];

export default function Home() {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const regions = useMemo(
    () => Array.from(new Set(games.map((g) => g.region))).sort(),
    []
  );
  // Division options always include every division (including Premier) so
  // the user can opt in to viewing it explicitly via the filter.
  const divisions = useMemo(
    () => Array.from(new Set(games.map((g) => g.division))).sort(),
    []
  );
  const seasons = useMemo(
    () => Array.from(new Set(games.map((g) => g.season))).sort(),
    []
  );
  const years = useMemo(
    () => Array.from(new Set(games.map((g) => g.year))).sort((a, b) => a - b),
    []
  );

  const filteredGames = useMemo(() => applyFilters(games, filters), [filters]);
  const data = useMemo(() => buildScorigamiData(filteredGames), [filteredGames]);

  const selectedCell = selectedKey ? data.cells.get(selectedKey) ?? null : null;

  return (
    <main className="min-h-screen bg-slate-50 pb-12">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Rec League Scorigami
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Every final score the league has produced, charted by frequency.
            Click a cell to see the games behind it.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-4 px-4 py-6">
        <FilterBar
          filters={filters}
          onChange={setFilters}
          regions={regions}
          divisions={divisions}
          seasons={seasons}
          years={years}
          resultCount={data.totalGames}
        />

        <ScorigamiChart
          data={data}
          selectedKey={selectedKey}
          onSelectCell={(w, l) => setSelectedKey(scoreKey(w, l))}
        />

        <div className="grid grid-cols-3 gap-3 text-center sm:grid-cols-3">
          <Stat label="Final Games" value={data.totalGames} />
          <Stat label="Unique Scores" value={data.cells.size} />
          <Stat
            label="Most Common Score"
            value={
              Array.from(data.cells.values()).sort(
                (a, b) => b.count - a.count
              )[0]?.score_key ?? "—"
            }
          />
        </div>
      </div>

      <GameModal cell={selectedCell} onClose={() => setSelectedKey(null)} />
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-4 shadow-sm">
      <div className="text-xl font-bold text-indigo-600">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}
