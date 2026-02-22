import styles from './ErrorMessage.module.css';

interface ErrorMessageProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message = 'Something went wrong!', onRetry }: ErrorMessageProps) {
  return (
    <div className={styles.error} role="alert">
      <div className={styles.icon}>!</div>
      <p className={styles.message}>{message}</p>
      {onRetry && (
        <button className={styles.retryButton} onClick={onRetry} type="button">
          RETRY
        </button>
      )}
    </div>
  );
}
