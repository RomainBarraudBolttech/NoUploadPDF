import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolShell } from "@/components/ToolShell";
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

  return <ToolShell tool={tool} groupLabel={groupLabel} />;
}
