"use strict";
exports.__esModule = true;
exports.statusStyle = exports.dateLabel = exports.personName = exports.statusLabels = exports.EMPTY_STATS = void 0;
exports.EMPTY_STATS = {
    total: 0,
    pendingReview: 0,
    approved: 0,
    published: 0,
    drafts: 0
};
exports.statusLabels = {
    DRAFT: "Draft",
    PENDING_REVIEW: "Pending review",
    APPROVED: "Approved",
    PUBLISHED: "Published"
};
function personName(value) {
    if (!value || typeof value === "string")
        return "Unknown";
    return [value.fname, value.lname].filter(Boolean).join(" ") || "Member";
}
exports.personName = personName;
function dateLabel(value) {
    if (!value)
        return "Date unavailable";
    var date = new Date(value);
    return Number.isNaN(date.getTime())
        ? "Date unavailable"
        : new Intl.DateTimeFormat("en-NG", {
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(date);
}
exports.dateLabel = dateLabel;
function statusStyle(status) {
    switch (status) {
        case "PUBLISHED":
            return "bg-emerald-50 text-emerald-700 ring-emerald-600/15";
        case "APPROVED":
            return "bg-blue-50 text-blue-700 ring-blue-600/15";
        case "PENDING_REVIEW":
            return "bg-amber-50 text-amber-700 ring-amber-600/15";
        default:
            return "bg-slate-100 text-slate-600 ring-slate-500/10";
    }
}
exports.statusStyle = statusStyle;
