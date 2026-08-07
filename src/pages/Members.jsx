import { useState, useMemo } from 'react'
import members from '../data/members.json'
import ranks from '../data/ranks.json'
import badgeDefs from '../data/badges.json'
import Avatar from '../components/Avatar'
import RankChip from '../components/RankChip'
import BadgeStamp from '../components/BadgeStamp'
import { fmtDate, fmtMonth } from '../utils'
import styles from './Members.module.css'
import { badgeImage } from '../utils/badgeImage'

/* ── RANK SIDEBAR ── */
function RankSidebar() {
  const [open, setOpen] = useState(false)
  return (
    <aside className={styles.sidebar}>
      <div className={styles.rankBox}>
        <button className={`${styles.rankHdr} ${open ? styles.rankHdrOpen : ''}`} onClick={() => setOpen(o => !o)}>
          <span>Sistema de rangos UPC</span>
          <span className={styles.arr}>{open ? '▲' : '▼'}</span>
        </button>
        <div className={`${styles.rankBody} ${open ? styles.rankBodyOpen : ''}`}>
          <p className={styles.rankDesc}>10 niveles de impacto. Clic en cada rango para ver cómo ascender.</p>
          <ul className={styles.rankList}>
            {ranks.map(r => (
              <li key={r.level}>
                <details>
                  <summary className={styles.rankSumm} style={{ borderLeftColor: r.color }}>
                    <span className={styles.rankPip} style={{ background: r.color }} />
                    <span className={styles.rankName}>{r.name}</span>
                    <span className={styles.rankCode}>{r.code}</span>
                  </summary>
                  <p className={styles.rankReq} style={{ borderLeftColor: r.color }}>
                    <em style={{ color: 'var(--text)', fontStyle: 'normal' }}>{r.logic}</em>
                    <br /><br />{r.req}
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  )
}

/* ── MEMBER CARD ── */
function MemberCard({ member, onClick }) {
  const rank = ranks[member.rankLevel]
  const minisBadges = member.badges.slice(0, 5)
  const extra = member.badges.length - 5
  return (
    <article className={styles.card} onClick={onClick} tabIndex={0} role="button"
      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onClick()}>
      <div className={styles.cardAvatarWrap}>
        <Avatar name={member.name} src={member.avatar} size={44} borderColor={rank.color} />
        <span className={styles.pip} style={{ background: rank.color }} />
      </div>
      <div className={styles.cardInfo}>
        <div className={styles.cardName}>{member.name}</div>
        <div className={styles.cardEmail}>{member.email}</div>
        <RankChip rank={rank} showStole />
        {member.badges.length > 0 && (
          <div className={styles.miniBadges}>
            {minisBadges.map(b => badgeDefs[b.id] && (
              <img key={b.id} className={styles.miniBadgeImage} src={badgeImage(badgeDefs[b.id], b.id)} alt={badgeDefs[b.id].label} title={badgeDefs[b.id].title} />
            ))}
            {extra > 0 && <span className={styles.extraBadge}>+{extra}</span>}
          </div>
        )}
      </div>
    </article>
  )
}

/* ── PROFILE OVERLAY ── */
function ProfileOverlay({ member, onClose }) {
  if (!member) return null
  const rank = ranks[member.rankLevel]
  const SOCIALS = [
    { key: 'github',    icon: '⌥',  label: 'GitHub',    url: h => `https://github.com/${h}` },
    { key: 'linkedin',  icon: 'in', label: 'LinkedIn',  url: h => `https://linkedin.com/in/${h}` },
    { key: 'twitter',   icon: '𝕏', label: 'Twitter',   url: h => `https://twitter.com/${h}` },
    { key: 'instagram', icon: '◈',  label: 'Instagram', url: h => `https://instagram.com/${h}` },
  ]
  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.profilePanel}>
        {/* topbar */}
        <div className={styles.topbar}>
          <button className={styles.backBtn} onClick={onClose}>← Volver</button>
          <span className={styles.topbarName}>{member.name}</span>
        </div>

        {/* banner */}
        <div className={styles.banner} style={{ '--bc': rank.color }}>
          <div className={styles.bannerStripe} style={{ '--bc': rank.color }} />
          <div className={styles.bannerGlow}   style={{ '--bc': rank.color }} />
        </div>

        <div className={styles.profileBody}>
          {/* head */}
          <div className={styles.profileHead}>
            <div className={styles.profileAvatarWrap}>
              <Avatar name={member.name} src={member.avatar} size={108} borderColor="var(--bg)"
                className={styles.profileAvatar} />
              <span className={styles.stoleRing} style={{ borderColor: rank.color }} />
            </div>
            <div className={styles.profileInfo}>
              <h1 className={styles.profileName}>{member.name}</h1>
              <div className={styles.profileRankPill}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: rank.color, display: 'inline-block' }} />
                {rank.code} · {rank.name}
                <span style={{ color: 'var(--muted)', fontWeight: 400 }}> · {rank.stole}</span>
              </div>
              {/* socials */}
              {member.socials && Object.keys(member.socials).length > 0 && (
                <div className={styles.socials}>
                  {SOCIALS.filter(s => member.socials?.[s.key]).map(s => (
                    <a key={s.key} className={styles.socialLink}
                      href={s.url(member.socials[s.key])} target="_blank" rel="noopener noreferrer">
                      <span>{s.icon}</span>{s.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* grid */}
          <div className={styles.infoGrid}>
            {member.bio && (
              <div className={`${styles.infoBox} ${styles.full}`}>
                <div className={styles.boxLabel}>Sobre mí</div>
                <p className={styles.bio}>{member.bio}</p>
              </div>
            )}

            <div className={styles.infoBox}>
              <div className={styles.boxLabel}>Info</div>
              <ul className={styles.metaList}>
                <li><span>📧</span><span><small>Correo</small>{member.email}</span></li>
                <li><span>📅</span><span><small>Miembro desde</small>{fmtMonth(member.joinedDate)}</span></li>
                {member.job && (
                  <li><span>💼</span><span><small>Trabajo actual</small>{member.job.title} en <strong>{member.job.company}</strong></span></li>
                )}
              </ul>
            </div>

            <div className={styles.infoBox}>
              <div className={styles.boxLabel}>Carrera{member.careers.length > 1 ? 's' : ''}</div>
              <ul className={styles.careerList}>
                {member.careers.map(c => <li key={c}><span className={styles.careerDot} />{c}</li>)}
              </ul>
            </div>

            {(member.competitive?.codeforces || member.competitive?.omegaup) && (
              <div className={`${styles.infoBox} ${styles.full}`}>
                <div className={styles.boxLabel}>Perfiles competitivos</div>
                <div className={styles.cpRow}>
                  {member.competitive.codeforces && (
                    <a className={styles.cpLink}
                      href={`https://codeforces.com/profile/${member.competitive.codeforces}`}
                      target="_blank" rel="noopener noreferrer">
                      <span>🟦</span>
                      <span><small>Codeforces</small>{member.competitive.codeforces}</span>
                    </a>
                  )}
                  {member.competitive.omegaup && (
                    <a className={styles.cpLink}
                      href={`https://omegaup.com/profile/${member.competitive.omegaup}`}
                      target="_blank" rel="noopener noreferrer">
                      <span>⬛</span>
                      <span><small>OmegaUp</small>{member.competitive.omegaup}</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className={`${styles.infoBox} ${styles.full}`}>
              <div className={styles.boxLabel}>
                Badges · {member.badges.length} obtenido{member.badges.length !== 1 ? 's' : ''}
              </div>
              {member.badges.length > 0 ? (
                <div className={styles.badgeGrid}>
                  {member.badges.map(b => {
                    const def = badgeDefs[b.id]
                    if (!def) return null
                    return <BadgeStamp key={b.id} badgeDef={def} badgeId={b.id} acquired={b.acquired} />
                  })}
                </div>
              ) : (
                <p className={styles.noBadges}>Sin badges aún — ¡a competir!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── MAIN PAGE ── */
export default function Members({ initialProfile, onProfileClose }) {
  const [search, setSearch] = useState('')
  const [rankFilter, setRankFilter] = useState('')
  const [selected, setSelected] = useState(initialProfile || null)
  const externalProfile = Boolean(initialProfile)

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return members.filter(m => {
      const mq = !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)
      const mr = rankFilter === '' || m.rankLevel === parseInt(rankFilter)
      return mq && mr
    })
  }, [search, rankFilter])

  return (
    <>
      <div className={styles.page}>
        <div className={styles.hero}>
          <p className={styles.eyebrow}>// directorio</p>
          <h1>Conoce a los <em>miembros</em></h1>
          <p>Haz clic en cualquier tarjeta para ver el perfil completo.</p>
        </div>

        <div className={styles.layout}>
          <section className={styles.main}>
            <div className={styles.filters}>
              <div className={styles.searchWrap}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input className={styles.searchInput} type="search" placeholder="Buscar nombre o correo…"
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <select className={styles.select} value={rankFilter} onChange={e => setRankFilter(e.target.value)}>
                <option value="">Todos los rangos</option>
                {ranks.map(r => (
                  <option key={r.level} value={r.level}>{r.code} · {r.name}</option>
                ))}
              </select>
            </div>

            <div className={styles.gridHeader}>
              <h2>Directorio</h2>
              <span className={styles.count}>{filtered.length} miembro{filtered.length !== 1 ? 's' : ''}</span>
            </div>

            {filtered.length === 0 ? (
              <div className={styles.empty}><span>🔍</span>Sin resultados con esos filtros.</div>
            ) : (
              <div className={styles.grid}>
                {filtered.map(m => (
                  <MemberCard key={m.id} member={m} onClick={() => setSelected(m)} />
                ))}
              </div>
            )}
          </section>

          <RankSidebar />
        </div>
      </div>

      {selected && (
        <ProfileOverlay member={selected} onClose={() => { setSelected(null); if (externalProfile) onProfileClose?.() }} />
      )}
    </>
  )
}
