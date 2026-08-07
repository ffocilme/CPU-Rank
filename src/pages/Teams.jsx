import { useState } from 'react'
import generaciones from '../data/generaciones.json'
import members from '../data/members.json'
import ranks from '../data/ranks.json'
import Avatar from '../components/Avatar'
import RankChip from '../components/RankChip'
import styles from './Teams.module.css'

function DirectivaCard({ person, onOpenProfile }) {
  const rank = ranks[person.rankLevel]
  const member = members.find(m => m.name === person.name)
  return (
    <button className={styles.mdCard} onClick={() => member && onOpenProfile(member, 'teams')} disabled={!member}>
      <Avatar name={person.name} size={56} borderColor={rank.color} />
      <div className={styles.mdName}>{person.name}</div>
      <div className={styles.mdRole}>{person.role}</div>
      <RankChip rank={rank} showStole />
    </button>
  )
}

function TeamCard({ team, onOpenProfile }) {
  return (
    <div className={styles.teamCard}>
      <div className={styles.teamHdr}>
        <div>
          <div className={styles.teamName}>🏆 {team.name}</div>
          <div className={styles.teamContest}>{team.contest}</div>
        </div>
        <div className={styles.teamResult}>{team.result}</div>
      </div>
      <div className={styles.teamMembers}>
        {team.members.map((m, i) => {
          const rank = ranks[m.rankLevel]
          const member = members.find(person => person.name === m.name)
          return (
            <button key={i} className={styles.teamMember} onClick={() => member && onOpenProfile(member, 'teams')} disabled={!member}>
              <span className={styles.teamDot} style={{ background: rank.color }} />
              {m.name}
              <span className={styles.teamCode}>{rank.code}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function Teams({ onOpenProfile }) {
  const [activeYear, setActiveYear] = useState(generaciones.at(-1)?.year ?? null)
  const gen = generaciones.find(g => g.year === activeYear)

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <p className={styles.eyebrow}>// historia del club</p>
        <h1>Equipos & <em>Directivas</em></h1>
        <p>Mesas directivas y equipos de competencia desde la fundación del club en 2015.</p>
      </div>

      {/* year tabs */}
      <div className={styles.yearTabs}>
        {generaciones.map(g => (
          <button
            key={g.year}
            className={`${styles.yearTab} ${g.year === activeYear ? styles.yearTabActive : ''}`}
            onClick={() => setActiveYear(g.year)}
          >
            {g.year}
          </button>
        ))}
      </div>

      {gen && (
        <div className={styles.genContent}>
          {/* DIRECTIVA */}
          <section className={styles.section}>
            <div className={styles.sectionTitle}>Mesa Directiva {gen.year}</div>
            <div className={styles.mdGrid}>
              {gen.directiva.map((d, i) => <DirectivaCard key={i} person={d} onOpenProfile={onOpenProfile} />)}
            </div>
          </section>

          {/* EQUIPOS */}
          <section className={styles.section}>
            <div className={styles.sectionTitle}>Equipos de Competencia {gen.year}</div>
            {gen.equipos.length > 0 ? (
              <div className={styles.teamList}>
                {gen.equipos.map((t, i) => <TeamCard key={i} team={t} onOpenProfile={onOpenProfile} />)}
              </div>
            ) : (
              <div className={styles.noTeams}>
                Sin equipos registrados en competencias este año.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
