
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@teispace/next-themes";
import { Icon } from "@iconify/react";
import SimpleBar from "simplebar-react";
import {
  LogOut,
  LoaderCircle,
  ShieldCheck,
  ChevronDown,
  ChevronLeft,
  Menu,
  X,
} from "lucide-react";
import SidebarContent from "./sidebaritems";
import FullLogo from "../shared/logo/FullLogo";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

import "simplebar-react/dist/simplebar.min.css";

interface SidebarItemType {
  heading?: string;
  id?: number | string;
  name?: string;
  title?: string;
  icon?: string;
  url?: string;
  children?: SidebarItemType[];
  disabled?: boolean;
  isPro?: boolean;
}

interface SidebarLayoutProps {
  onClose?: () => void;
}

interface NavigationItemProps {
  item: SidebarItemType;
  pathname: string;
  collapsed: boolean;
  onClose?: () => void;
  level?: number;
}

const isActiveRoute = (pathname: string, url?: string) => {
  if (!url || url === "#!") return false;

  return pathname === url || pathname.startsWith(`${url}/`);
};

const hasActiveChild = (
  item: SidebarItemType,
  pathname: string
): boolean => {
  return (
    item.children?.some(
      (child) =>
        isActiveRoute(pathname, child.url) ||
        hasActiveChild(child, pathname)
    ) ?? false
  );
};

