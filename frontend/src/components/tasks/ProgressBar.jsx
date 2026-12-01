export default function ProgressBar({ progress = 0 }) {
  return (
    <div className="pbar-wrap">
      <div
        className="pbar"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${progress}% completed`}
      >
        <div className="pbar__fill" data-done={progress === 100} style={{ width: `${progress}%` }} />
      </div>
      <span className="pbar__label">{progress}% completed</span>
    </div>
  );
}
