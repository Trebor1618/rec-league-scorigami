"use client";

import { useMemo } from "react";
import type { CSSProperties } from "react";
import { ScorigamiData } from "@/lib/scorigami";

interface ScorigamiChartProps {
  data: ScorigamiData;
  onSelectCell: (winning: number, losing: number) => void;
  selectedKey: string | null;
}

// Indigo-ish heat scale. Returns inline style for a cell based on its share
// of the max count in the current filtered view.
function cellStyle(count: number, maxCount: number): CSSProperties {
  if (count === 0 || maxCount === 0) {
    return { backgroundColor: "#f8fafc" }; // slate-50, "never happened"
  }
  const ratio = count / maxCount;
  // sqrt curve so low counts are still visible against zero, instead of everything
  // looking faint when one cell dominates
  const intensity = Math.sqrt(ratio);
  const alpha = 0.12 + intensity * 0.78;
  return { backgroundColor: `rgba(79, 70, 229, ${alpha.toFixed(3)})` };
}

export default function ScorigamiChart({
  data,
  onSelectCell,
  selectedKey,
}: ScorigamiChartProps) {
  const { cells, maxWinningScore, maxLosingScore, maxCount } = data;

  const winningScores = useMemo(
    () => Array.from({ length: maxWinningScore + 1 }, (_, i) => i),
    [maxWinningScore]
  );
  const losingScores = useMemo(
    () =>
      Array.from({ length: maxLosingScore + 1 }, (_, i) => i).sort(
        (a, b) => b - a
      ), // descending so 0 is at the bottom, like a typical scorigami chart
    [maxLosingScore]
  );

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">
          Final Score Heat Map
        </h2>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Fewer</span>
          <div className="flex h-3 w-24 overflow-hidden rounded">
            {[0.08, 0.25, 0.45, 0.65, 0.9].map((a) => (
              <div
                key={a}
                className="h-full flex-1"
                style={{ backgroundColor: `rgba(79, 70, 229, ${a})` }}
              />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          {/* Column headers (winning score / x-axis) */}
          <div className="flex">
            <div className="sticky left-0 z-10 w-12 flex-shrink-0 bg-white" />
            <div className="flex">
              {winningScores.map((w) => (
                <div
                  key={w}
                  className="flex h-6 w-7 flex-shrink-0 items-center justify-center text-[10px] font-medium text-slate-500"
                >
                  {w}
                </div>
              ))}
            </div>
          </div>

          {/* Rows (losing score / y-axis) */}
          {losingScores.map((l) => (
            <div key={l} className="flex">
              <div className="sticky left-0 z-10 flex w-12 flex-shrink-0 items-center justify-end bg-white pr-2 text-[10px] font-medium text-slate-500">
                {l}
              </div>
              <div className="flex">
                {winningScores.map((w) => {
                  const playable = l <= w; // losing score can never exceed winning score
                  if (!playable) {
                    return (
                      <div
                        key={w}
                        className="h-7 w-7 flex-shrink-0 border border-slate-100"
                      />
                    );
                  }
                  const key = `${w}-${l}`;
                  const cell = cells.get(key);
                  const count = cell?.count ?? 0;
                  const isSelected = selectedKey === key;
                  return (
                    <button
                      key={w}
                      title={`${w}-${l}: ${count} game${count === 1 ? "" : "s"}`}
                      onClick={() => count > 0 && onSelectCell(w, l)}
                      disabled={count === 0}
                      style={cellStyle(count, maxCount)}
                      className={`h-7 w-7 flex-shrink-0 border text-[10px] font-semibold transition-transform ${
                        count > 0
                          ? "cursor-pointer hover:z-10 hover:scale-110 hover:border-indigo-500"
                          : "cursor-default"
                      } ${
                        isSelected
                          ? "border-2 border-indigo-600 ring-2 ring-indigo-300"
                          : "border-slate-100"
                      }`}
                    >
                      <span
                        className={
                          count > 0 && count / maxCount > 0.35
                            ? "text-white"
                            : "text-slate-600"
                        }
                      >
                        {count > 0 ? count : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* X axis label */}
          <div className="mt-2 flex justify-center pl-12">
            <span className="text-xs font-medium text-slate-500">
              Winning Score &rarr;
            </span>
          </div>
        </div>
      </div>

      {/* Y axis label (rotated, shown beside the grid on larger screens) */}
      <p className="mt-1 text-center text-xs text-slate-400 sm:hidden">
        Rows = Losing Score
      </p>
    </div>
  );
}
