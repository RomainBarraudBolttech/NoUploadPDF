import type { PdfEngineErrorCode } from "./errors";

export type PdfEngineJobOptions = Record<string, unknown>;

export interface PdfEngineFileInput {
  name: string;
  size: number;
  buffer: ArrayBuffer;
  transfer?: boolean;
}

export interface PdfEngineWorkerFile {
  name: string;
  size: number;
  buffer: ArrayBuffer;
}

export interface PdfEngineJobRequest {
  jobId: string;
  tool: string;
  files: PdfEngineWorkerFile[];
  options: PdfEngineJobOptions;
}

export interface PdfEngineProgressEvent {
  type: "progress";
  jobId: string;
  percent: number;
  message: string;
}

export interface PdfEngineResultEvent {
  type: "result";
  jobId: string;
  fileName: string;
  mimeType: string;
  buffer: ArrayBuffer;
}

export interface PdfEngineErrorEvent {
  type: "error";
  jobId: string;
  code: PdfEngineErrorCode;
  message: string;
}

export type PdfEngineWorkerResponse =
  | PdfEngineProgressEvent
  | PdfEngineResultEvent
  | PdfEngineErrorEvent;

export interface PdfEngineJobResult {
  fileName: string;
  mimeType: string;
  bytes: Uint8Array;
}

export interface PdfEngineRunParams {
  tool: string;
  files: PdfEngineFileInput[];
  options?: PdfEngineJobOptions;
  onProgress?: (percent: number, message: string) => void;
}
