import { useState, useMemo } from 'react'
import badgeDefs from '../data/badges.json'
import members from '../data/members.json'
import ranks from '../data/ranks.json'
import Avatar from '../components/Avatar'
import RankChip from '../components/RankChip'
import BadgeStamp from '../components/BadgeStamp'
import { fmtDate } from '../utils'
import styles from './Badges.module.css'
import { badgeImage } from '../utils/badgeImage'

export default function Badges({ onOpenProfile }) {
  const [search, setSearch]   = useState('')
  const [selected, setSelected] = useState(null)

  const badgeList = Object.entries(badgeDefs).map(([id, def]) => {
    const holders = members
      .filter(m => m.badges.some(b => b.id === id))
      .map(m => ({
        ...m,
        acquired: m.badges.find(b => b.id === id)?.acquired,
      }))
      .sort((a, b) => new Date(a.acquired) - new Date(b.acquired))
    return { id, ...def, holders, count: holders.length }
  })

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return badgeList.filter(b => !q || b.title.toLowerCase().includes(q) || b.label.toLowerCase().includes(q) || b.desc.toLowerCase().includes(q))
  }, [search, badgeList])

  const activeBadge = selected ? badgeList.find(b => b.id === selected) : null

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <p className={styles.eyebrow}>// badges</p>
        <h1>Colección de <em>badges</em></h1>
        <p>Logros y reconocimientos ganados por los miembros del club.</p>
      </div>

      <div className={styles.layout}>
        {/* LEFT: badge list */}
        <section>
          <div className={styles.searchWrap}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input className={styles.searchInput} type="search"
              placeholder="Buscar badge…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          <div className={styles.badgeList}>
            {filtered.map(b => (
              <button
                key={b.id}
                className={`${styles.badgeRow} ${selected === b.id ? styles.badgeRowActive : ''}`}
                onClick={() => setSelected(b.id)}
                style={{ '--bc': b.color }}
              >
                <img className={styles.badgeIcon} src={badgeImage(b, b.id)} alt="" />
                <div className={styles.badgeRowInfo}>
                  <span className={styles.badgeRowTitle}>{b.title}</span>
                  <span className={styles.badgeRowDesc}>{b.desc}</span>
                </div>
                <span className={styles.badgeCount}>{b.count}</span>
              </button>
            ))}
          </div>
        </section>

        {/* RIGHT: badge detail */}
        <aside className={styles.detail}>
          {activeBadge ? (
            <div className={styles.detailCard}>
              <div className={styles.detailStamp}>
                <BadgeStamp badgeDef={activeBadge} badgeId={activeBadge.id} size={96} />
              </div>
              <h2 className={styles.detailTitle}>{activeBadge.title}</h2>
              <p className={styles.detailDesc}>{activeBadge.desc}</p>

              <div className={styles.detailStat}>
                <span className={styles.detailStatVal}>{activeBadge.count}</span>
                <span className={styles.detailStatLabel}>miembro{activeBadge.count !== 1 ? 's' : ''} lo tienen</span>
              </div>

              <div className={styles.holdersSep}>
                <span>Portadores</span>
              </div>

              {activeBadge.holders.length === 0 ? (
                <p className={styles.noHolders}>Nadie tiene este badge aún.</p>
              ) : (
                <div className={styles.holders}>
                  {activeBadge.holders.map(m => {
                    const rank = ranks[m.rankLevel]
                    return (
                      <button key={m.id} className={styles.holderRow} onClick={() => onOpenProfile(m, 'badges')}>
                        <Avatar name={m.name} src={m.avatar} size={36} borderColor={rank.color} />
                        <div className={styles.holderInfo}>
                          <span className={styles.holderName}>{m.name}</span>
                          <span className={styles.holderDate}>
                            Obtenido {fmtDate(m.acquired)}
                          </span>
                        </div>
                        <RankChip rank={rank} />
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className={styles.emptyDetail}>
              <span>🏅</span>
              <p>Selecciona un badge para ver sus portadores y detalles.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
