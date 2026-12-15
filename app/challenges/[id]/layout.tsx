import type { Metadata } from "next";
import { challenges } from "@/lib/challenges";
import { createPageMetadata } from "@/lib/seo";

type ChallengeLayoutProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: ChallengeLayoutProps): Promise<Metadata> {
  const { id } = await params;
  const challenge = challenges.find((item) => item.id === id);

  return createPageMetadata({
    title: challenge ? `${challenge.title} Challenge | DataDojo` : "Data Challenge | DataDojo",
    description: "Work through this hands-on data challenge with a real scenario, clear goals, step-by-step instructions, and code you can adapt for practice with confidence.",
    path: `/challenges/${id}`,
  });
}

export default function ChallengeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
