export type PdfEngineErrorCode =
  | "not-a-pdf"
  | "damaged-pdf"
  | "password-locked"
  | "tool-not-built"
  | "job-in-progress"
  | "unknown";

export const PDF_ENGINE_ERROR_MESSAGES: Record<PdfEngineErrorCode, string> = {
  "not-a-pdf":
    "That file is not a PDF. Choose a .pdf file and try again.",
  "damaged-pdf":
    "This PDF file looks damaged and could not be read. Export or save a fresh copy, then add it again.",
  "password-locked":
    "This PDF is locked with a password. Unlock it in a PDF viewer and save an unlocked copy before trying again.",
  "tool-not-built":
    "This tool isn't built yet. Check back soon or choose another tool from the menu.",
  "job-in-progress":
    "Another job is already running. Wait for it to finish before starting a new one.",
  unknown:
    "Something went wrong while working on your file. Start again or try another PDF.",
};

export class PdfEngineError extends Error {
  readonly code: PdfEngineErrorCode;

  constructor(code: PdfEngineErrorCode, customMessage?: string) {
    super(customMessage ?? PDF_ENGINE_ERROR_MESSAGES[code]);
    this.name = "PdfEngineError";
    this.code = code;
  }
}

const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-

export function hasPdfHeader(bytes: Uint8Array): boolean {
  const limit = Math.min(bytes.length, 1024);
  if (limit < PDF_SIGNATURE.length) {
    return false;
  }

  for (let offset = 0; offset <= limit - PDF_SIGNATURE.length; offset++) {
    let matched = true;
    for (let j = 0; j < PDF_SIGNATURE.length; j++) {
      if (bytes[offset + j] !== PDF_SIGNATURE[j]) {
        matched = false;
        break;
      }
    }
    if (matched) {
      return true;
    }
  }

  return false;
}

export function classifyPdfError(error: unknown): PdfEngineErrorCode {
  if (error instanceof PdfEngineError) {
    return error.code;
  }

  if (error && typeof error === "object") {
    const name = "name" in error ? String(error.name) : "";
    const message = "message" in error ? String(error.message) : "";

    if (
      name === "EncryptedPDFError" ||
      name === "PasswordException" ||
      /encrypted|password/i.test(message)
    ) {
      return "password-locked";
    }

    if (
      name === "MissingPDFHeaderError" ||
      /no pdf header|invalid pdf header/i.test(message)
    ) {
      return "not-a-pdf";
    }

    if (
      name === "InvalidPDFException" ||
      name === "FormatError" ||
      name.endsWith("ParsingError") ||
      name === "CorruptPageTreeError" ||
      name === "MissingCatalogError" ||
      name === "ReparseError"
    ) {
      return "damaged-pdf";
    }
  }

  return "damaged-pdf";
}
