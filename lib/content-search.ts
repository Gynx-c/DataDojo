import { challenges } from "@/lib/challenges";
import { datasets } from "@/lib/datasets";
import { levelDetails, trackDetails } from "@/lib/content";
import { learningTopics } from "@/lib/topic-content";
import type { SavedItemType } from "@/lib/saved-items";

export type SearchCategory = "Quiz" | "Challenge" | "Dataset";

export type SearchResult = {
  id: string;
  category: SearchCategory;
  savedItemType: SavedItemType;
  savedItemId: string;
  title: string;
  description: string;
  details: string;
  href: string;
  searchableText: string;
};

const searchIndex: SearchResult[] = [
  ...learningTopics.map((topic) => ({
    id: `topic:${topic.id}`,
    category: "Quiz" as const,
    savedItemType: "quiz" as const,
    savedItemId: `topic:${topic.id}`,
    title: topic.title,
    description: topic.summary,
    details: `${trackDetails[topic.track].label} · ${levelDetails[topic.level].label} · ${topic.questions.length} questions`,
    href: `/quizzes/${topic.track}/${topic.level}?topic=${encodeURIComponent(topic.id)}`,
    searchableText: `quiz topic ${topic.title} ${topic.summary} ${topic.keywords.join(" ")} ${trackDetails[topic.track].label} ${trackDetails[topic.track].description} ${levelDetails[topic.level].label}`,
  })),
  ...challenges.map((challenge) => ({
    id: `challenge:${challenge.id}`,
    category: "Challenge" as const,
    savedItemType: "challenge" as const,
    savedItemId: challenge.id,
    title: challenge.title,
    description: challenge.goal,
    details: `${challenge.tool} · ${challenge.difficulty} · ${challenge.duration}`,
    href: `/challenges/${challenge.id}`,
    searchableText: `challenge ${challenge.title} ${challenge.tool} ${challenge.difficulty} ${challenge.scenario} ${challenge.goal}`,
  })),
  ...datasets.map((dataset) => ({
    id: `dataset:${dataset.id}`,
    category: "Dataset" as const,
    savedItemType: "dataset" as const,
    savedItemId: dataset.id,
    title: dataset.title,
    description: dataset.description,
    details: `${dataset.industry} · ${dataset.format}`,
    href: `/datasets#${dataset.id}`,
    searchableText: `dataset ${dataset.title} ${dataset.industry} ${dataset.description} ${dataset.columns.join(" ")}`,
  })),
];

export function normalizeSearchText(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function searchContent(query: string): SearchResult[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return [];

  const terms = normalizedQuery.split(/\s+/);
  return searchIndex
    .map((result, index) => {
      const title = normalizeSearchText(result.title);
      const text = normalizeSearchText(result.searchableText);
      const matches = terms.every((term) =>
        text.includes(term) || (term.length > 4 && term.endsWith("s") && text.includes(term.slice(0, -1))),
      );
      const description = normalizeSearchText(result.description);
      const score = terms.reduce(
        (total, term) => total + (title.includes(term) ? 3 : 0) + (description.includes(term) ? 1 : 0),
        0,
      );
      return { result, index, matches, score };
    })
    .filter((match) => match.matches)
    .sort((first, second) => second.score - first.score || first.index - second.index)
    .map((match) => match.result);
}
