import { Check, Cpu, Download, FileText, Lock, ShieldCheck } from "lucide-react";
import { ToolCard } from "@/components/ToolCard";
import { TOOL_GROUPS, TOOLS } from "@/lib/tools/registry";

const TRUST_POINTS = ["No uploads", "No sign-up", "Free"] as const;

const HOW_IT_WORKS_STEPS = [
  {
    step: "1",
    title: "Choose a PDF",
    icon: FileText,
  },
  {
    step: "2",
    title: "Your browser does the work",
    icon: Cpu,
  },
  {
    step: "3",
    title: "Download the finished file",
    icon: Download,
  },
] as const;

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200/80 bg-white/85 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              NoUploadPDF
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-xs font-medium text-emerald-800">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% browser-based</span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-2xs">
            Free PDF Toolbox · No servers, no accounts
          </p>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Your files never leave your computer
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Every NoUploadPDF tool runs directly inside your browser. Open a
            document, make your changes, and save the result without uploading
            a single byte.
          </p>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {TRUST_POINTS.map((point) => (
              <li
                key={point}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-2xs"
              >
                <Check
                  className="h-3.5 w-3.5 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="how-it-works-heading"
          className="mx-auto mt-10 max-w-4xl"
        >
          <h2
            id="how-it-works-heading"
            className="mb-3 text-center text-xs font-semibold tracking-wide text-slate-500 uppercase"
          >
            How it works
          </h2>
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map(({ step, title, icon: Icon }) => (
              <li
                key={step}
                className="flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-xs"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-100 bg-sky-50/80 text-sky-700">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-400">
                    Step {step}
                  </p>
                  <p className="text-sm font-semibold tracking-tight text-slate-900">
                    {title}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-12 space-y-10 sm:mt-16">
          {TOOL_GROUPS.map((group) => {
            const groupTools = TOOLS.filter((tool) => tool.group === group.id);
            const headingId = `group-${group.id}`;

            return (
              <section key={group.id} aria-labelledby={headingId}>
                <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-slate-200/70 pb-2">
                  <h2
                    id={headingId}
                    className="text-sm font-semibold tracking-wide text-slate-600 uppercase"
                  >
                    {group.label}
                  </h2>
                  <span className="text-xs font-medium text-slate-400">
                    {groupTools.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {groupTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium text-slate-700">NoUploadPDF</p>
          <p>All processing stays local in your browser. Zero server uploads.</p>
        </div>
      </footer>
    </div>
  );
}
