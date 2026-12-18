"use client";

import Link from "next/link";
import { challenges } from "@/lib/challenges";
import { datasets } from "@/lib/datasets";
import { getTrackLevelQuestions, levelDetails, trackDetails, type Level, type Track } from "@/lib/content";
import { learningTopics } from "@/lib/topic-content";
import { useSavedItems } from "@/components/saved-items-provider";
import { BookmarkButton } from "@/components/bookmark-button";

function getItemDetails(itemType: "quiz" | "challenge" | "dataset", itemId: string) {
  if (itemType === "challenge") {
    const challenge = challenges.find((entry) => entry.id === itemId);
    return challenge ? { title: challenge.title, description: challenge.goal, href: `/challenges/${challenge.id}` } : null;
  }
  if (itemType === "dataset") {
    const dataset = datasets.find((entry) => entry.id === itemId);
    return dataset ? { title: dataset.title, description: dataset.description, href: `/datasets#${dataset.id}` } : null;
  }

  if (itemId.startsWith("topic:")) {
    const topic = learningTopics.find((entry) => entry.id === itemId.slice("topic:".length));
    return topic ? {
      title: topic.title,
      description: `${trackDetails[topic.track].label} · ${levelDetails[topic.level].label} · ${topic.summary}`,
      href: `/quizzes/${topic.track}/${topic.level}?topic=${encodeURIComponent(topic.id)}`,
    } : null;
  }

  const levelBookmark = itemId.match(/^level:([^:]+):([^:]+)$/);
  if (levelBookmark) {
    const [, trackParam, levelParam] = levelBookmark;
    const track = (Object.keys(trackDetails) as Track[]).find((candidate) => candidate === trackParam);
    const level = (Object.keys(levelDetails) as Level[]).find((candidate) => candidate === levelParam);
    if (track && level) {
      return {
        title: `${trackDetails[track].label} ${levelDetails[level].label}`,
        description: `${getTrackLevelQuestions(track, level).length} practice questions`,
        href: `/quizzes/${track}/${level}`,
      };
    }
    return null;
  }

  for (const track of Object.keys(trackDetails) as Track[]) {
    for (const level of Object.keys(levelDetails) as Level[]) {
      const question = getTrackLevelQuestions(track, level).find((entry) => entry.id === itemId);
      if (question) {
        return {
          title: question.prompt,
          description: `${trackDetails[track].label} · ${levelDetails[level].label}`,
          href: `/quizzes/${track}/${level}/${question.id}`,
        };
      }
    }
  }
  return null;
}

export function SavedItemsSection() {
  const { items, ready, error } = useSavedItems();
  const savedDetails = items.flatMap((item) => {
    const details = getItemDetails(item.item_type, item.item_id);
    return details ? [{ ...item, details }] : [];
  });

  return (
    <section className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80" aria-labelledby="saved-items-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700 dark:text-amber-300">Your library</p>
          <h2 id="saved-items-heading" className="mt-2 text-xl font-bold">Saved items</h2>
        </div>
        <Link href="/search" className="text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300">Find more →</Link>
      </div>

      {error ? (
        <p className="mt-4 text-sm text-rose-700 dark:text-rose-300" role="alert">{error}</p>
      ) : !ready ? (
        <p className="mt-4 text-sm text-stone-500 dark:text-stone-400" role="status">Loading saved items...</p>
      ) : savedDetails.length ? (
        <ul className="mt-4 divide-y divide-stone-200 dark:divide-stone-700">
          {savedDetails.map((item) => (
            <li key={`${item.item_type}-${item.item_id}`} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">{item.item_type}</p>
                <Link href={item.details.href} className="mt-1 inline-block font-semibold hover:underline">{item.details.title}</Link>
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">{item.details.description}</p>
              </div>
              <BookmarkButton itemType={item.item_type} itemId={item.item_id} title={item.details.title} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm leading-6 text-stone-600 dark:text-stone-300">You haven’t saved anything yet. Use Save on a quiz question, challenge, or dataset to keep it here.</p>
      )}
    </section>
  );
}
