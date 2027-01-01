"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Download,
  FileText,
  Lock,
  Play,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { PdfEngineClient } from "@/lib/pdf-engine/client";
import {
  PDF_ENGINE_ERROR_MESSAGES,
  PdfEngineError,
} from "@/lib/pdf-engine/errors";
import {
  type PageThumbnail,
  inspectAndRenderThumbnails,
  revokeThumbnailUrls,
} from "@/lib/pdf-thumbnails";
import type { ToolDefinition } from "@/lib/tools/types";
import { ToolIcon } from "./ToolIcon";

interface ToolShellProps {
  tool: ToolDefinition;
  groupLabel: string;
  children?: React.ReactNode;
}

interface LoadedPdfFile {
  id: string;
  file: File;
  pageCount: number | null;
  thumbnails: PageThumbnail[];
  isLoading: boolean;
}

interface JobDownloadResult {
  fileName: string;
  url: string;
  size: number;
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 100 ? 0 : 1)} MB`;
}

function isLikelyPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  );
}

export function ToolShell({ tool, groupLabel, children }: ToolShellProps) {
  const [files, setFiles] = useState<LoadedPdfFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("Ready");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<JobDownloadResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const engineRef = useRef<PdfEngineClient | null>(null);
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  const filesRef = useRef<LoadedPdfFile[]>([]);
  const resultUrlRef = useRef<string | null>(null);
  const nextFileIdRef = useRef(1);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  const revokeResultUrl = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    const controllers = abortControllersRef.current;
    return () => {
      for (const controller of controllers.values()) {
        controller.abort();
      }
      controllers.clear();
      for (const entry of filesRef.current) {
        revokeThumbnailUrls(entry.thumbnails);
      }
      revokeResultUrl();
      engineRef.current?.reset();
    };
  }, [revokeResultUrl]);

  function getEngine(): PdfEngineClient {
    if (!engineRef.current) {
      engineRef.current = new PdfEngineClient();
    }
    return engineRef.current;
  }

  function handleFilesAdded(incoming: FileList | File[]) {
    if (isRunning) {
      setErrorMessage(PDF_ENGINE_ERROR_MESSAGES["job-in-progress"]);
      return;
    }

    const list = Array.from(incoming);
    if (list.length === 0) {
      return;
    }

    setErrorMessage(null);
    revokeResultUrl();
    setResult(null);
    setProgress(0);
    setProgressLabel("Ready");

    for (const file of list) {
      if (!isLikelyPdfFile(file)) {
        setErrorMessage(PDF_ENGINE_ERROR_MESSAGES["not-a-pdf"]);
        continue;
      }

      const id = `pdf-${nextFileIdRef.current++}`;
      const controller = new AbortController();
      abortControllersRef.current.set(id, controller);

      const pendingEntry: LoadedPdfFile = {
        id,
        file,
        pageCount: null,
        thumbnails: [],
        isLoading: true,
      };

      setFiles((prev) => [...prev, pendingEntry]);

      void inspectAndRenderThumbnails(file, controller.signal)
        .then((inspection) => {
          if (controller.signal.aborted) {
            revokeThumbnailUrls(inspection.thumbnails);
            return;
          }
          abortControllersRef.current.delete(id);
          setFiles((prev) =>
            prev.map((item) =>
              item.id === id
                ? {
                    ...item,
                    pageCount: inspection.pageCount,
                    thumbnails: inspection.thumbnails,
                    isLoading: false,
                  }
                : item,
            ),
          );
        })
        .catch((error) => {
          abortControllersRef.current.delete(id);
          setFiles((prev) => prev.filter((item) => item.id !== id));
          if (controller.signal.aborted) {
            return;
          }
          if (error instanceof PdfEngineError) {
            setErrorMessage(error.message);
          } else {
            setErrorMessage(PDF_ENGINE_ERROR_MESSAGES["damaged-pdf"]);
          }
        });
    }
  }

  function handleRemoveFile(id: string) {
    if (isRunning) {
      return;
    }

    const controller = abortControllersRef.current.get(id);
    if (controller) {
      controller.abort();
      abortControllersRef.current.delete(id);
    }

    setFiles((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        revokeThumbnailUrls(target.thumbnails);
      }
      return prev.filter((item) => item.id !== id);
    });

    revokeResultUrl();
    setResult(null);
    setProgress(0);
    setProgressLabel("Ready");
  }

  function handleStartAgain() {
    for (const controller of abortControllersRef.current.values()) {
      controller.abort();
    }
    abortControllersRef.current.clear();

    for (const entry of files) {
      revokeThumbnailUrls(entry.thumbnails);
    }

    revokeResultUrl();
    engineRef.current?.reset();

    setFiles([]);
    setResult(null);
    setErrorMessage(null);
    setIsRunning(false);
    setProgress(0);
    setProgressLabel("Ready");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleRunTool() {
    if (isRunning || files.length === 0) {
      return;
    }

    setIsRunning(true);
    setErrorMessage(null);
    revokeResultUrl();
    setResult(null);
    setProgress(5);
    setProgressLabel("Preparing files...");

    try {
      const engineFiles = await Promise.all(
        files.map(async (entry) => ({
          name: entry.file.name,
          size: entry.file.size,
          buffer: await entry.file.arrayBuffer(),
          transfer: true,
        })),
      );

      const jobResult = await getEngine().runJob({
        tool: tool.slug,
        files: engineFiles,
        options: {},
        onProgress: (percent, message) => {
          setProgress(percent);
          setProgressLabel(message);
        },
      });

      const blobBytes = new Uint8Array(jobResult.bytes.byteLength);
      blobBytes.set(jobResult.bytes);
      const blob = new Blob([blobBytes], { type: jobResult.mimeType });
      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;

      setResult({
        fileName: jobResult.fileName,
        url,
        size: jobResult.bytes.byteLength,
      });
      setProgress(100);
      setProgressLabel("Finished");
    } catch (error) {
      setProgress(0);
      setProgressLabel("Stopped");
      if (error instanceof PdfEngineError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage(PDF_ENGINE_ERROR_MESSAGES.unknown);
      }
    } finally {
      setIsRunning(false);
    }
  }

  const isReady = tool.status === "ready";
  const anyFileLoading = files.some((entry) => entry.isLoading);
  const canRun = files.length > 0 && !anyFileLoading && !isRunning;
  const hasResettableState =
    files.length > 0 || result !== null || errorMessage !== null || isRunning;

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Link
        href="/"
        className={
          "inline-flex items-center gap-1.5 rounded-lg text-sm font-medium " +
          `text-slate-600 transition-colors hover:text-slate-900 ${FOCUS_RING}`
        }
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to all tools</span>
      </Link>

      <section className="mt-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl " +
                "border border-sky-100 bg-sky-50/80 text-sky-700"
              }
            >
              <ToolIcon icon={tool.icon} className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={
                    "inline-flex items-center rounded-full border border-slate-200 " +
                    "bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                  }
                >
                  {groupLabel}
                </span>
                {isReady ? (
                  <span
                    className={
                      "inline-flex items-center rounded-full border border-emerald-200 " +
                      "bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700"
                    }
                  >
                    Ready
                  </span>
                ) : (
                  <span
                    className={
                      "inline-flex items-center rounded-full border border-slate-200 " +
                      "bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                    }
                  >
                    Coming soon
                  </span>
                )}
              </div>
              <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                {tool.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{tool.description}</p>
            </div>
          </div>

          <div
            className={
              "inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 " +
              "bg-emerald-50/80 px-3 py-1 text-xs font-medium text-emerald-800"
            }
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% browser-based</span>
          </div>
        </div>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (!isRunning) {
              setIsDragging(true);
            }
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setIsDragging(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            if (event.dataTransfer.files.length > 0) {
              handleFilesAdded(event.dataTransfer.files);
            }
          }}
          className={
            "mt-6 rounded-2xl border-2 border-dashed p-6 text-center transition-colors " +
            (isDragging
              ? "border-sky-600 bg-sky-50/70"
              : "border-slate-300/90 bg-slate-50/70 hover:border-sky-300")
          }
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            tabIndex={-1}
            aria-hidden="true"
            disabled={isRunning}
            onChange={(event) => {
              if (event.target.files) {
                handleFilesAdded(event.target.files);
              }
              event.target.value = "";
            }}
            className="sr-only"
          />

          <div
            className={
              "mx-auto flex h-11 w-11 items-center justify-center rounded-xl " +
              "border border-sky-100 bg-white text-sky-700 shadow-2xs"
            }
          >
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-900">
            Drag and drop PDF files here
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Files stay on your computer and are never uploaded.
          </p>
          <button
            type="button"
            disabled={isRunning}
            onClick={() => fileInputRef.current?.click()}
            className={
              "mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 " +
              "text-sm font-medium text-white shadow-2xs transition-colors " +
              `hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`
            }
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Choose PDF files</span>
          </button>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <p className="flex-1">{errorMessage}</p>
          </div>
        ) : null}

        {files.length > 0 ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Selected files ({files.length})
              </h2>
            </div>

            <ul className="space-y-4">
              {files.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div
                        className={
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg " +
                          "border border-sky-100 bg-sky-50 text-sky-700"
                        }
                      >
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {entry.file.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatFileSize(entry.file.size)} ·{" "}
                          {entry.isLoading || entry.pageCount === null
                            ? "Reading pages..."
                            : `${entry.pageCount} ${
                                entry.pageCount === 1 ? "page" : "pages"
                              }`}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={() => handleRemoveFile(entry.id)}
                      aria-label={`Remove ${entry.file.name}`}
                      className={
                        "inline-flex items-center gap-1 rounded-lg border border-slate-200 " +
                        "bg-white px-2.5 py-1 text-xs font-medium text-slate-600 " +
                        "hover:bg-slate-100 hover:text-slate-900 " +
                        `disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>

                  {entry.thumbnails.length > 0 ? (
                    <div
                      className={
                        "mt-3 grid max-h-72 grid-cols-3 gap-2.5 overflow-y-auto " +
                        "rounded-lg border border-slate-200/80 bg-white p-2.5 " +
                        "sm:grid-cols-5 md:grid-cols-6"
                      }
                    >
                      {entry.thumbnails.map((thumb) => (
                        <div
                          key={thumb.pageNumber}
                          className="flex flex-col items-center gap-1"
                        >
                          <div
                            className={
                              "flex aspect-[3/4] w-full items-center justify-center " +
                              "overflow-hidden rounded-md border border-slate-200 bg-slate-50"
                            }
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={thumb.url}
                              alt={`${entry.file.name} page ${thumb.pageNumber}`}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <span className="text-[11px] font-medium text-slate-500">
                            Page {thumb.pageNumber}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {children ? <div className="mt-5">{children}</div> : null}

        <div className="mt-6 rounded-xl border border-slate-200/90 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600">
            <span>{progressLabel}</span>
            <span>{progress}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="PDF job progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200"
          >
            <div
              className="h-full rounded-full bg-sky-700 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={!canRun}
                onClick={() => void handleRunTool()}
                className={
                  "inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 " +
                  "text-sm font-medium text-white shadow-2xs transition-colors " +
                  `hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`
                }
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{isRunning ? "Working..." : `Run ${tool.name}`}</span>
              </button>

              {result ? (
                <a
                  href={result.url}
                  download={result.fileName}
                  className={
                    "inline-flex items-center gap-2 rounded-xl border border-emerald-200 " +
                    "bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800 " +
                    `transition-colors hover:bg-emerald-100 ${FOCUS_RING}`
                  }
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className={
                    "inline-flex items-center gap-2 rounded-xl border border-slate-200 " +
                    "bg-white px-4 py-2 text-sm font-medium text-slate-400 " +
                    "cursor-not-allowed"
                  }
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download</span>
                </button>
              )}
            </div>

            {hasResettableState ? (
              <button
                type="button"
                onClick={handleStartAgain}
                className={
                  "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 " +
                  "bg-white px-3.5 py-2 text-sm font-medium text-slate-700 " +
                  `transition-colors hover:bg-slate-100 ${FOCUS_RING}`
                }
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Start again</span>
              </button>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
