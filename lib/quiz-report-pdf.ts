import { jsPDF } from "jspdf";
import { getLevelDisplayName, getQuizQuestionPrompt, getTrackDisplayName, trackDetails } from "@/lib/content";
import { formatChosenQuizAnswer, type LocalQuizHistoryEntry } from "@/lib/progressive-quizzes";
import type { QuizResult } from "@/lib/supabase";

type QuizReportInput = {
  learnerName: string;
  email: string;
  quizResults: QuizResult[];
  questionHistory: LocalQuizHistoryEntry[];
};

type TableColumn = {
  title: string;
  width: number;
};

function pdfText(value: string) {
  return value
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/[^\x20-\x7E]/g, "?");
}

function formatReportDate(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown date" : date.toLocaleString();
}

export function downloadQuizReportPdf({ learnerName, email, quizResults, questionHistory }: QuizReportInput) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const tableWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (height: number) => {
    if (y + height <= pageHeight - 18) return;
    doc.addPage();
    y = 16;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text("DataDojo | Learning Report", margin, y);
    y += 7;
  };

  const sectionTitle = (title: string) => {
    ensureSpace(14);
    y += 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(pdfText(title), margin, y);
    y += 4;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  const drawTableHeader = (columns: TableColumn[]) => {
    const headerHeight = 8;
    ensureSpace(headerHeight + 3);
    doc.setFillColor(15, 23, 42);
    doc.rect(margin, y, tableWidth, headerHeight, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    let x = margin;
    for (const column of columns) {
      doc.text(pdfText(column.title), x + 2, y + 5.3, { maxWidth: column.width - 4 });
      x += column.width;
    }
    y += headerHeight;
  };

  const drawTable = (columns: TableColumn[], rows: string[][]) => {
    drawTableHeader(columns);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    for (const row of rows) {
      const wrapped = row.map((value, index) => doc.splitTextToSize(pdfText(value), columns[index].width - 4) as string[]);
      const lineCount = Math.max(1, ...wrapped.map((lines) => lines.length));
      const rowHeight = Math.max(7, lineCount * 4 + 3);
      if (y + rowHeight > pageHeight - 18) drawTableHeader(columns);

      if (Math.floor(y / 7) % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, tableWidth, rowHeight, "F");
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);
      doc.setTextColor(51, 65, 85);
      let x = margin;
      wrapped.forEach((lines, index) => {
        doc.text(lines, x + 2, y + 4.5, { maxWidth: columns[index].width - 4 });
        x += columns[index].width;
      });
      y += rowHeight;
    }
    y += 2;
  };

  const totalAnswers = questionHistory.length;
  const correctAnswers = questionHistory.reduce((total, entry) => total + entry.score, 0);
  const missedAnswers = totalAnswers - correctAnswers;
  const accuracy = totalAnswers ? Math.round((correctAnswers / totalAnswers) * 100) : 0;
  const tracks = Object.keys(trackDetails) as Array<keyof typeof trackDetails>;

  doc.setFillColor(5, 120, 95);
  doc.rect(0, 0, pageWidth, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(21);
  doc.setTextColor(15, 23, 42);
  doc.text("Learning Progress Report", margin, y + 7);
  y += 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(pdfText(`${learnerName} | ${email}`), margin, y);
  doc.text(pdfText(`Generated ${formatReportDate(new Date())}`), pageWidth - margin, y, { align: "right" });
  y += 7;

  sectionTitle("Overall summary");
  const summary = [
    ["Questions answered", String(totalAnswers)],
    ["Correct answers", String(correctAnswers)],
    ["Missed answers", String(missedAnswers)],
    ["Answer accuracy", `${accuracy}%`],
    ["Quiz sessions", String(quizResults.length)],
  ];
  const summaryWidth = tableWidth / summary.length;
  summary.forEach(([label, value], index) => {
    const x = margin + index * summaryWidth;
    doc.setFillColor(240, 253, 250);
    doc.roundedRect(x + 1, y, summaryWidth - 3, 19, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(pdfText(value), x + 4, y + 8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text(pdfText(label), x + 4, y + 14);
  });
  y += 23;

  sectionTitle("Performance by tool");
  drawTable(
    [
      { title: "Tool", width: 52 },
      { title: "Answered", width: 32 },
      { title: "Correct", width: 30 },
      { title: "Missed", width: 30 },
      { title: "Accuracy", width: tableWidth - 144 },
    ],
    tracks.map((track) => {
      const entries = questionHistory.filter((entry) => entry.track === track);
      const correct = entries.reduce((total, entry) => total + entry.score, 0);
      return [
        getTrackDisplayName(track),
        String(entries.length),
        String(correct),
        String(entries.length - correct),
        entries.length ? `${Math.round((correct / entries.length) * 100)}%` : "-",
      ];
    }),
  );

  sectionTitle("Performance by difficulty");
  drawTable(
    [
      { title: "Difficulty", width: 52 },
      { title: "Answered", width: 32 },
      { title: "Correct", width: 30 },
      { title: "Missed", width: 30 },
      { title: "Accuracy", width: tableWidth - 144 },
    ],
    (["beginner", "intermediate", "pro"] as const).map((level) => {
      const entries = questionHistory.filter((entry) => entry.level === level);
      const correct = entries.reduce((total, entry) => total + entry.score, 0);
      return [
        getLevelDisplayName(level),
        String(entries.length),
        String(correct),
        String(entries.length - correct),
        entries.length ? `${Math.round((correct / entries.length) * 100)}%` : "-",
      ];
    }),
  );

  sectionTitle("Completed quiz sessions");
  if (quizResults.length) {
    drawTable(
      [
        { title: "Completed", width: 48 },
        { title: "Tool", width: 42 },
        { title: "Difficulty", width: 36 },
        { title: "Score", width: 26 },
        { title: "Accuracy", width: tableWidth - 152 },
      ],
      quizResults.map((result) => [
        formatReportDate(result.completed_at),
        getTrackDisplayName(result.track),
        getLevelDisplayName(result.level),
        `${result.score}/${result.total_questions}`,
        result.total_questions > 0 ? `${Math.round((result.score / result.total_questions) * 100)}%` : "-",
      ]),
    );
  } else {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text("No completed quiz sessions are available.", margin, y);
    y += 7;
  }

  sectionTitle("Question answer history");
  if (questionHistory.length) {
    const entries = [...questionHistory].sort((a, b) => b.completed_at.localeCompare(a.completed_at));
    drawTable(
      [
        { title: "Answered", width: 25 },
        { title: "Tool", width: 22 },
        { title: "Difficulty", width: 22 },
        { title: "Question", width: 52 },
        { title: "Outcome", width: 20 },
        { title: "Your answer", width: tableWidth - 141 },
      ],
      entries.map((entry) => [
        formatReportDate(entry.completed_at),
        getTrackDisplayName(entry.track),
        getLevelDisplayName(entry.level),
        getQuizQuestionPrompt(entry.track, entry.level, entry.quiz_id) ?? "Question text unavailable",
        entry.score === 1 ? "Correct" : "Missed",
        formatChosenQuizAnswer(entry),
      ]),
    );
  } else {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text("No individual question history is available.", margin, y);
    y += 7;
  }

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("DataDojo | Personal learning report", margin, pageHeight - 8);
    doc.text(`Page ${page} of ${pageCount}`, pageWidth - margin, pageHeight - 8, { align: "right" });
  }

  doc.save("datadojo-learning-progress.pdf");
}
