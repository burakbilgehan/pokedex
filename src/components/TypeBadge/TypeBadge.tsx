import type { PokemonTypeName } from '../../types';
import { TYPE_COLORS } from '../../utils/constants';
import styles from './TypeBadge.module.css';

interface TypeBadgeProps {
  type: PokemonTypeName;
  onClick?: () => void;
  selected?: boolean;
}

export function TypeBadge({ type, onClick, selected }: TypeBadgeProps) {
  const color = TYPE_COLORS[type];
  const style = {
    backgroundColor: color,
    opacity: selected === false ? 0.4 : 1,
    cursor: onClick ? 'pointer' : 'default',
  };

  if (onClick) {
    return (
      <button
        className={styles.typeBadge}
        style={style}
        onClick={onClick}
        type="button"
        aria-pressed={selected}
      >
        {type}
      </button>
    );
  }

  return (
    <span className={styles.typeBadge} style={style}>
      {type}
    </span>
  );
}
