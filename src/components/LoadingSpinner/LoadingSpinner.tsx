import styles from './LoadingSpinner.module.css';

interface LoadingSpinnerProps {
  text?: string;
}

export function LoadingSpinner({ text = 'Loading...' }: LoadingSpinnerProps) {
  return (
    <div className={styles.spinner} role="status" aria-label={text}>
      <div className={styles.pokeball} />
      <span className={styles.text}>{text}</span>
    </div>
  );
}

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  lines?: number;
}

export function Skeleton({ width = '100%', height = 12, lines = 1 }: SkeletonProps) {
  if (lines > 1) {
    return (
      <div>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={`${styles.skeleton} ${styles.skeletonLine}`}
            style={{ width: i === lines - 1 ? '60%' : width }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`${styles.skeleton} ${styles.skeletonRect}`}
      style={{ width, height }}
    />
  );
}
