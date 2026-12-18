import type { MetadataRoute } from "next";
import { challenges } from "@/lib/challenges";
import { levelDetails, quizBankParsed, trackDetails } from "@/lib/content";
import { roadmapContent } from "@/lib/roadmap-content";
import { absoluteUrl } from "@/lib/seo";

const staticRoutes = [
  "/",
  "/quizzes",
  "/search",
  "/challenges",
  "/datasets",
  "/learning-roadmap",
  "/roadmaps",
  "/tools",
  "/playground",
  "/login",
  "/signup",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries = staticRoutes.map((path) => ({
    url: absoluteUrl(path),
    lastModified: new Date(),
    changeFrequency: path === "/" ? "weekly" as const : "monthly" as const,
    priority: path === "/" ? 1 : 0.7,
  }));

  const trackEntries = Object.keys(trackDetails).map((track) => ({
    url: absoluteUrl(`/quizzes/${track}`),
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const levelEntries = Object.keys(trackDetails).flatMap((track) =>
    Object.keys(levelDetails).map((level) => ({
      url: absoluteUrl(`/quizzes/${track}/${level}`),
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  );

  const questionEntries = Object.entries(quizBankParsed).flatMap(([track, levels]) =>
    Object.entries(levels).flatMap(([level, questions]) =>
      questions.map((question) => ({
        url: absoluteUrl(`/quizzes/${track}/${level}/${question.id}`),
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ),
  );

  const challengeEntries = challenges.map((challenge) => ({
    url: absoluteUrl(`/challenges/${challenge.id}`),
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const roadmapEntries = roadmapContent.map((roadmap) => ({
    url: absoluteUrl(`/learning-roadmap/${roadmap.id}`),
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticEntries, ...trackEntries, ...levelEntries, ...questionEntries, ...challengeEntries, ...roadmapEntries];
}
