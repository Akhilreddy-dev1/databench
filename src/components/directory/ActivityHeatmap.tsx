"use client";

import React, { useMemo } from "react";
import type { DailyActivityEntry } from "@/lib/types";

interface ActivityHeatmapProps {
  activityList: DailyActivityEntry[];
  currentStreak: number;
  longestStreak: number;
}

export function ActivityHeatmap({
  activityList,
  currentStreak,
  longestStreak,
}: ActivityHeatmapProps) {
  const { weeks, totalSolvedYear } = useMemo(() => {
    const map = new Map<string, number>();
    let total = 0;
    for (const item of activityList) {
      map.set(item.date, item.solvedCount);
      total += item.solvedCount;
    }

    // Build 20 weeks (140 days) compact crisp grid ending today (UTC)
    const today = new Date();
    const utcEnd = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
    );
    const totalDays = 20 * 7;
    const start = new Date(utcEnd.getTime() - (totalDays - 1) * 86_400_000);

    const cols: Array<Array<{ date: string; count: number }>> = [];
    let currentWeek: Array<{ date: string; count: number }> = [];

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(start.getTime() + i * 86_400_000);
      const iso = d.toISOString().slice(0, 10);
      currentWeek.push({ date: iso, count: map.get(iso) ?? 0 });
      if (currentWeek.length === 7) {
        cols.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) cols.push(currentWeek);

    return { weeks: cols, totalSolvedYear: total };
  }, [activityList]);

  const cellStyle = (count: number): React.CSSProperties => {
    if (count <= 0) {
      return {
        backgroundColor: "var(--bg-surface-subtle)",
        border: "1px solid var(--border-hairline)",
      };
    }
    if (count === 1) {
      return {
        backgroundColor: "var(--accent-primary)",
        opacity: 0.38,
      };
    }
    if (count === 2) {
      return {
        backgroundColor: "var(--accent-primary)",
        opacity: 0.68,
      };
    }
    return {
      backgroundColor: "var(--accent-primary)",
      opacity: 1,
    };
  };

  return (
    <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Contribution Activity
          </div>
          <div className="text-[16px] font-semibold text-[var(--ink-primary)] mt-0.5">
            {totalSolvedYear} {totalSolvedYear === 1 ? "problem" : "problems"} solved
          </div>
        </div>

        <div className="flex items-center gap-5">
          <div>
            <div className="text-[13px] text-[var(--ink-muted)]">Current Streak</div>
            <div className="text-[18px] font-semibold text-[var(--accent-primary)]">
              {currentStreak} {currentStreak === 1 ? "day" : "days"}
            </div>
          </div>
          <div className="border-l border-[var(--border-hairline)] pl-5">
            <div className="text-[13px] text-[var(--ink-muted)]">Longest Streak</div>
            <div className="text-[18px] font-semibold text-[var(--ink-primary)]">
              {longestStreak} {longestStreak === 1 ? "day" : "days"}
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-[4px]">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-[4px]">
              {week.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.count} solved`}
                  style={cellStyle(day.count)}
                  className="w-3.5 h-3.5 rounded-[2px]"
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-[13px] text-[var(--ink-muted)]">
        <span>Last 20 weeks (UTC)</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-3 h-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] inline-block" />
          <span
            className="w-3 h-3 rounded-[2px] inline-block"
            style={{ backgroundColor: "var(--accent-primary)", opacity: 0.38 }}
          />
          <span
            className="w-3 h-3 rounded-[2px] inline-block"
            style={{ backgroundColor: "var(--accent-primary)", opacity: 0.68 }}
          />
          <span
            className="w-3 h-3 rounded-[2px] inline-block"
            style={{ backgroundColor: "var(--accent-primary)", opacity: 1 }}
          />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
