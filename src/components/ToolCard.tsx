import Link from "next/link";
import type { ToolDefinition } from "@/lib/tools/types";
import { ToolIcon } from "./ToolIcon";

interface ToolCardProps {
  tool: ToolDefinition;
}

export function ToolCard({ tool }: ToolCardProps) {
  const isReady = tool.status === "ready";

  const cardContent = (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-100 bg-sky-50/80 text-sky-700 transition-colors group-hover:border-sky-200 group-hover:bg-sky-50">
          <ToolIcon icon={tool.icon} className="h-5 w-5" />
        </div>
        {isReady ? (
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            Ready
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            Coming soon
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        <h3 className="text-base font-semibold tracking-tight text-slate-900">
          {tool.name}
        </h3>
        <p className="text-sm leading-relaxed text-slate-600">
          {tool.description}
        </p>
      </div>
    </div>
  );

  if (isReady) {
    return (
      <Link
        href={`/${tool.slug}`}
        className="group block rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
      >
        {cardContent}
      </Link>
    );
  }

  return (
    <article
      className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors hover:border-slate-300/90"
    >
      {cardContent}
    </article>
  );
}
