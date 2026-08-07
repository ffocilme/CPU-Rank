import { getInitials } from '../utils'
import styles from './Avatar.module.css'

export default function Avatar({ name, src, size = 44, borderColor, className = '' }) {
  const style = {
    width: size,
    height: size,
    minWidth: size,
    borderColor: borderColor || 'var(--border)',
  }

  if (src) {
    return (
      <img
        className={`${styles.avatar} ${className}`}
        src={src}
        alt={`Avatar de ${name}`}
        style={style}
      />
    )
  }

  return (
    <span
      className={`${styles.initials} ${className}`}
      aria-hidden="true"
      style={{ ...style, fontSize: size * 0.33 }}
    >
      {getInitials(name)}
    </span>
  )
}
