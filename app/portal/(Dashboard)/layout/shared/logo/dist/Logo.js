'use client';
"use strict";
exports.__esModule = true;
var image_1 = require("next/image");
var link_1 = require("next/link");
var Logo = function () {
    return (React.createElement(link_1["default"], { href: '/' },
        React.createElement(image_1["default"], { src: "/images/logo/logo.png", alt: "logo" })));
};
exports["default"] = Logo;
