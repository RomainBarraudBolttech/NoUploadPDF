import type { ToolDefinition, ToolGroup } from "./types";

export const TOOL_GROUPS: readonly { id: ToolGroup; label: string }[] = [
  { id: "organize", label: "Organize" },
  { id: "convert", label: "Convert" },
  { id: "edit", label: "Edit" },
  { id: "optimize", label: "Optimize" },
];

export const TOOLS: readonly ToolDefinition[] = [
  {
    id: "merge",
    slug: "merge",
    name: "Merge PDF",
    description: "Combine multiple PDF files into one ordered document.",
    group: "organize",
    icon: "merge",
    status: "coming-soon",
  },
  {
    id: "split",
    slug: "split",
    name: "Split PDF",
    description: "Divide a PDF into separate files by page ranges.",
    group: "organize",
    icon: "split",
    status: "coming-soon",
  },
  {
    id: "extract-pages",
    slug: "extract-pages",
    name: "Extract Pages",
    description: "Pull selected pages out into a clean new PDF.",
    group: "organize",
    icon: "extract",
    status: "coming-soon",
  },
  {
    id: "rotate",
    slug: "rotate",
    name: "Rotate PDF",
    description: "Turn individual pages or rotate an entire document.",
    group: "organize",
    icon: "rotate",
    status: "coming-soon",
  },
  {
    id: "reorder-delete",
    slug: "reorder-delete",
    name: "Reorder & Delete Pages",
    description: "Rearrange pages freely or remove ones you do not need.",
    group: "organize",
    icon: "reorder",
    status: "coming-soon",
  },
  {
    id: "images-to-pdf",
    slug: "images-to-pdf",
    name: "Images to PDF",
    description: "Convert JPG and PNG images into a single PDF file.",
    group: "convert",
    icon: "images-to-pdf",
    status: "coming-soon",
  },
  {
    id: "pdf-to-images",
    slug: "pdf-to-images",
    name: "PDF to Images",
    description: "Export PDF pages as crisp PNG or JPG image files.",
    group: "convert",
    icon: "pdf-to-images",
    status: "coming-soon",
  },
  {
    id: "page-numbers",
    slug: "page-numbers",
    name: "Page Numbers",
    description: "Add clean, customizable numbering to every page.",
    group: "edit",
    icon: "page-numbers",
    status: "coming-soon",
  },
  {
    id: "watermark",
    slug: "watermark",
    name: "Watermark",
    description: "Stamp subtle text watermarks across your PDF pages.",
    group: "edit",
    icon: "watermark",
    status: "coming-soon",
  },
  {
    id: "sign",
    slug: "sign",
    name: "Sign PDF",
    description: "Draw or place your signature onto any document page.",
    group: "edit",
    icon: "sign",
    status: "coming-soon",
  },
  {
    id: "compress",
    slug: "compress",
    name: "Compress PDF",
    description: "Shrink PDF file size locally without uploading anything.",
    group: "optimize",
    icon: "compress",
    status: "coming-soon",
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function getToolGroupLabel(group: ToolGroup): string {
  return TOOL_GROUPS.find((entry) => entry.id === group)?.label ?? group;
}
