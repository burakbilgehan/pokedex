import { STAT_COLORS, STAT_LABELS } from '../../utils/constants';
import styles from './StatBar.module.css';

interface StatBarProps {
  name: string;
  value: number;
  maxValue?: number;
}

export function StatBar({ name, value, maxValue = 255 }: StatBarProps) {
  const label = STAT_LABELS[name] ?? name.toUpperCase();
  const color = STAT_COLORS[name] ?? '#5b8dee';
  const percentage = Math.min((value / maxValue) * 100, 100);

  return (
    <div className={styles.statBar}>
      <span className={styles.statLabel}>{label}</span>
      <div className={styles.statTrack}>
        <div
          className={styles.statFill}
          style={{ width: `${percentage}%`, backgroundColor: color }}
        />
      </div>
      <span className={styles.statValue}>{value}</span>
    </div>
  );
}
