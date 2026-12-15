
export const ratingBand = (percentage: number) => {
    if (percentage >= 90) return "Excellent";
    if (percentage >= 80) return "Very Good";
    if (percentage >= 70) return "Good";
    if (percentage >= 60) return "Fair";
    return "Needs Improvement";
  };
  
  export const pretty = (s = "") =>
    s
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (x) => x.toUpperCase());
  
  export const dateLabel = (s: string) =>
    s
      ? new Date(`${s}T12:00:00`).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "Date pending";
  
  export const badge = (s: string) =>
    s === "APPROVED"
      ? "bg-emerald-50 text-emerald-700"
      : s === "REJECTED"
        ? "bg-rose-50 text-rose-700"
        : s === "PENDING_REVIEW" || s === "SUBMITTED"
          ? "bg-amber-50 text-amber-700"
          : "bg-slate-100 text-slate-600";
  