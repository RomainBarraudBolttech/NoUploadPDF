import { PDFDocument } from "@cantoo/pdf-lib";
import { PdfEngineError, classifyPdfError, hasPdfHeader } from "./errors";

export async function validatePdfBytes(bytes: Uint8Array): Promise<number> {
  if (!hasPdfHeader(bytes)) {
    throw new PdfEngineError("not-a-pdf");
  }

  try {
    const doc = await PDFDocument.load(bytes);
    return doc.getPageCount();
  } catch (error) {
    throw new PdfEngineError(classifyPdfError(error));
  }
}
