import styles from './RankChip.module.css'

export default function RankChip({ rank, showStole = false }) {
  return (
    <span className={styles.chip}>
      <span className={styles.dot} style={{ background: rank.color }} />
      <span className={styles.code}>{rank.code}</span>
      {showStole && <span className={styles.stole}>· {rank.stole}</span>}
    </span>
  )
}
