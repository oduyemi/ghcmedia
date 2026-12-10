"use strict";
exports.__esModule = true;
exports.metadata = void 0;
require("./globals.css");
var google_1 = require("next/font/google");
var google_2 = require("next/font/google");
require("./css/globals.css");
var theme_provider_1 = require("@/components/theme-provider");
var ServiceWorkerRegister_1 = require("@/app/components/service-worker/ServiceWorkerRegister");
var geist = google_1.Geist({
    subsets: ["latin"],
    variable: "--font-sans"
});
var dmSans = google_2.DM_Sans({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-dm-sans'
});
exports.metadata = {
    title: {
        "default": "Global Harvest Church Maryland, Lagos",
        template: "%s | Media Team"
    },
    description: "A reporting and analysis portal"
};
require("./globals.css");
require("./css/globals.css");
var dmSans = google_2.DM_Sans({
    subsets: ["latin"],
    display: "swap",
    variable: "--font-dm-sans"
});
exports.metadata = {
    title: {
        "default": "Global Harvest Church Maryland, Lagos",
        template: "%s | Media Team"
    },
    description: "A reporting and analysis portal"
};
function RootLayout(_a) {
    var children = _a.children;
    return (React.createElement("html", { lang: "en", className: dmSans.variable, suppressHydrationWarning: true },
        React.createElement("body", { className: "font-sans antialiased" },
            React.createElement(theme_provider_1.ThemeProvider, null,
                React.createElement(ServiceWorkerRegister_1["default"], null),
                children))));
}
exports["default"] = RootLayout;
