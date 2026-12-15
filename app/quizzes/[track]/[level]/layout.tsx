import type { Metadata } from "next";
import { levelDetails, levelSchema, trackDetails, trackSchema } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

type QuizLevelLayoutProps = {
  params: Promise<{ track: string; level: string }>;
};

export async function generateMetadata({ params }: QuizLevelLayoutProps): Promise<Metadata> {
  const { track, level } = await params;
  const parsedTrack = trackSchema.safeParse(track);
  const parsedLevel = levelSchema.safeParse(level);
  const title = parsedTrack.success && parsedLevel.success
    ? `${trackDetails[parsedTrack.data].label} ${levelDetails[parsedLevel.data].label} Quiz | DataDojo`
    : "Data Skills Quiz | DataDojo";

  return createPageMetadata({
    title,
    description: "Practice focused quiz questions at this level, receive clear explanations after every answer, and build useful data skills for real-world analysis today.",
    path: `/quizzes/${track}/${level}`,
  });
}

export default function QuizLevelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
