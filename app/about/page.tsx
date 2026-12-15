import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | DataDojo",
  description: "Learn why DataDojo exists and who it is for.",
};

export default function AboutPage() {
  return (
    <main className="container-shell py-16 sm:py-20">
      <article className="max-w-3xl">
        <p className="section-kicker">About DataDojo</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50">
          Practical data learning, one step at a time
        </h1>
        <div className="mt-8 space-y-6 text-base leading-7 text-stone-600 dark:text-stone-300">
          <p>
            DataDojo is built by Gynx-c to make practical data skills easier to learn and practice. It brings short quizzes, hands-on challenges, sample datasets, and learning roadmaps into one focused place.
          </p>
          <p>
            The platform exists because data skills are most useful when you can try them. DataDojo emphasizes clear explanations, immediate practice, and steady progress instead of long, disconnected lessons.
          </p>
          <p>
            DataDojo is for beginners, self-learners, students, and working professionals who want to practice SQL, Excel, Python, Power BI, statistics, and data cleaning. You can explore as a guest or create an account to save progress across devices.
          </p>
          <p>
            The platform is free to use. It is still growing, and some areas may change as new learning tools are added.
          </p>
        </div>
      </article>
    </main>
  );
}
