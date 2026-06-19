"use client";

import type { ChangeEvent } from "react";
import { ALL, FilterState } from "@/lib/types";

interface FilterBarProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  regions: string[];
  divisions: string[];
  seasons: string[];
  years: number[];
  resultCount: number;
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-slate-600">{label}</span>
      <select
        value={value}
        onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange(e.target.value)}
        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
      >
        <option value={ALL}>All</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function FilterBar({
  filters,
  onChange,
  regions,
  divisions,
  seasons,
  years,
  resultCount,
}: FilterBarProps) {
  const update = (key: keyof FilterState, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  const hasActiveFilters =
    filters.region !== ALL ||
    filters.division !== ALL ||
    filters.season !== ALL ||
    filters.year !== ALL;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Select
          label="Region"
          value={filters.region}
          options={regions}
          onChange={(v) => update("region", v)}
        />
        <Select
          label="Division"
          value={filters.division}
          options={divisions}
          onChange={(v) => update("division", v)}
        />
        <Select
          label="Season"
          value={filters.season}
          options={seasons}
          onChange={(v) => update("season", v)}
        />
        <Select
          label="Year"
          value={filters.year}
          options={years.map(String)}
          onChange={(v) => update("year", v)}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Showing <span className="font-semibold text-slate-700">{resultCount}</span>{" "}
          final games
          {filters.division === ALL && (
            <span> &middot; Premier division hidden by default</span>
          )}
        </span>
        {hasActiveFilters && (
          <button
            onClick={() =>
              onChange({ region: ALL, division: ALL, season: ALL, year: ALL })
            }
            className="rounded-md border border-slate-300 px-2 py-1 font-medium text-slate-600 hover:bg-slate-50"
          >
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
