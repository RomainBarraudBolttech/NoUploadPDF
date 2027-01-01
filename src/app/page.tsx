import { ToolCard } from "@/components/ToolCard";
import { TOOL_GROUPS, TOOLS } from "@/lib/tools/registry";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:px-6 lg:px-8">
      <section className="mb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          PDF tools that run in your browser
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Merge, split, convert, edit, and compress PDFs locally on your
          device—no uploads, no sign-up.
        </p>
      </section>

      <div className="space-y-3">
        {TOOL_GROUPS.map((group) => {
          const groupTools = TOOLS.filter((tool) => tool.group === group.id);
          const headingId = `group-${group.id}`;

          return (
            <section key={group.id} aria-labelledby={headingId}>
              <div className="mb-1.5 flex items-baseline justify-between gap-4 border-b border-slate-200/70 pb-1">
                <h2
                  id={headingId}
                  className="text-xs font-semibold tracking-wide text-slate-600 uppercase"
                >
                  {group.label}
                </h2>
                <span className="text-xs font-medium text-slate-400">
                  {groupTools.length}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {groupTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