const NavigationItem = ({
  item,
  pathname,
  collapsed,
  onClose,
  level = 0,
}: NavigationItemProps) => {
  const active = isActiveRoute(pathname, item.url);
  const containsActive = hasActiveChild(item, pathname);
  const hasChildren = Boolean(item.children?.length);

  const [isExpanded, setIsExpanded] = useState(containsActive);

  useEffect(() => {
    if (containsActive) setIsExpanded(true);
  }, [containsActive]);

  if (item.heading) {
    if (collapsed) {
      return (
        <div className="mx-auto my-4 h-px w-7 bg-sidebar-border" />
      );
    }

    return (
      <div className="mb-2 mt-7 px-3 first:mt-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          {item.heading}
        </p>
      </div>
    );
  }

  const iconElement = item.icon ? (
    <Icon icon={item.icon} width={20} height={20} />
  ) : (
    <Icon
      icon="ri:checkbox-blank-circle-line"
      width={10}
      height={10}
    />
  );

  const label = item.title || item.name || "Untitled";
  const external = item.url?.startsWith("http");

  const commonClass = `
    group relative flex w-full items-center gap-3 rounded-xl
    px-3 py-[11px] text-[13px] font-medium
    transition-all duration-200
    ${level > 0 ? "pl-4" : ""}
    ${
      active
        ? "bg-primary/10 text-primary dark:bg-primary/15"
        : containsActive
          ? "text-primary"
          : "text-sidebar-foreground hover:bg-sidebar-accent"
    }
    ${collapsed ? "justify-center px-0" : ""}
    ${item.disabled ? "pointer-events-none opacity-40" : ""}
  `;

  if (hasChildren) {
    return (
      <div className="mb-1">
        <button
          type="button"
          onClick={() => setIsExpanded((previous) => !previous)}
          title={collapsed ? label : undefined}
          aria-expanded={isExpanded}
          className={commonClass}
        >
          <span
            className={`shrink-0 ${
              containsActive ? "text-primary" : ""
            }`}
          >
            {iconElement}
          </span>

          {!collapsed && (
            <>
              <span className="min-w-0 flex-1 truncate text-left">
                {label}
              </span>

              <ChevronDown
                size={15}
                className={`shrink-0 transition-transform duration-200 ${
                  isExpanded ? "rotate-180" : ""
                }`}
              />
            </>
          )}

          {collapsed && (
            <span className="pointer-events-none absolute left-full z-[70] ml-3 hidden whitespace-nowrap rounded-lg bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg group-hover:block">
              {label}
            </span>
          )}
        </button>

        {!collapsed && isExpanded && (
          <div className="ml-[22px] mt-1 space-y-1 border-l border-sidebar-border pl-3">
            {item.children?.map((child, index) => (
              <NavigationItem
                key={
                  child.id ??
                  child.url ??
                  child.name ??
                  `nested-${index}`
                }
                item={child}
                pathname={pathname}
                collapsed={false}
                onClose={onClose}
                level={level + 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  const content = (
    <>
      <span className="shrink-0">{iconElement}</span>

      {!collapsed && (
        <span className="min-w-0 flex-1 truncate text-left">
          {label}
        </span>
      )}

      {collapsed && (
        <span className="pointer-events-none absolute left-full z-[70] ml-3 hidden whitespace-nowrap rounded-lg bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg group-hover:block">
          {label}
        </span>
      )}

      {item.isPro && !collapsed && (
        <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold text-primary">
          PRO
        </span>
      )}
    </>
  );

  if (external) {
    return (
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClose}
        title={collapsed ? label : undefined}
        className={commonClass}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={item.url || "#"}
      onClick={onClose}
      title={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      className={commonClass}
    >
      {content}
    </Link>
  );
};

const SidebarLayout = ({ onClose }: SidebarLayoutProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const sidebarMode =
    theme === "light" || theme === "dark" ? theme : undefined;

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to log out.");
      }

      onClose?.();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong while logging out."
      );

      setIsLoggingOut(false);
    }
  };

  return (
    <aside
      data-sidebar
      data-collapsed={collapsed}
      data-mode={sidebarMode}
      className={`
        relative flex h-dvh min-h-0 w-full flex-col
        overflow-visible border-r border-sidebar-border
        bg-sidebar text-sidebar-foreground
        transition-[width] duration-300 ease-in-out
      `}
    >
      {/* Brand */}
      <div
        className={`flex h-[76px] shrink-0 items-center border-b border-sidebar-border ${
          collapsed ? "justify-center px-2" : "justify-between px-5"
        }`}
      >
        {collapsed ? (
          <Link
            href="/portal"
            onClick={onClose}
            title="GHC Media Portal"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"
          >
            <Icon icon="mdi:church" width={27} height={27} />
          </Link>
        ) : (
          <Link
            href="/portal"
            onClick={onClose}
            className="min-w-0 flex-1"
          >
            <FullLogo />
          </Link>
        )}

        <button
          type="button"
          onClick={() => setCollapsed((previous) => !previous)}
          aria-label={
            collapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground xl:flex ${
            collapsed ? "absolute -right-3 top-6 z-[60] bg-sidebar shadow-md" : "ml-2"
          }`}
        >
          {collapsed ? (
            <ChevronLeft size={16} className="rotate-180" />
          ) : (
            <ChevronLeft size={17} />
          )}
        </button>

        {/* Mobile close control; drawer parent handles visibility */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground xl:hidden"
          >
            <X size={19} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <SimpleBar
        className="min-h-0 flex-1"
        autoHide
        style={{ height: "100%" }}
      >
        <nav
          aria-label="Main navigation"
          className={`py-4 ${
            collapsed ? "px-2" : "px-3"
          }`}
        >
          {SidebarContent.map((section, index) => (
            <div key={section.heading ?? `section-${index}`}>
              {section.heading && (
                <NavigationItem
                  item={{ heading: section.heading }}
                  pathname={pathname}
                  collapsed={collapsed}
                />
              )}

              {section.children?.map((item, itemIndex) => (
                <NavigationItem
                  key={
                    item.id ??
                    item.url ??
                    item.name ??
                    `item-${itemIndex}`
                  }
                  item={item}
                  pathname={pathname}
                  collapsed={collapsed}
                  onClose={onClose}
                />
              ))}
            </div>
          ))}
        </nav>
      </SimpleBar>

      {/* Account / Logout */}
      <div
        className={`shrink-0 border-t border-sidebar-border ${
          collapsed ? "p-2" : "p-3"
        }`}
      >
        {!collapsed ? (
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-sidebar-border/70 bg-primary/[0.05] p-3 dark:bg-primary/[0.08]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck size={19} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-sidebar-foreground">
                GHC Media Team
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Media Portal
              </p>
            </div>
          </div>
        ) : (
          <div
            title="GHC Media Team"
            className="mb-3 flex justify-center rounded-xl bg-primary/[0.06] py-3 text-primary"
          >
            <ShieldCheck size={19} />
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          disabled={isLoggingOut}
          onClick={handleLogout}
          title={collapsed ? "Sign out" : undefined}
          className={`h-10 border-sidebar-border bg-transparent text-sidebar-foreground transition-colors hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive ${
            collapsed
              ? "w-full justify-center px-0"
              : "w-full justify-center gap-2"
          }`}
        >
          {isLoggingOut ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4 shrink-0" />
          )}

          {!collapsed && (
            <span>
              {isLoggingOut ? "Signing out..." : "Sign out"}
            </span>
          )}
        </Button>
      </div>
    </aside>
  );
};

export default SidebarLayout;
