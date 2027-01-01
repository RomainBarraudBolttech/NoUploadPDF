import { PdfEngineError } from "./errors";
import type {
  PdfEngineJobRequest,
  PdfEngineJobResult,
  PdfEngineRunParams,
  PdfEngineWorkerResponse,
} from "./types";

interface ActiveJob {
  jobId: string;
  onProgress?: (percent: number, message: string) => void;
  resolve: (result: PdfEngineJobResult) => void;
  reject: (error: PdfEngineError) => void;
}

export class PdfEngineClient {
  private worker: Worker | null = null;
  private activeJob: ActiveJob | null = null;
  private nextJobNumber = 1;

  isRunning(): boolean {
    return this.activeJob !== null;
  }

  private ensureWorker(): Worker {
    if (this.worker) {
      return this.worker;
    }

    const worker = new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    });

    worker.onmessage = (event: MessageEvent<PdfEngineWorkerResponse>) => {
      const payload = event.data;
      const current = this.activeJob;
      if (!current || current.jobId !== payload.jobId) {
        return;
      }

      if (payload.type === "progress") {
        current.onProgress?.(payload.percent, payload.message);
        return;
      }

      this.activeJob = null;
      if (payload.type === "result") {
        current.resolve({
          fileName: payload.fileName,
          mimeType: payload.mimeType,
          bytes: new Uint8Array(payload.buffer),
        });
        return;
      }

      current.reject(new PdfEngineError(payload.code, payload.message));
    };

    worker.onerror = () => {
      const current = this.activeJob;
      this.activeJob = null;
      this.disposeWorker();
      current?.reject(new PdfEngineError("unknown"));
    };

    this.worker = worker;
    return worker;
  }

  private disposeWorker() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  runJob(params: PdfEngineRunParams): Promise<PdfEngineJobResult> {
    if (this.activeJob) {
      return Promise.reject(new PdfEngineError("job-in-progress"));
    }

    const jobId = `job-${this.nextJobNumber++}`;
    const transferables: Transferable[] = [];

    const workerFiles = params.files.map((file) => {
      if (file.transfer === false) {
        return {
          name: file.name,
          size: file.size,
          buffer: file.buffer.slice(0),
        };
      }
      transferables.push(file.buffer);
      return {
        name: file.name,
        size: file.size,
        buffer: file.buffer,
      };
    });

    const request: PdfEngineJobRequest = {
      jobId,
      tool: params.tool,
      files: workerFiles,
      options: params.options ?? {},
    };

    return new Promise<PdfEngineJobResult>((resolve, reject) => {
      this.activeJob = {
        jobId,
        onProgress: params.onProgress,
        resolve,
        reject,
      };

      try {
        const worker = this.ensureWorker();
        worker.postMessage(request, transferables);
      } catch {
        this.activeJob = null;
        reject(new PdfEngineError("unknown"));
      }
    });
  }

  reset() {
    if (this.activeJob) {
      const current = this.activeJob;
      this.activeJob = null;
      current.reject(new PdfEngineError("unknown", "Job cancelled."));
    }
    this.disposeWorker();
  }
}
