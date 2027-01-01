"use client";

import { PdfEngineError, classifyPdfError, hasPdfHeader } from "./pdf-engine/errors";

export interface PageThumbnail {
  pageNumber: number;
  url: string;
}

export interface PdfInspectionResult {
  pageCount: number;
  thumbnails: PageThumbnail[];
}

const THUMBNAIL_TARGET_WIDTH = 160;

function canvasToBlobUrl(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(URL.createObjectURL(blob));
        } else {
          resolve(canvas.toDataURL("image/png"));
        }
      }, "image/png");
      return;
    }
    resolve(canvas.toDataURL("image/png"));
  });
}

export function revokeThumbnailUrls(thumbnails: PageThumbnail[]) {
  for (const item of thumbnails) {
    if (item.url.startsWith("blob:")) {
      URL.revokeObjectURL(item.url);
    }
  }
}

export async function inspectAndRenderThumbnails(
  file: File,
  signal?: AbortSignal,
): Promise<PdfInspectionResult> {
  const buffer = await file.arrayBuffer();
  if (signal?.aborted) {
    return { pageCount: 0, thumbnails: [] };
  }

  const bytes = new Uint8Array(buffer);
  if (!hasPdfHeader(bytes)) {
    throw new PdfEngineError("not-a-pdf");
  }

  const pdfjs = await import("pdfjs-dist");
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
  }

  const loadingTask = pdfjs.getDocument({ data: bytes });
  let doc: Awaited<typeof loadingTask.promise> | null = null;
  const thumbnails: PageThumbnail[] = [];

  try {
    doc = await loadingTask.promise;
    const pageCount = doc.numPages;

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
      if (signal?.aborted) {
        revokeThumbnailUrls(thumbnails);
        return { pageCount: 0, thumbnails: [] };
      }

      const page = await doc.getPage(pageNumber);
      const unscaled = page.getViewport({ scale: 1 });
      const scale =
        unscaled.width > 0 ? THUMBNAIL_TARGET_WIDTH / unscaled.width : 0.25;
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));

      await page.render({ canvas, viewport }).promise;
      page.cleanup();

      const url = await canvasToBlobUrl(canvas);
      thumbnails.push({ pageNumber, url });
    }

    return { pageCount, thumbnails };
  } catch (error) {
    revokeThumbnailUrls(thumbnails);
    throw new PdfEngineError(classifyPdfError(error));
  } finally {
    if (doc) {
      await doc.cleanup();
    }
    await loadingTask.destroy();
  }
}
