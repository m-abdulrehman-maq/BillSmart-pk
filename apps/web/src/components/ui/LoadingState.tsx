export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-line bg-cream-50 px-6 py-16 text-center text-sm text-ink-muted"
    >
      {label}
    </div>
  );
}
