import { PdfEngineError } from "./errors";
import type { PdfEngineJobRequest, PdfEngineJobResult } from "./types";
import { validatePdfBytes } from "./validate-pdf";

export type ProgressReporter = (percent: number, message: string) => void;

export async function runPdfJob(
  request: PdfEngineJobRequest,
  reportProgress: ProgressReporter,
): Promise<PdfEngineJobResult> {
  const totalFiles = request.files.length;
  if (totalFiles === 0) {
    throw new PdfEngineError("unknown", "Add at least one PDF file first.");
  }

  for (let index = 0; index < totalFiles; index++) {
    const file = request.files[index];
    const percent = Math.round(((index + 0.5) / totalFiles) * 50);
    reportProgress(percent, `Checking ${file.name}...`);
    await validatePdfBytes(new Uint8Array(file.buffer));
  }

  reportProgress(75, `Preparing ${request.tool}...`);
  throw new PdfEngineError("tool-not-built");
}
