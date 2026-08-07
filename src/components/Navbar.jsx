import styles from './Navbar.module.css'

const TABS = [
  { id: 'home',    label: 'Inicio' },
  { id: 'members', label: 'Miembros' },
  { id: 'badges',  label: 'Badges' },
  { id: 'gallery', label: 'Galería' },
  { id: 'teams',   label: 'Equipos & Directivas' },
  { id: 'admin',   label: 'Admin' },
]
const ADMIN_ENABLED = import.meta.env.VITE_SHOW_ADMIN === 'true'

export default function Navbar({ active, onNav }) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.logo}>
          <span className={styles.logoMark}>CP</span>
          <span>CPU<span className={styles.gt}>&gt;</span></span>
        </div>
        <nav className={styles.tabs}>
          {TABS.filter(t => t.id !== 'admin' || ADMIN_ENABLED).map(t => (
            <button
              key={t.id}
              className={`${styles.tab} ${active === t.id ? styles.active : ''}`}
              onClick={() => onNav(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  )
}
