import Button from "./Button";

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-ink/10 ${className}`} />;
}

export function CardGridSkeleton({
  count = 6,
  height = "h-64",
  className = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
}) {
  return (
    <div className={className} aria-busy="true" aria-label="Đang tải">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className={`${height} rounded-lg`} />
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="animate-pop rounded-lg border border-brick/40 bg-brick/10 p-6 text-center"
    >
      <p className="font-semibold text-brick-deep">Không tải được dữ liệu</p>
      <p className="mt-1 text-sm text-brick-deep">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Thử lại
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="animate-fade-up border-y border-ink/10 px-6 py-14 text-center">
      <h2 className="font-serif text-2xl font-semibold text-ink">{title}</h2>
      {text && <p className="mx-auto mt-2 max-w-sm font-light text-ink/75">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl font-light text-ink/75">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-center gap-3 text-sm">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Trước
      </Button>
      <span className="text-ink/75">
        Trang {page}/{totalPages}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Sau
      </Button>
    </div>
  );
}
