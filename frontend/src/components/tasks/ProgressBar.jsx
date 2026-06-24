export default function ProgressBar({ progress = 0 }) {
  const color = progress === 100 ? 'var(--color-success)' : 'var(--color-primary)';

  return (
    <div>
      <div
        style={{
          height: 8,
          borderRadius: 6,
          background: '#e2e8f0',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progress}%`,
            background: color,
            borderRadius: 6,
            transition: 'width 0.25s ease',
          }}
        />
      </div>
      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{progress}% completed</span>
    </div>
  );
}
