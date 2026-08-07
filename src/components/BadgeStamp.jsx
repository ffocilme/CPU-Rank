import { useState, useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { fmtDate } from '../utils'
import styles from './BadgeStamp.module.css'
import { badgeImage } from '../utils/badgeImage'

function Tooltip({ def, badgeId, acquired, anchorRef }) {
  const [pos, setPos] = useState({ top: 0, left: 0, below: false })
  const ttRef = useRef(null)

  const reposition = useCallback(() => {
    if (!anchorRef.current || !ttRef.current) return
    const r = anchorRef.current.getBoundingClientRect()
    const tw = 216
    const th = ttRef.current.offsetHeight || 140
    let left = r.left + r.width / 2 - tw / 2
    let top = r.top - th - 10
    const below = top < 8
    if (below) top = r.bottom + 10
    left = Math.max(8, Math.min(left, window.innerWidth - tw - 8))
    setPos({ top, left, below })
  }, [anchorRef])

  useEffect(() => {
    reposition()
    window.addEventListener('scroll', reposition, true)
    window.addEventListener('resize', reposition)
    return () => {
      window.removeEventListener('scroll', reposition, true)
      window.removeEventListener('resize', reposition)
    }
  }, [reposition])

  return createPortal(
    <div
      ref={ttRef}
      className={`${styles.tooltip} ${styles.below ? styles.arrowUp : styles.arrowDown}`}
      style={{ top: pos.top, left: pos.left, '--arrow-dir': pos.below ? 'up' : 'down' }}
    >
      <img className={styles.ttIcon} src={badgeImage(def, badgeId)} alt="" />
      <div className={styles.ttTitle}>{def.title}</div>
      <div className={styles.ttDesc}>{def.desc}</div>
      {acquired && (
        <div className={styles.ttDate}>Obtenido: {fmtDate(acquired)}</div>
      )}
    </div>,
    document.body
  )
}

export default function BadgeStamp({ badgeDef, badgeId, acquired, size = 76 }) {
  const [hovered, setHovered] = useState(false)
  const ref = useRef(null)

  return (
    <div
      ref={ref}
      className={styles.stamp}
      style={{ '--sc': badgeDef.color, '--sz': size + 'px' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={styles.face}><img src={badgeImage(badgeDef, badgeId)} alt="" /></div>
      <span className={styles.label}>{badgeDef.label}</span>
      {hovered && <Tooltip def={badgeDef} badgeId={badgeId} acquired={acquired} anchorRef={ref} />}
    </div>
  )
}
