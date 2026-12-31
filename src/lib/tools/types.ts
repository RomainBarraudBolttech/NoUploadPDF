export type ToolStatus = "coming-soon" | "ready";

export type ToolGroup = "organize" | "convert" | "edit" | "optimize";

export type ToolIconKey =
  | "merge"
  | "split"
  | "extract"
  | "rotate"
  | "reorder"
  | "images-to-pdf"
  | "pdf-to-images"
  | "page-numbers"
  | "watermark"
  | "sign"
  | "compress";

export interface ToolDefinition {
  id: string;
  slug: string;
  name: string;
  description: string;
  group: ToolGroup;
  icon: ToolIconKey;
  status: ToolStatus;
}
