import { AlertCircle, RefreshCw } from 'lucide-react';

interface DataErrorBannerProps {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
}

export function DataErrorBanner({
  message,
  onRetry,
  isRetrying = false,
}: DataErrorBannerProps) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
          <div className="space-y-1">
            <h3 className="text-[14px] font-semibold text-amber-950">
              Chưa tải được dữ liệu từ Google Sheets
            </h3>
            <p className="text-[13px] leading-relaxed text-amber-800">{message}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRetrying ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isRetrying ? 'Đang tải...' : 'Thử tải lại'}</span>
        </button>
      </div>
    </div>
  );
}
