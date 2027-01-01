import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { TOOL_GROUPS, TOOLS } from "@/lib/tools/registry";

export const metadata: Metadata = {
  title: "About — NoUploadPDF",
  description:
    "Learn how NoUploadPDF handles files directly in your browser without uploading them to a server.",
};

export default function AboutPage() {
  const readyCount = TOOLS.filter((tool) => tool.status === "ready").length;
  const totalTools = TOOLS.length;
  const totalGroups = TOOL_GROUPS.length;

  const statusText =
    readyCount === 0
      ? `Right now, all ${totalTools} tool pages across ${totalGroups} groups ` +
        "are set up and marked Coming soon while the browser processing tools are being built."
      : `${readyCount} of ${totalTools} tools are ready to use, ` +
        `and ${totalTools - readyCount} are marked Coming soon.`;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Link
        href="/"
        className={
          "inline-flex items-center gap-1.5 rounded-lg text-sm font-medium " +
          "text-slate-600 transition-colors hover:text-slate-900 " +
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        }
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to all tools</span>
      </Link>

      <section className="mt-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <div
            className={
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl " +
              "border border-sky-100 bg-sky-50/80 text-sky-700"
            }
          >
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            About NoUploadPDF
          </h1>
        </div>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
          <p>
            NoUploadPDF is a collection of PDF tools built so your files are
            handled entirely in your browser and are never uploaded to a server.
          </p>
          <p>
            There are no user accounts, no sign-ups, and no server-side file
            storage. Your documents stay on your own device.
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4">
          <div className="flex items-start gap-2.5">
            <Lock
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <p className="text-sm leading-relaxed text-emerald-900">
              {statusText}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
