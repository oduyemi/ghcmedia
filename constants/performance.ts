export const serviceLabels: Record<string, string> = {
  BUSINESS: "Business", CELEBRATION: "Celebration", MC_LIVE: "MC Live",
  WOW: "WOW Worship", SPECIAL_PROGRAMME: "Special programmes", UNASSIGNED: "Unassigned",
};
export const ratingColors: Record<string, string> = {
  Excellent: "#16a34a", "Very Good": "#0d9488", Good: "#3b82f6",
  Fair: "#f59e0b", "Needs Improvement": "#ef4444",
};
export const chartBase = {
  chart: { toolbar: { show: false }, fontFamily: "inherit", animations: { enabled: true } },
  dataLabels: { enabled: false },
  grid: { borderColor: "rgba(148,163,184,0.16)", strokeDashArray: 4 },
  tooltip: { theme: "dark" as const },
};
export function formatPeriod(value: string) {
  if (/^\\d{4}-\\d{2}-\\d{2}$/.test(value))
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  if (/^\\d{4}-\\d{2}$/.test(value))
    return new Date(`${value}-01T00:00:00`).toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
  return value;
}
export function getRatingLabel(score: number) {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Very Good";
  if (score >= 70) return "Good";
  if (score >= 60) return "Fair";
  return "Needs Improvement";
}
