"use client";

import { useState } from "react";

type ActivityDay = {
  dayKey: string;
  count: number;
};

type StreakCalendarProps = {
  activityDays: ActivityDay[];
  currentStreak: number;
  activityLabel: string;
};

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function getDayKey(date: Date) {
  return `${getMonthKey(date)}-${String(date.getDate()).padStart(2, "0")}`;
}

export function StreakCalendar({ activityDays, currentStreak, activityLabel }: StreakCalendarProps) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const visibleMonthKey = getMonthKey(visibleMonth);
  const currentMonthKey = getMonthKey(new Date());
  const firstActiveMonth = activityDays
    .filter((day) => day.count > 0)
    .map((day) => day.dayKey.slice(0, 7))
    .sort()[0];
  const canGoBack = Boolean(firstActiveMonth && visibleMonthKey > firstActiveMonth);
  const canGoForward = visibleMonthKey < currentMonthKey;
  const monthStartOffset = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1).getDay();
  const daysInMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
  const cellCount = Math.ceil((monthStartOffset + daysInMonth) / 7) * 7;
  const activityByDay = new Map(activityDays.map(({ dayKey, count }) => [dayKey, count]));
  const monthActivityCount = activityDays
    .filter((day) => day.dayKey.startsWith(`${visibleMonthKey}-`))
    .reduce((total, day) => total + day.count, 0);

  const moveMonth = (amount: number) => {
    setVisibleMonth((month) => new Date(month.getFullYear(), month.getMonth() + amount, 1));
  };

  return (
    <section className="mt-6 rounded-[22px] border border-stone-200 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-900/80" aria-labelledby="streak-calendar-heading">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 rounded-2xl bg-emerald-100/80 px-4 py-3 dark:bg-emerald-950/50">
          <span className="text-2xl" aria-hidden="true">🔥</span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-900 dark:text-emerald-200">Current streak</p>
            <p className="text-2xl font-black tracking-tight text-emerald-950 dark:text-emerald-100">
              {currentStreak} <span className="text-sm font-semibold">{currentStreak === 1 ? "day" : "days"}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <h3 id="streak-calendar-heading" className="min-w-32 text-center text-sm font-bold text-stone-800 dark:text-stone-100">
            {visibleMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          </h3>
          <div className="flex gap-2">
            <button type="button" onClick={() => moveMonth(-1)} disabled={!canGoBack} aria-label="Previous month" className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 text-stone-700 transition hover:border-stone-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700 dark:text-stone-200 dark:hover:border-stone-500">
              ←
            </button>
            <button type="button" onClick={() => moveMonth(1)} disabled={!canGoForward} aria-label="Next month" className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 text-stone-700 transition hover:border-stone-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700 dark:text-stone-200 dark:hover:border-stone-500">
              →
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full table-fixed border-separate border-spacing-1" aria-label={`${visibleMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })} ${activityLabel} calendar`}>
          <thead>
            <tr>
              {weekdays.map((weekday) => (
                <th key={weekday} scope="col" className="pb-1 text-center text-[10px] font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                  {weekday}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: cellCount / 7 }, (_, weekIndex) => (
              <tr key={weekIndex}>
                {weekdays.map((weekday, weekdayIndex) => {
                  const dayNumber = weekIndex * 7 + weekdayIndex - monthStartOffset + 1;
                  if (dayNumber < 1 || dayNumber > daysInMonth) {
                    return <td key={weekday} aria-hidden="true" />;
                  }

                  const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), dayNumber);
                  const dayKey = getDayKey(date);
                  const count = activityByDay.get(dayKey) ?? 0;
                  const isToday = dayKey === getDayKey(new Date());
                  const intensity = count === 0
                    ? "bg-white text-stone-500 dark:bg-stone-950 dark:text-stone-400"
                    : count === 1
                      ? "bg-emerald-200 text-emerald-950 dark:bg-emerald-900 dark:text-emerald-100"
                      : count <= 3
                        ? "bg-emerald-400 text-emerald-950 dark:bg-emerald-700 dark:text-white"
                        : "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-stone-950";

                  return (
                    <td key={weekday} className="p-0 text-center">
                      <time
                        dateTime={dayKey}
                        aria-current={isToday ? "date" : undefined}
                        aria-label={`${date.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}: ${count} ${activityLabel}${isToday ? ", today" : ""}`}
                        title={`${count} ${activityLabel}`}
                        className={`mx-auto flex aspect-square w-full max-w-10 items-center justify-center rounded-lg text-xs font-medium ${intensity} ${isToday ? "ring-2 ring-stone-900 ring-offset-1 ring-offset-stone-50 dark:ring-stone-100 dark:ring-offset-stone-900" : ""}`}
                      >
                        {dayNumber}
                      </time>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400">
        <p>{monthActivityCount} {activityLabel} this month</p>
        <div className="flex items-center gap-1.5" aria-label="Activity intensity legend">
          <span>Less</span>
          <span className="h-3 w-3 rounded-sm bg-white dark:bg-stone-950" />
          <span className="h-3 w-3 rounded-sm bg-emerald-200 dark:bg-emerald-900" />
          <span className="h-3 w-3 rounded-sm bg-emerald-400 dark:bg-emerald-700" />
          <span className="h-3 w-3 rounded-sm bg-emerald-600 dark:bg-emerald-500" />
          <span>More</span>
        </div>
      </div>
    </section>
  );
}
