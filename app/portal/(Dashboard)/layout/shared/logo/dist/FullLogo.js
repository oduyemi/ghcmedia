"use client";
"use strict";
exports.__esModule = true;
var image_1 = require("next/image");
var FullLogo = function () {
    return (React.createElement(React.Fragment, null,
        React.createElement(image_1["default"], { src: "/images/logo/logo.png", alt: "logo", width: 204, height: 36, className: "block dark:hidden rtl:scale-x-[-1]" }),
        React.createElement(image_1["default"], { src: "/images/logo/logo-white.png", alt: "logo", width: 204, height: 36, className: "hidden dark:block rtl:scale-x-[-1]" })));
};
exports["default"] = FullLogo;
