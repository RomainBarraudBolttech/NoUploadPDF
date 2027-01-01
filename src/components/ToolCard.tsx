import Link from "next/link";
import type { ToolDefinition } from "@/lib/tools/types";
import { ToolIcon } from "./ToolIcon";

interface ToolCardProps {
  tool: ToolDefinition;
}

export function ToolCard({ tool }: ToolCardProps) {
  const isReady = tool.status === "ready";

  const cardContent = (
    <div className="flex items-start gap-3">
      <div
        className={
          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg " +
          "border border-sky-100 bg-sky-50/80 text-sky-700 transition-colors " +
          "group-hover:border-sky-200 group-hover:bg-sky-50"
        }
      >
        <ToolIcon icon={tool.icon} className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-semibold tracking-tight text-slate-900">
            {tool.name}
          </h3>
          {isReady ? (
            <span
              className={
                "shrink-0 rounded-full border border-emerald-200 bg-emerald-50 " +
                "px-2 py-0.5 text-[11px] font-medium leading-none text-emerald-700"
              }
            >
              Ready
            </span>
          ) : (
            <span
              className={
                "shrink-0 rounded-full border border-slate-200 bg-slate-100 " +
                "px-2 py-0.5 text-[11px] font-medium leading-none text-slate-600"
              }
            >
              Coming soon
            </span>
          )}
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-slate-600">
          {tool.description}
        </p>
      </div>
    </div>
  );

  return (
    <Link
      href={`/${tool.slug}`}
      className={
        "group block rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 " +
        "shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-sky-300 " +
        "hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 " +
        "focus-visible:outline-sky-600"
      }
    >
      {cardContent}
    </Link>
  );
}
