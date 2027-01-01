"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Lock, Menu, ShieldCheck, X } from "lucide-react";
import { TOOL_GROUPS, TOOLS } from "@/lib/tools/registry";
import type { ToolGroup } from "@/lib/tools/types";
import { ToolIcon } from "./ToolIcon";

const GROUPS_WITH_TOOLS = TOOL_GROUPS.map((group) => ({
  ...group,
  tools: TOOLS.filter((tool) => tool.group === group.id),
}));

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600";

export function SiteHeader() {
  const pathname = usePathname();
  const [openGroup, setOpenGroup] = useState<ToolGroup | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setOpenGroup(null);
        setMobileOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenGroup(null);
        setMobileOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function closeMenus() {
    setOpenGroup(null);
    setMobileOpen(false);
  }

  return (
    <header
      ref={headerRef}
      className="relative z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xs"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/"
            onClick={closeMenus}
            className={`flex shrink-0 items-center gap-2 rounded-lg ${FOCUS_RING}`}
          >
            <div
              className={
                "flex h-8 w-8 items-center justify-center rounded-lg " +
                "bg-slate-900 text-white shadow-xs"
              }
            >
              <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              NoUploadPDF
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {GROUPS_WITH_TOOLS.map((group) => {
              const isOpen = openGroup === group.id;
              const hasActiveTool = group.tools.some(
                (tool) => pathname === `/${tool.slug}`,
              );

              return (
                <div key={group.id} className="relative">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`nav-group-${group.id}`}
                    onClick={() =>
                      setOpenGroup((prev) =>
                        prev === group.id ? null : group.id,
                      )
                    }
                    className={
                      "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 " +
                      `text-sm font-medium transition-colors ${FOCUS_RING} ` +
                      (isOpen || hasActiveTool
                        ? "bg-sky-50 text-sky-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")
                    }
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={
                        "h-3.5 w-3.5 transition-transform duration-150 " +
                        (isOpen ? "rotate-180" : "")
                      }
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen ? (
                    <div
                      id={`nav-group-${group.id}`}
                      className={
                        "absolute left-0 top-full z-40 mt-1.5 w-64 rounded-xl " +
                        "border border-slate-200 bg-white p-1.5 shadow-lg"
                      }
                    >
                      <ul className="space-y-0.5">
                        {group.tools.map((tool) => {
                          const isActive = pathname === `/${tool.slug}`;
                          return (
                            <li key={tool.id}>
                              <Link
                                href={`/${tool.slug}`}
                                onClick={closeMenus}
                                className={
                                  "flex items-center justify-between gap-2 " +
                                  "rounded-lg px-2.5 py-2 text-sm " +
                                  `transition-colors ${FOCUS_RING} ` +
                                  (isActive
                                    ? "bg-sky-50 font-medium text-sky-700"
                                    : "text-slate-700 hover:bg-slate-50 hover:text-slate-900")
                                }
                              >
                                <span className="flex min-w-0 items-center gap-2.5">
                                  <ToolIcon
                                    icon={tool.icon}
                                    className="h-4 w-4 shrink-0 text-sky-700"
                                  />
                                  <span className="truncate">{tool.name}</span>
                                </span>
                                {tool.status === "ready" ? (
                                  <span
                                    className={
                                      "shrink-0 rounded-full bg-emerald-50 " +
                                      "px-1.5 py-0.5 text-[10px] font-medium text-emerald-700"
                                    }
                                  >
                                    Ready
                                  </span>
                                ) : null}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}
                </div>
              );
            })}

            <Link
              href="/about"
              onClick={closeMenus}
              className={
                "rounded-lg px-2.5 py-1.5 text-sm font-medium " +
                `transition-colors ${FOCUS_RING} ` +
                (pathname === "/about"
                  ? "bg-sky-50 text-sky-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")
              }
            >
              About
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={
              "hidden items-center gap-1.5 rounded-full border border-emerald-200/80 " +
              "bg-emerald-50/80 px-3 py-1 text-xs font-medium whitespace-nowrap " +
              "text-emerald-800 sm:inline-flex"
            }
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% browser-based</span>
          </div>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={
              "inline-flex h-9 w-9 items-center justify-center rounded-lg " +
              `border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden ${FOCUS_RING}`
            }
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200/80 bg-white px-4 py-3 md:hidden"
        >
          <div className="space-y-3">
            {GROUPS_WITH_TOOLS.map((group) => (
              <div key={group.id}>
                <p className="px-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  {group.label}
                </p>
                <ul className="mt-1 grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                  {group.tools.map((tool) => {
                    const isActive = pathname === `/${tool.slug}`;
                    return (
                      <li key={tool.id}>
                        <Link
                          href={`/${tool.slug}`}
                          onClick={closeMenus}
                          className={
                            `flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${FOCUS_RING} ` +
                            (isActive
                              ? "bg-sky-50 font-medium text-sky-700"
                              : "text-slate-700 hover:bg-slate-50")
                          }
                        >
                          <ToolIcon
                            icon={tool.icon}
                            className="h-4 w-4 shrink-0 text-sky-700"
                          />
                          <span>{tool.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            <div className="border-t border-slate-100 pt-2">
              <Link
                href="/about"
                onClick={closeMenus}
                className={
                  `block rounded-lg px-2 py-1.5 text-sm font-medium ${FOCUS_RING} ` +
                  (pathname === "/about"
                    ? "bg-sky-50 text-sky-700"
                    : "text-slate-700 hover:bg-slate-50")
                }
              >
                About
              </Link>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
