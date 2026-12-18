import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizQuestionDetail } from "@/components/quiz-question-detail";
import { getTrackLevelQuestions, levelDetails, levelSchema, trackDetails, trackSchema } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

type QuizQuestionPageProps = {
  params: Promise<{ track: string; level: string; id: string }>;
};

function findQuestion(trackParam: string, levelParam: string, id: string) {
  const parsedTrack = trackSchema.safeParse(trackParam);
  const parsedLevel = levelSchema.safeParse(levelParam);
  if (!parsedTrack.success || !parsedLevel.success) return null;

  const question = getTrackLevelQuestions(parsedTrack.data, parsedLevel.data).find((item) => item.id === id);
  if (!question) return null;

  return {
    question,
    track: parsedTrack.data,
    level: parsedLevel.data,
  };
}

export async function generateMetadata({ params }: QuizQuestionPageProps): Promise<Metadata> {
  const { track: trackParam, level: levelParam, id } = await params;
  const found = findQuestion(trackParam, levelParam, id);

  if (!found) {
    return createPageMetadata({
      title: "Quiz question | DataDojo",
      description: "Practice a focused data skills question on DataDojo.",
      path: `/quizzes/${trackParam}/${levelParam}/${id}`,
    });
  }

  const title = `${found.question.prompt} | DataDojo`;
  return createPageMetadata({
    title,
    description: `${trackDetails[found.track].label} ${levelDetails[found.level].label} quiz question with a clear explanation.`,
    path: `/quizzes/${found.track}/${found.level}/${found.question.id}`,
  });
}

export default async function QuizQuestionPage({ params }: QuizQuestionPageProps) {
  const { track, level, id } = await params;
  const found = findQuestion(track, level, id);
  if (!found) notFound();

  return (
    <QuizQuestionDetail
      question={found.question}
      track={found.track}
      level={found.level}
      trackLabel={trackDetails[found.track].label}
      levelLabel={levelDetails[found.level].label}
      questionId={found.question.id}
    />
  );
}
