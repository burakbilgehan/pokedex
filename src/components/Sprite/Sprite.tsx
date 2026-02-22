import styles from './Sprite.module.css';

interface SpriteProps {
  src: string | null;
  alt: string;
  size?: number;
  className?: string;
}

export function Sprite({ src, alt, size = 96, className = '' }: SpriteProps) {
  if (!src) {
    return (
      <div
        className={`${styles.placeholder} ${className}`}
        style={{ width: size, height: size }}
      >
        ?
      </div>
    );
  }

  return (
    <div className={`${styles.sprite} ${className}`} style={{ width: size, height: size }}>
      <img
        className={styles.spriteImg}
        src={src}
        alt={alt}
        width={size}
        height={size}
        loading="lazy"
        data-pixelated="true"
      />
    </div>
  );
}
