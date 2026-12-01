import { useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw } from "lucide-react";
import { useState, type ReactNode } from "react";
import { getApiErrorMessage } from "../utils/apiError";

type Props = {
  isLoading: boolean;
  error: Error | null;
  children: ReactNode;
  empty?: ReactNode;
  isEmpty?: boolean;
};

export function QueryState({
  isLoading,
  error,
  children,
  empty,
  isEmpty,
}: Props) {
  const queryClient = useQueryClient();
  const [retrying, setRetrying] = useState(false);

  const retry = async () => {
    setRetrying(true);
    try {
      await queryClient.refetchQueries({
        type: "active",
        predicate: (query) => query.state.status === "error",
      });
    } finally {
      setRetrying(false);
    }
  };

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center justify-center gap-2 py-12 text-on-surface-variant"
      >
        <Loader2 size={20} className="animate-spin" aria-hidden />
        Đang tải…
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-error/30 bg-surface-container-lowest p-4 text-sm text-error"
      >
        <p>
          Không tải được dữ liệu:{" "}
          {getApiErrorMessage(error, "Vui lòng thử lại sau.")}
        </p>
        <button
          type="button"
          onClick={() => void retry()}
          disabled={retrying}
          aria-busy={retrying}
          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-error/40 bg-surface-container-lowest px-3 text-sm font-medium text-error transition-colors hover:bg-error/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          <RefreshCw
            size={15}
            className={retrying ? "animate-spin" : undefined}
            aria-hidden
          />
          {retrying ? "Đang thử lại…" : "Thử lại"}
        </button>
      </div>
    );
  }

  if (isEmpty && empty) return <>{empty}</>;

  return <>{children}</>;
}
