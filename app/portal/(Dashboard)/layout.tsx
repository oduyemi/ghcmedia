"use client";
import type { ReactNode } from "react";
import Header from "./layout/header/Header";
import Sidebar from "./layout/sidebar/Sidebar";


export default function Layout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-background">
      <div className="flex min-h-screen w-full">
        {/* Desktop Sidebar */}
        <aside className="hidden w-[260px] shrink-0 xl:block">
          <div className="sticky top-0 h-screen overflow-y-auto">
            <Sidebar />
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <header className="sticky top-0 z-40 w-full">
            <Header />
          </header>

          {/* Page Content */}
          <main className="w-full flex-1">
            <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10 2xl:px-10">
              {children}
            </div>
          </main>

          {/* Footer */}
          <footer className="mt-auto border-t border-border/60 px-4 py-4 sm:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center justify-between gap-2 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
              <p>
                © {new Date().getFullYear()} Global Harvest Church Maryland.
              </p>
              <p>Media Team Portal</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
