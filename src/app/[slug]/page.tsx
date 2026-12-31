import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Lock, ShieldCheck } from "lucide-react";
import { ToolIcon } from "@/components/ToolIcon";
import {
  TOOLS,
  getToolBySlug,
  getToolGroupLabel,
} from "@/lib/tools/registry";

export function generateStaticParams() {
  return TOOLS.map((tool) => ({
    slug: tool.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    return {
      title: "Tool Not Found — NoUploadPDF",
    };
  }

  return {
    title: `${tool.name} — NoUploadPDF`,
    description: `${tool.description} Runs locally in your browser with zero uploads.`,
  };
}

export default async function ToolPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const groupLabel = getToolGroupLabel(tool.group);
  const isReady = tool.status === "ready";
  const focusRing =
    "focus-visible:outline-2 focus-visible:outline-offset-2 " +
    "focus-visible:outline-sky-600";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200/80 bg-white/85 backdrop-blur-xs">
        <div
          className={
            "mx-auto flex max-w-6xl items-center justify-between " +
            "px-4 py-4 sm:px-6 lg:px-8"
          }
        >
          <Link
            href="/"
            className={`flex items-center gap-2.5 rounded-lg ${focusRing}`}
          >
            <div
              className={
                "flex h-9 w-9 items-center justify-center rounded-xl " +
                "bg-slate-900 text-white shadow-xs"
              }
            >
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <span
              className={
                "text-lg font-semibold tracking-tight text-slate-900"
              }
            >
              NoUploadPDF
            </span>
          </Link>

          <div
            className={
              "inline-flex items-center gap-1.5 rounded-full border " +
              "border-emerald-200/80 bg-emerald-50/80 px-3 py-1 " +
              "text-xs font-medium text-emerald-800"
            }
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% browser-based</span>
          </div>
        </div>
      </header>

      <main
        className={
          "mx-auto w-full max-w-3xl flex-1 px-4 py-10 " +
          "sm:px-6 sm:py-14 lg:px-8"
        }
      >
        <Link
          href="/"
          className={
            "inline-flex items-center gap-1.5 rounded-lg text-sm " +
            "font-medium text-slate-600 transition-colors " +
            `hover:text-slate-900 ${focusRing}`
          }
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to all tools</span>
        </Link>

        <section
          className={
            "mt-6 rounded-2xl border border-slate-200/90 bg-white " +
            "p-6 shadow-xs sm:p-8"
          }
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={
                  "flex h-12 w-12 shrink-0 items-center justify-center " +
                  "rounded-xl border border-sky-100 bg-sky-50/80 text-sky-700"
                }
              >
                <ToolIcon icon={tool.icon} className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={
                      "inline-flex items-center rounded-full border " +
                      "border-slate-200 bg-slate-50 px-2.5 py-0.5 " +
                      "text-xs font-medium text-slate-600"
                    }
                  >
                    {groupLabel}
                  </span>
                  {isReady ? (
                    <span
                      className={
                        "inline-flex items-center rounded-full border " +
                        "border-emerald-200 bg-emerald-50 px-2.5 py-0.5 " +
                        "text-xs font-medium text-emerald-700"
                      }
                    >
                      Ready
                    </span>
                  ) : (
                    <span
                      className={
                        "inline-flex items-center rounded-full border " +
                        "border-slate-200 bg-slate-100 px-2.5 py-0.5 " +
                        "text-xs font-medium text-slate-600"
                      }
                    >
                      Coming soon
                    </span>
                  )}
                </div>
                <h1
                  className={
                    "mt-2 text-2xl font-semibold tracking-tight " +
                    "text-slate-900 sm:text-3xl"
                  }
                >
                  {tool.name}
                </h1>
              </div>
            </div>
          </div>

          <p className="mt-4 text-base leading-relaxed text-slate-600">
            {tool.description}
          </p>

          <div
            className={
              "mt-8 rounded-xl border border-sky-100 bg-sky-50/60 p-5"
            }
          >
            <div className="flex items-start gap-3">
              <div
                className={
                  "flex h-9 w-9 shrink-0 items-center justify-center " +
                  "rounded-lg border border-sky-200/80 bg-white text-sky-700"
                }
              >
                <Clock className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-sm font-semibold text-slate-900">
                  Coming soon
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  This tool is not ready yet. Once available, {tool.name} will
                  process your files completely inside your browser with zero
                  server uploads.
                </p>
              </div>
            </div>
          </div>

          <div
            className={
              "mt-6 flex flex-wrap items-center justify-between gap-3 " +
              "border-t border-slate-100 pt-5"
            }
          >
            <p className="text-xs text-slate-500">
              No uploads · No sign-up · Free
            </p>
            <Link
              href="/"
              className={
                "inline-flex items-center gap-1.5 rounded-xl bg-sky-700 " +
                "px-4 py-2 text-sm font-medium text-white shadow-2xs " +
                `transition-colors hover:bg-sky-800 ${focusRing}`
              }
            >
              Browse all PDF tools
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/70">
        <div
          className={
            "mx-auto flex max-w-6xl flex-col items-center " +
            "justify-between gap-2 px-4 py-6 text-xs text-slate-500 " +
            "sm:flex-row sm:px-6 lg:px-8"
          }
        >
          <p className="font-medium text-slate-700">NoUploadPDF</p>
          <p>
            All processing stays local in your browser. Zero server uploads.
          </p>
        </div>
      </footer>
    </div>
  );
}
