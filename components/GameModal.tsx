"use client";

import { useEffect } from "react";
import { ScorigamiCell } from "@/lib/scorigami";

interface GameModalProps {
  cell: ScorigamiCell | null;
  onClose: () => void;
}

export default function GameModal({ cell, onClose }: GameModalProps) {
  // Close on Escape key
  useEffect(() => {
    if (!cell) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [cell, onClose]);

  if (!cell) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel: bottom sheet on mobile, centered modal on larger screens */}
      <div className="relative z-10 max-h-[80vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-lg sm:rounded-2xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              {cell.winning_score} &ndash; {cell.losing_score}
            </h3>
            <p className="text-sm text-slate-500">
              {cell.count} game{cell.count === 1 ? "" : "s"} with this final
              score
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <ul className="space-y-3">
          {cell.games.map((g) => {
            const homeWon = g.home_score >= g.away_score;
            return (
              <li
                key={g.id}
                className="rounded-lg border border-slate-200 p-3 text-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">
                    {g.away_team}{" "}
                    <span
                      className={!homeWon ? "font-bold text-indigo-600" : ""}
                    >
                      {g.away_score}
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">
                    @ {g.home_team}{" "}
                    <span
                      className={homeWon ? "font-bold text-indigo-600" : ""}
                    >
                      {g.home_score}
                    </span>
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span>{g.date}</span>
                  <span>&middot; {g.season} {g.year}</span>
                  <span>&middot; {g.region} / {g.division}</span>
                  <span>&middot; {g.field}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
