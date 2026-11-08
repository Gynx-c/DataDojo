import { notFound } from "next/navigation";
import { BackButton } from "@/components/back-button";
import { TrackLevelPicker } from "@/components/track-level-picker";
import { trackDetails, trackSchema } from "@/lib/content";

type TrackPageProps = {
  params: Promise<{ track: string }>;
};

export default async function QuizTrackPage({ params }: TrackPageProps) {
  const { track: trackParam } = await params;
  const parsedTrack = trackSchema.safeParse(trackParam);
  if (!parsedTrack.success) notFound();

  const track = parsedTrack.data;
  const details = trackDetails[track];
  return (
    <main className="min-h-screen bg-[color:var(--background)] px-4 py-12 text-stone-900 dark:text-stone-50">
      <div className="mx-auto max-w-5xl">
        <BackButton
          label="← Learning paths"
          className="text-sm font-semibold text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white"
        />

        <header className="mb-9 mt-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500 dark:text-stone-400">Choose your level</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.06em]">{details.label}</h1>
          <p className="mt-3 text-base leading-7 text-stone-600 dark:text-stone-300">{details.description} Select a level to start its dedicated quiz.</p>
        </header>

        <TrackLevelPicker track={track} label={details.label} />
      </div>
    </main>
  );
}