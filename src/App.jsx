import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Members from './pages/Members'
import Badges from './pages/Badges'
import Gallery from './pages/Gallery'
import Teams from './pages/Teams'
import Admin from './pages/Admin'
import styles from './App.module.css'

const ADMIN_ENABLED = import.meta.env.VITE_SHOW_ADMIN === 'true'

export default function App() {
  const [page, setPage] = useState('home')
  const [profileMember, setProfileMember] = useState(null)
  const [profileOrigin, setProfileOrigin] = useState('members')

  const closeProfile = () => {
    setProfileMember(null)
    setPage(profileOrigin)
  }

  useEffect(() => {
    const handler = e => { if (e.key === 'Escape' && profileMember) closeProfile() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [profileMember, profileOrigin])

  const handleOpenProfile = (member, origin = page) => {
    setProfileMember(member)
    setProfileOrigin(origin)
    setPage('members')
  }

  const handleNav = (p) => {
    setPage(p)
    if (p !== 'members') {
      setProfileMember(null)
      setProfileOrigin(p)
    }
  }

  return (
    <div className={styles.app}>
      <Navbar active={page} onNav={handleNav} />
      <main>
        {page === 'home'    && <Home onNav={handleNav} onOpenProfile={handleOpenProfile} />}
        {page === 'members' && <Members initialProfile={profileMember} onProfileClose={closeProfile} />}
        {page === 'badges'  && <Badges onOpenProfile={handleOpenProfile} />}
        {page === 'gallery' && <Gallery />}
        {page === 'teams'   && <Teams onOpenProfile={handleOpenProfile} />}
        {page === 'admin' && ADMIN_ENABLED && <Admin />}
      </main>
      <footer className={styles.footer}>
        CPU — Competitive Programming UPAEP · Activos desde 2015
      </footer>
    </div>
  )
}
