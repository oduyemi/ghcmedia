"use client";
"use strict";
exports.__esModule = true;
var react_1 = require("react");
var next_themes_1 = require("next-themes");
var react_2 = require("@iconify/react");
var Profile_1 = require("./Profile");
var Notifications_1 = require("./Notifications");
var Sidebar_1 = require("../sidebar/Sidebar");
var FullLogo_1 = require("../shared/logo/FullLogo");
var sheet_1 = require("@/components/ui/sheet");
var react_visually_hidden_1 = require("@radix-ui/react-visually-hidden");
var Search_1 = require("./Search");
var Header = function () {
    var _a = next_themes_1.useTheme(), theme = _a.theme, setTheme = _a.setTheme;
    var _b = react_1.useState(false), isSticky = _b[0], setIsSticky = _b[1];
    var _c = react_1.useState(""), mobileMenu = _c[0], setMobileMenu = _c[1];
    var _d = react_1.useState(false), isOpen = _d[0], setIsOpen = _d[1];
    react_1.useEffect(function () {
        var handleScroll = function () {
            if (window.scrollY > 50) {
                setIsSticky(true);
            }
            else {
                setIsSticky(false);
            }
        };
        window.addEventListener("scroll", handleScroll);
        return function () {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);
    var toggleMode = function () {
        setTheme(function (prevTheme) { return (prevTheme === "light" ? "dark" : "light"); });
    };
    return (React.createElement(React.Fragment, null,
        React.createElement("header", { className: "sticky top-0 z-2 " + (isSticky ? "bg-background shadow-md fixed w-full" : "bg-transparent") },
            React.createElement("nav", { className: "rounded-none  py-4 sm:ps-6 max-w-full! sm:pe-10 dark:bg-dark flex justify-between items-center px-6" },
                React.createElement("div", { onClick: function () {
                        setIsOpen(true);
                    }, className: "px-[15px] hover:text-primary dark:hover:text-primary text-foreground dark:text-muted-foreground relative after:absolute after:w-10 after:h-10 after:rounded-full hover:after:bg-lightprimary  after:bg-transparent rounded-full xl:hidden flex justify-center items-center cursor-pointer" },
                    React.createElement(react_2.Icon, { icon: "tabler:menu-2", height: 20, width: 20 })),
                React.createElement("div", { className: "block xl:hidden" },
                    React.createElement(FullLogo_1["default"], null)),
                React.createElement("div", { className: "flex xl:hidden items-center" },
                    React.createElement("div", { className: "hover:text-primary px-2 md:px-15 group focus:ring-0 rounded-full flex justify-center items-center cursor-pointer relative", onClick: toggleMode },
                        React.createElement("span", { className: "flex items-center justify-center relative after:absolute after:w-10 after:h-10 after:rounded-full after:-top-1/2 group-hover:after:bg-lightprimary" }, theme === "light" ? (React.createElement(react_2.Icon, { icon: "tabler:moon", width: "20", className: "text-foreground dark:text-muted-foreground group-hover:text-primary dark:group-hover:text-primary" })) : (React.createElement(react_2.Icon, { icon: "solar:sun-bold-duotone", width: "20", className: "text-foreground dark:text-muted-foreground group-hover:text-primary dark:group-hover:text-primary" })))),
                    React.createElement("div", { className: "xl:block" },
                        React.createElement("div", { className: "flex gap-0 items-center relative" },
                            React.createElement(Notifications_1["default"], null))),
                    React.createElement(Profile_1["default"], null)),
                React.createElement("div", { className: "hidden xl:flex items-center justify-between w-full" },
                    React.createElement("div", { className: "flex items-center gap-2" },
                        React.createElement("div", { className: "relative" },
                            React.createElement(Search_1["default"], null))),
                    React.createElement("div", { className: "flex w-full justify-end items-end" },
                        React.createElement("div", { className: "flex gap-0 items-center " },
                            React.createElement("div", { className: "hover:text-primary px-15 group focus:ring-0 rounded-full flex justify-center items-center cursor-pointer text-gray relative", onClick: toggleMode },
                                React.createElement("span", { className: "flex items-center justify-center relative after:absolute after:w-10 after:h-10 after:rounded-full after:-top-1/2 group-hover:after:bg-lightprimary" }, theme === "light" ? (React.createElement(react_2.Icon, { icon: "tabler:moon", width: "20", className: "text-foreground dark:text-muted-foreground group-hover:text-primary dark:group-hover:text-primary" })) : (React.createElement(react_2.Icon, { icon: "solar:sun-bold-duotone", width: "20", className: "text-foreground dark:text-muted-foreground group-hover:text-primary dark:group-hover:text-primary" })))),
                            React.createElement("div", { className: "xl:block " },
                                React.createElement("div", { className: "flex gap-0 items-center relative" },
                                    React.createElement(Notifications_1["default"], null))),
                            React.createElement(Profile_1["default"], null)))))),
        React.createElement(sheet_1.Sheet, { open: isOpen, onOpenChange: setIsOpen },
            React.createElement(sheet_1.SheetContent, { side: "left", className: "w-64 p-0" },
                React.createElement(react_visually_hidden_1.VisuallyHidden, null,
                    React.createElement(sheet_1.SheetTitle, null, "sidebar")),
                React.createElement(Sidebar_1["default"], { onClose: function () { return setIsOpen(false); } })))));
};
exports["default"] = Header;
