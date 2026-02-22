import type { ReactNode } from 'react';
import styles from './DSFrame.module.css';

interface DSFrameProps {
  title?: string;
  headerRight?: ReactNode;
  children: ReactNode;
  variant?: 'default' | 'inset';
  className?: string;
}

export function DSFrame({ title, headerRight, children, variant = 'default', className = '' }: DSFrameProps) {
  const frameClass = variant === 'inset' ? styles.frameInset : styles.frame;

  return (
    <div className={`${frameClass} ${className}`}>
      {title && (
        <div className={styles.frameHeader}>
          <span>{title}</span>
          {headerRight && <span>{headerRight}</span>}
        </div>
      )}
      <div className={styles.frameBody}>
        {children}
      </div>
    </div>
  );
}
