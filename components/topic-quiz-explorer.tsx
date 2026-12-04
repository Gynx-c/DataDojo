"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { levelDetails, trackDetails, trackSchema, type Track } from "@/lib/content";
import { learningTopics, topicCourseReferences } from "@/lib/topic-content";

const tracks = Object.keys(trackDetails) as Track[];

export function TopicQuizExplorer() {
  const [search, setSearch] = useState("");
  const [selectedTrack, setSelectedTrack] = useState<Track | "all">("all");
  const matchingTopics = useMemo(
    () => {
      const searchTerms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
      return learningTopics.filter((topic) => {
        if (selectedTrack !== "all" && topic.track !== selectedTrack) return false;
        if (!searchTerms.length) return true;
        const searchableText = [
          topic.title,
          topic.summary,
          trackDetails[topic.track].label,
          ...topic.keywords,
        ].join(" ").toLowerCase();
        return searchTerms.every((term) =>
          searchableText.includes(term) ||
          (term.length > 4 && term.endsWith("s") && searchableText.includes(term.slice(0, -1))),
        );
      });
    },
    [search, selectedTrack],
  );
  const selectedReference = selectedTrack === "all" ? null : topicCourseReferences[selectedTrack];

  return (
    <section id="topic-explorer" className="mb-12" aria-labelledby="topic-explorer-heading">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Search practice</p>
        <h2 id="topic-explorer-heading" className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
          Find a topic and start a quiz
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          Search lesson names or concepts across all six skills.           SQL, Python, Excel, and Statistics topics follow W3Schools course outlines; Power BI and Data Cleaning extend the site’s existing learning tracks. Questions and projects are original DataDojo practice, using the Playground’s SQL or Python runtimes.
        </p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_15rem]">
        <div>
          <label htmlFor="topic-search" className="mb-1.5 block text-sm font-semibold text-slate-800 dark:text-slate-100">
            Search topics
          </label>
          <input
            id="topic-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Try “SQL joins”, “PivotTable”, or “missing values”"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label htmlFor="topic-track-filter" className="mb-1.5 block text-sm font-semibold text-slate-800 dark:text-slate-100">
            Skill
          </label>
          <select
            id="topic-track-filter"
            value={selectedTrack}
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (value === "all") {
                setSelectedTrack("all");
                return;
              }
              const parsedTrack = trackSchema.safeParse(value);
              if (parsedTrack.success) setSelectedTrack(parsedTrack.data);
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="all">All skills</option>
            {tracks.map((track) => <option key={track} value={track}>{trackDetails[track].label}</option>)}
          </select>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-300" role="status" aria-live="polite">
        <span>{matchingTopics.length} {matchingTopics.length === 1 ? "topic" : "topics"} found</span>
        {selectedReference ? (
          <a href={selectedReference.href} target="_blank" rel="noreferrer" className="font-semibold text-sky-700 underline underline-offset-2 dark:text-sky-300">
            {selectedReference.label} ↗
          </a>
        ) : (
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            <span>Outline references:</span>
            {Object.entries(topicCourseReferences).map(([track, reference]) => reference ? (
              <a key={track} href={reference.href} target="_blank" rel="noreferrer" className="font-semibold text-sky-700 underline underline-offset-2 dark:text-sky-300">
                {reference.label} ↗
              </a>
            ) : null)}
          </div>
        )}
      </div>

      {matchingTopics.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {matchingTopics.map((topic) => (
            <article key={topic.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300">{trackDetails[topic.track].label}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{levelDetails[topic.level].label}</span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{topic.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{topic.summary}</p>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{topic.questions.length} topic questions</p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">
                <Link
                  href={`/quizzes/${topic.track}/${topic.level}?topic=${encodeURIComponent(topic.id)}`}
                  className="inline-flex min-h-10 items-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                >
                  Practice quiz
                </Link>
                <Link
                  href={`/playground?project=${encodeURIComponent(topic.project.id)}`}
                  className="inline-flex min-h-10 items-center rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-sky-500 hover:text-sky-700 dark:border-slate-700 dark:text-slate-200 dark:hover:text-sky-300"
                >
                  Try project
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center dark:border-slate-700" role="status">
          <h3 className="font-semibold text-slate-900 dark:text-white">No matching topics</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Try a shorter search or choose a different skill.</p>
        </div>
      )}
    </section>
  );
}
