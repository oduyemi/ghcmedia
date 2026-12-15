
"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { useTheme } from "@teispace/next-themes";
import { Moon, Sun } from "lucide-react";

const navItems = [
  { name: "Home", href: "/" },
  { name: "Assessment Guidelines", href: "/guidelines" },
  { name: "Checklist", href: "/checklist" },
  { name: "Ratings & Reports", href: "/ratings" },
];

export const Header = () => {
  const mobileMenuRef = useRef<HTMLInputElement>(null);
  const { theme, resolvedTheme, setTheme } = useTheme();

  const handleMobileMenuClick = () => {
    if (mobileMenuRef.current) {
      mobileMenuRef.current.checked = false;
    }
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm border-b border-transparent dark:border-slate-800 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link
            href="/"
            aria-label="Global Harvest Church homepage"
            className="relative z-[70] shrink-0 pl-4"
          >
            <Image
              src={
                resolvedTheme === "dark"
                  ? "/images/logo/logo-white.png"
                  : "/images/logo/logo.png"
              }
              alt="Global Harvest Church"
              width={180}
              height={60}
              priority
              className="h-10 w-auto object-contain sm:h-11 lg:h-12"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8 lg:gap-10">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="whitespace-nowrap py-2 text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
              >
                {item.name}
              </Link>
            ))}

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                resolvedTheme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                resolvedTheme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-all duration-200 hover:bg-slate-100 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-slate-800"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">

            {/* Mobile Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                resolvedTheme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-slate-800"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>

            {/* Mobile Menu Button */}
            <label
              htmlFor="mobile-menu"
              className="cursor-pointer rounded-md p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </label>
          </div>
        </div>

        {/* Mobile Menu Checkbox */}
        <input
          type="checkbox"
          id="mobile-menu"
          className="hidden peer"
          ref={mobileMenuRef}
        />

        {/* Mobile Menu */}
        <div className="md:hidden absolute left-0 right-0 bg-white dark:bg-slate-950 shadow-lg dark:shadow-black/30 border-b border-transparent dark:border-slate-800 transform transition-all duration-300 ease-in-out max-h-0 peer-checked:max-h-96 overflow-hidden">
          <div className="px-4 py-4 space-y-4">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="block text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                onClick={handleMobileMenuClick}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};
