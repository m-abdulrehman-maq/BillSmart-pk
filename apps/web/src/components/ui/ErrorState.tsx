import { EmptyState } from "@/components/ui/EmptyState";

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <EmptyState
      icon="alert"
      title="Could not load this page"
      description={message}
      action={
        onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 text-sm font-semibold text-brand-700 underline"
          >
            Try again
          </button>
        ) : null
      }
    />
  );
}
