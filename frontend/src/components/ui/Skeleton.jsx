// Hard-edged loading placeholder. The visible label is kept for screen readers so the
// original "Loading ..." text is still announced.
export default function SkeletonList({ label = 'Loading...', rows = 3 }) {
  return (
    <div className="skeleton-list" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton" aria-hidden="true"><i /></div>
      ))}
    </div>
  );
}
