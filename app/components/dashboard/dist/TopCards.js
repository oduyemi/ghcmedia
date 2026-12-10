"use client";
"use strict";
exports.__esModule = true;
exports.TopCards = void 0;
var link_1 = require("next/link");
var framer_motion_1 = require("framer-motion");
var lucide_react_1 = require("lucide-react");
var TopCards = function (_a) {
    var _b, _c;
    var role = _a.role, stats = _a.stats;
    var shouldReduceMotion = framer_motion_1.useReducedMotion();
    var cards = [
        {
            key: "services",
            title: "Services",
            value: stats.scheduledServices,
            description: "Scheduled services",
            icon: lucide_react_1.CalendarDays,
            href: "/portal/services",
            iconColor: "text-[#0B2265] dark:text-[#7DA4FF]",
            iconBackground: "bg-[#0B2265]/10 dark:bg-[#7DA4FF]/10",
            roles: ["admin", "member"]
        },
        {
            key: "assessments",
            title: "Assessments",
            value: stats.assessments,
            description: "Your assessment records",
            icon: lucide_react_1.ClipboardCheck,
            href: "/portal/my-assessments",
            iconColor: "text-[#00A3E0] dark:text-[#41B6E6]",
            iconBackground: "bg-[#00A3E0]/10 dark:bg-[#00A3E0]/15",
            roles: ["admin", "member"]
        },
        {
            key: "checklists",
            title: "Checklists",
            value: stats.checklists,
            description: "Checklist submissions",
            icon: lucide_react_1.ClipboardList,
            href: "/portal/checklists",
            iconColor: "text-[#00A859] dark:text-[#34D399]",
            iconBackground: "bg-[#00A859]/10 dark:bg-[#00A859]/15",
            roles: ["admin", "member"]
        },
        {
            key: "members",
            title: "Team Members",
            value: (_b = stats.teamMembers) !== null && _b !== void 0 ? _b : 0,
            description: "Registered team members",
            icon: lucide_react_1.UsersRound,
            href: "/portal/admin/members",
            iconColor: "text-[#E87722] dark:text-[#FDBA74]",
            iconBackground: "bg-[#E87722]/10 dark:bg-[#E87722]/15",
            roles: ["admin"]
        },
        {
            key: "reviews",
            title: "Pending Reviews",
            value: (_c = stats.pendingReviews) !== null && _c !== void 0 ? _c : 0,
            description: "Awaiting your review",
            icon: lucide_react_1.Clock3,
            href: "/portal/admin/assessments",
            iconColor: "text-[#D97706] dark:text-[#FBBF24]",
            iconBackground: "bg-[#D97706]/10 dark:bg-[#D97706]/15",
            roles: ["admin"]
        },
        {
            key: "reports",
            title: "Reports",
            value: stats.publishedReports,
            description: "Published reports",
            icon: lucide_react_1.FileText,
            href: "/portal/reports",
            iconColor: "text-[#7C3AED] dark:text-[#C4B5FD]",
            iconBackground: "bg-[#7C3AED]/10 dark:bg-[#7C3AED]/15",
            roles: ["admin", "member"]
        },
    ];
    var visibleCards = cards.filter(function (card) {
        return card.roles.includes(role);
    });
    return (React.createElement("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" }, visibleCards.map(function (card, index) {
        var Icon = card.icon;
        return (React.createElement(framer_motion_1.motion.div, { key: card.key, initial: shouldReduceMotion
                ? false
                : { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: {
                duration: 0.35,
                delay: shouldReduceMotion ? 0 : index * 0.06
            } },
            React.createElement(link_1["default"], { href: card.href, className: "group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A3E0] focus-visible:ring-offset-2" },
                React.createElement("div", { className: "relative flex h-full min-h-[156px] items-center justify-between overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#00A3E0]/40 hover:shadow-lg hover:shadow-[#0B2265]/5 dark:border-white/10 dark:bg-gray-900 dark:hover:border-[#00A3E0]/40" },
                    React.createElement("div", { className: "relative z-10 flex min-w-0 flex-col justify-between gap-5" },
                        React.createElement("div", null,
                            React.createElement("p", { className: "text-sm font-medium text-gray-500 dark:text-gray-400" }, card.title),
                            React.createElement("h3", { className: "mt-2 text-3xl font-bold tracking-tight text-[#0B2265] dark:text-white" }, card.value.toLocaleString())),
                        React.createElement("p", { className: "text-xs font-medium text-gray-500 dark:text-gray-400" }, card.description)),
                    React.createElement("div", { className: "relative z-10 flex flex-col items-end justify-between self-stretch" },
                        React.createElement("div", { className: "flex h-12 w-12 items-center justify-center rounded-2xl " + card.iconBackground },
                            React.createElement(Icon, { className: "h-6 w-6 " + card.iconColor, strokeWidth: 1.8 })),
                        React.createElement(lucide_react_1.ArrowUpRight, { className: "h-5 w-5 text-gray-300 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#00A3E0] dark:text-gray-600" })),
                    React.createElement("div", { className: "pointer-events-none absolute -bottom-12 -right-8 h-32 w-32 rounded-full bg-[#00A3E0]/[0.035] transition-transform duration-500 group-hover:scale-150" })))));
    })));
};
exports.TopCards = TopCards;
