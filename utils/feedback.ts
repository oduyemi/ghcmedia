import type { Feedback } from "@/types/feedback";

export const formatDate = (value?: string) => {
  if (!value) return "Date not specified";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date not specified" :
    new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" }).format(date);
};

export const authorName = (author: Feedback["authorId"]) =>
  [author?.name, author?.firstName, author?.lastName].filter(Boolean).join(" ") ||
  author?.email || "Church member";
