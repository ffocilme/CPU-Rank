import members from '../data/members.json'
import ranks from '../data/ranks.json'
import badgeDefs from '../data/badges.json'
import generaciones from '../data/generaciones.json'
import styles from './Home.module.css'
import Avatar from '../components/Avatar'
import RankChip from '../components/RankChip'
import { badgeImage } from '../utils/badgeImage'

const STATS = [
  { value: members.length,       label: 'Miembros activos' },
  { value: Object.keys(badgeDefs).length, label: 'Badges disponibles' },
  { value: generaciones.length,  label: 'Generaciones' },
  { value: generaciones.flatMap(g => g.equipos).length, label: 'Equipos ICPC' },
]

const TOP_MEMBERS = [...members]
  .sort((a, b) => b.rankLevel - a.rankLevel)
  .slice(0, 4)

const RECENT_BADGES = members
  .flatMap(m => m.badges.map(b => ({ ...b, memberName: m.name, memberLevel: m.rankLevel })))
  .sort((a, b) => new Date(b.acquired) - new Date(a.acquired))
  .slice(0, 5)

export default function Home({ onNav, onOpenProfile }) {
  return (
    <div className={styles.page}>

      {/* ── HERO ── */}
      <section className={styles.hero}>
        <p className={styles.eyebrow}>// Competitive Programming UPAEP</p>
        <h1 className={styles.heroTitle}>
          CPU<span className={styles.gt}>&gt;</span>
        </h1>
        <p className={styles.heroSub}>
          La comunidad de programación competitiva de la UPAEP. Activa desde 2015,
          entrenamos, competimos y crecemos juntos.
        </p>
        <div className={styles.heroCtas}>
          <button className={styles.ctaPrimary} onClick={() => onNav('members')}>
            Ver miembros →
          </button>
          <button className={styles.ctaSecondary} onClick={() => onNav('teams')}>
            Historia del club
          </button>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className={styles.statsRow}>
        {STATS.map(s => (
          <div key={s.label} className={styles.statCard}>
            <span className={styles.statVal}>{s.value}</span>
            <span className={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </section>

      <div className={styles.grid2}>
        {/* ── TOP MEMBERS ── */}
        <section className={styles.box}>
          <div className={styles.boxHdr}>
            <h2 className={styles.boxTitle}>Top miembros</h2>
            <button className={styles.boxLink} onClick={() => onNav('members')}>Ver todos →</button>
          </div>
          <div className={styles.topList}>
            {TOP_MEMBERS.map(m => {
              const rank = ranks[m.rankLevel]
              return (
                <button key={m.id} className={styles.topRow} onClick={() => onOpenProfile(m)}>
                  <Avatar name={m.name} src={m.avatar} size={38} borderColor={rank.color} />
                  <div className={styles.topInfo}>
                    <span className={styles.topName}>{m.name}</span>
                    {m.job && <span className={styles.topJob}>{m.job.title} · {m.job.company}</span>}
                  </div>
                  <RankChip rank={rank} showStole />
                </button>
              )
            })}
          </div>
        </section>

        {/* ── RECENT BADGES ── */}
        <section className={styles.box}>
          <div className={styles.boxHdr}>
            <h2 className={styles.boxTitle}>Badges recientes</h2>
            <button className={styles.boxLink} onClick={() => onNav('badges')}>Ver todos →</button>
          </div>
          <div className={styles.recentBadges}>
            {RECENT_BADGES.map((b, i) => {
              const def = badgeDefs[b.id]
              const rank = ranks[b.memberLevel]
              if (!def) return null
              return (
                <div key={i} className={styles.recentBadgeRow}>
                  <img className={styles.recentIcon} src={badgeImage(def, b.id)} alt="" />
                  <div className={styles.recentInfo}>
                    <span className={styles.recentTitle}>{def.title}</span>
                    <span className={styles.recentMember}>{b.memberName}</span>
                  </div>
                  <span className={styles.recentDate}>
                    {new Date(b.acquired + 'T12:00:00').toLocaleDateString('es-MX', { month: 'short', year: 'numeric' })}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      {/* ── RANK LADDER ── */}
      <section className={styles.box} style={{ marginTop: 16 }}>
        <div className={styles.boxHdr}>
          <h2 className={styles.boxTitle}>Escalera de rangos UPC</h2>
        </div>
        <div className={styles.rankLadder}>
          {ranks.map(r => (
            <div key={r.level} className={styles.rankStep} style={{ borderTopColor: r.color }}>
              <div className={styles.rankStepHead}>
                <span className={styles.rankStepDot} style={{ background: r.color }} />
                <span className={styles.rankStepCode}>{r.code}</span>
              </div>
              <strong className={styles.rankStepName}>{r.name}</strong>
              <span className={styles.rankStepStole} style={{ color: r.color }}>{r.stole}</span>
              <p className={styles.rankStepReq}>{r.req}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  )
}
