import { PDF_ENGINE_ERROR_MESSAGES, PdfEngineError } from "./errors";
import { runPdfJob } from "./run-job";
import type { PdfEngineJobRequest, PdfEngineWorkerResponse } from "./types";

interface WorkerGlobalScopeLike {
  onmessage: ((event: MessageEvent<PdfEngineJobRequest>) => void) | null;
  postMessage(message: PdfEngineWorkerResponse, transfer: Transferable[]): void;
}

const workerScope = self as unknown as WorkerGlobalScopeLike;

function postResponse(
  message: PdfEngineWorkerResponse,
  transferables: Transferable[] = [],
) {
  workerScope.postMessage(message, transferables);
}

workerScope.onmessage = async (event: MessageEvent<PdfEngineJobRequest>) => {
  const request = event.data;

  try {
    const result = await runPdfJob(request, (percent, message) => {
      postResponse({
        type: "progress",
        jobId: request.jobId,
        percent,
        message,
      });
    });

    const bytes = result.bytes;
    const buffer =
      bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
        ? (bytes.buffer as ArrayBuffer)
        : bytes.slice().buffer;

    postResponse(
      {
        type: "result",
        jobId: request.jobId,
        fileName: result.fileName,
        mimeType: result.mimeType,
        buffer,
      },
      [buffer],
    );
  } catch (error) {
    if (error instanceof PdfEngineError) {
      postResponse({
        type: "error",
        jobId: request.jobId,
        code: error.code,
        message: error.message,
      });
      return;
    }

    postResponse({
      type: "error",
      jobId: request.jobId,
      code: "unknown",
      message: PDF_ENGINE_ERROR_MESSAGES.unknown,
    });
  }
};
