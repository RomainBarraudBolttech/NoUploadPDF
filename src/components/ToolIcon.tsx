import type { LucideIcon } from "lucide-react";
import {
  ArrowUpDown,
  FileImage,
  FileOutput,
  Hash,
  Images,
  Merge,
  Minimize2,
  PenTool,
  RotateCw,
  Scissors,
  Stamp,
} from "lucide-react";
import type { ToolIconKey } from "@/lib/tools/types";

const ICON_MAP: Record<ToolIconKey, LucideIcon> = {
  merge: Merge,
  split: Scissors,
  extract: FileOutput,
  rotate: RotateCw,
  reorder: ArrowUpDown,
  "images-to-pdf": Images,
  "pdf-to-images": FileImage,
  "page-numbers": Hash,
  watermark: Stamp,
  sign: PenTool,
  compress: Minimize2,
};

interface ToolIconProps {
  icon: ToolIconKey;
  className?: string;
}

export function ToolIcon({ icon, className }: ToolIconProps) {
  const Icon = ICON_MAP[icon];
  return <Icon className={className} aria-hidden="true" />;
}
