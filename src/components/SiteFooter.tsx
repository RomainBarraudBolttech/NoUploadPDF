export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200/80 bg-white/70">
      <div
        className={
          "mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 " +
          "px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8"
        }
      >
        <p className="font-medium text-slate-700">NoUploadPDF</p>
        <p>All processing stays local in your browser. Zero server uploads.</p>
      </div>
    </footer>
  );
}
