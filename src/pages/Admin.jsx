import { useEffect, useMemo, useState } from 'react'
import styles from './Admin.module.css'

const FILES = [
  { name: 'members.json', label: 'Miembros', description: 'Perfiles, carreras y puestos.' },
  { name: 'badges.json', label: 'Badges', description: 'Nombres, colores y descripciones.' },
  { name: 'ranks.json', label: 'Rangos', description: 'Estolas y requisitos.' },
]

const slugify = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const emptyMember = () => ({ id: '', name: '', email: null, rankLevel: 0, avatar: null, bio: null, careers: [], joinedDate: null, job: null, socials: {}, competitive: {}, badges: [] })
const emptyBadge = () => ({ label: '', title: '', desc: '', color: '#58a6ff' })
const emptyRank = () => ({ level: 0, code: '', name: '', stole: '', color: 'var(--s0)', logic: '', req: '' })
const rankColorMap = { 'var(--s0)': '#444c56', 'var(--s1)': '#cdd9e5', 'var(--s2)': '#d29922', 'var(--s3)': '#db6d28', 'var(--s4)': '#1f6feb', 'var(--s5)': '#8957e5', 'var(--s6)': '#1c1c1c', 'var(--s7)': '#cd7f32', 'var(--s8)': '#a8a9ad', 'var(--s9)': '#b8960c' }

function Field({ label, value, onChange, type = 'text', placeholder }) {
  return <label className={styles.field}><span>{label}</span><input type={type} value={value ?? ''} placeholder={placeholder} onChange={event => onChange(event.target.value)} /></label>
}

function Editor({ file, data, setData, selectIndex, setSelectIndex, memberSearch, setMemberSearch, badgeCatalog, rankCatalog }) {
  if (file === 'members.json') {
    const list = Array.isArray(data) ? data : []
    const member = list[selectIndex] || emptyMember()
    const visibleMembers = list.map((item, index) => ({ item, index })).filter(({ item }) => !memberSearch || item.name?.toLowerCase().includes(memberSearch.toLowerCase()) || item.email?.toLowerCase().includes(memberSearch.toLowerCase()))
    const setMember = patch => setData(list.map((item, index) => index === selectIndex ? { ...item, ...patch } : item))
    const add = () => { setData([...list, emptyMember()]); setSelectIndex(list.length) }
    const remove = () => { if (selectIndex < 0) return; setData(list.filter((_, index) => index !== selectIndex)); setSelectIndex(Math.max(0, selectIndex - 1)) }
    const uploadAvatar = event => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setMember({ avatar: reader.result }); reader.readAsDataURL(file) }
    return <div className={styles.crudLayout}>
      <aside className={styles.records}><button className={styles.addButton} onClick={add}>+ Nuevo miembro</button><input className={styles.memberSearch} type="search" placeholder="Buscar miembro…" value={memberSearch} onChange={event => setMemberSearch(event.target.value)} aria-label="Buscar miembro" />{visibleMembers.map(({ item, index }) => <button key={item.id || index} className={`${styles.recordButton} ${index === selectIndex ? styles.selectedRecord : ''}`} onClick={() => setSelectIndex(index)}>{item.name || 'Sin nombre'}<small>{item.email || 'Correo pendiente'}</small></button>)}</aside>
      <div className={styles.form}>
        <div className={styles.formActions}><details className={styles.dangerZone}><summary>Acciones peligrosas</summary><button className={styles.deleteButton} onClick={remove} disabled={!list.length}>Eliminar miembro</button></details></div>
        <div className={styles.avatarEditor}><div className={styles.avatarPreview}>{member.avatar ? <img src={member.avatar} alt="Vista previa del perfil" /> : <span>{(member.name || '?').slice(0, 2).toUpperCase()}</span>}</div><div><strong>Foto de perfil</strong><p>JPG, PNG o WebP. Se guarda dentro del registro.</p><label className={styles.uploadButton}>Subir foto<input type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadAvatar} /></label></div></div>
        <div className={styles.formGrid}>
          <Field label="Nombre" value={member.name} onChange={value => setMember({ name: value, id: member.id || slugify(value) })} />
          <Field label="Correo" value={member.email} placeholder="Opcional" onChange={value => setMember({ email: value || null })} />
          <Field label="Fecha de ingreso" type="date" value={member.joinedDate ? member.joinedDate.slice(0, 10) : ''} onChange={value => setMember({ joinedDate: value || null })} />
          <label className={styles.field}><span>Rango</span><select value={member.rankLevel ?? 0} onChange={event => setMember({ rankLevel: Number(event.target.value) })}>{(rankCatalog || []).map(rank => <option key={rank.level} value={rank.level}>{rank.code} · {rank.name}</option>)}</select></label>
          <Field label="Puesto" value={member.job?.title || ''} onChange={value => setMember({ job: value || member.job?.company ? { title: value, company: member.job?.company || '' } : null })} />
          <Field label="Empresa" value={member.job?.company || ''} onChange={value => setMember({ job: value || member.job?.title ? { title: member.job?.title || '', company: value } : null })} />
        </div>
        <label className={styles.field}><span>Carreras (una por línea)</span><textarea value={(member.careers || []).join('\n')} onChange={event => setMember({ careers: event.target.value.split('\n').map(item => item.trim()).filter(Boolean) })} /></label>
        <label className={styles.field}><span>Biografía</span><textarea value={member.bio || ''} onChange={event => setMember({ bio: event.target.value || null })} /></label>
        <div className={styles.field}><span>Badges asignados</span><div className={styles.checkGrid}>{Object.entries(badgeCatalog || {}).map(([id, badge]) => <label key={id} className={`${styles.check} ${styles.badgeCheck}`} title={badge.desc}><img src={badge.image || `/badges/${id}.svg`} alt="" /><span>{badge.label}</span><small>{badge.desc}</small><input type="checkbox" checked={(member.badges || []).some(item => item.id === id)} onChange={event => { const badges = member.badges || []; setMember({ badges: event.target.checked ? [...badges, { id, acquired: new Date().toISOString().slice(0, 10) }] : badges.filter(item => item.id !== id) }) }} /></label>)}</div></div>
      </div>
    </div>
  }

  if (file === 'badges.json') {
    const entries = Object.entries(data || {})
    const [id, badge] = entries[selectIndex] || ['', emptyBadge()]
    const update = patch => setData(Object.fromEntries(entries.map(([key, value], index) => index === selectIndex ? [key, { ...value, ...patch }] : [key, value])))
    const add = () => { const newId = `badge-${entries.length + 1}`; setData({ ...data, [newId]: emptyBadge() }); setSelectIndex(entries.length) }
    const remove = () => { const next = { ...data }; delete next[id]; setData(next); setSelectIndex(Math.max(0, selectIndex - 1)) }
    const uploadImage = event => { const image = event.target.files?.[0]; if (!image) return; const reader = new FileReader(); reader.onload = () => update({ image: reader.result }); reader.readAsDataURL(image) }
    return <div className={styles.crudLayout}><aside className={styles.records}><button className={styles.addButton} onClick={add}>+ Nuevo badge</button>{entries.map(([key, value], index) => <button key={key} className={`${styles.recordButton} ${index === selectIndex ? styles.selectedRecord : ''}`} onClick={() => setSelectIndex(index)}>{value.label || key}<small>{key}</small></button>)}</aside><div className={styles.form}><div className={styles.formActions}><details className={styles.dangerZone}><summary>Acciones peligrosas</summary><button className={styles.deleteButton} onClick={remove}>Eliminar badge</button></details></div><div className={styles.badgeIconEditor}><div className={styles.badgePreview}><img src={badge.image || `/badges/${id}.svg`} alt="Vista previa del badge" /></div><div><strong>Icono del badge</strong><p>Sube una imagen PNG, JPG, WebP o SVG.</p><label className={styles.uploadButton}>Subir icono<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={uploadImage} /></label></div></div><div className={styles.formGrid}><Field label="Etiqueta" value={badge.label} onChange={value => update({ label: value })} /><Field label="Título" value={badge.title} onChange={value => update({ title: value })} /><Field label="Color" type="color" value={badge.color} onChange={value => update({ color: value })} /></div><label className={styles.field}><span>Descripción</span><textarea value={badge.desc || ''} onChange={event => update({ desc: event.target.value })} /></label></div></div>
  }

  if (file === 'ranks.json') {
    const rank = data?.[selectIndex] || emptyRank()
    const update = patch => setData(data.map((item, index) => index === selectIndex ? { ...item, ...patch } : item))
    const color = rankColorMap[rank.color] || rank.color || '#58a6ff'
    return <div className={styles.form}><div className={styles.rankTabs}>{(data || []).map((item, index) => <button key={item.level} className={index === selectIndex ? styles.selectedRecord : ''} onClick={() => setSelectIndex(index)}>{item.code}</button>)}</div><div className={styles.formGrid}><Field label="Código" value={rank.code} onChange={value => update({ code: value })} /><Field label="Nombre" value={rank.name} onChange={value => update({ name: value })} /><Field label="Estola" value={rank.stole} onChange={value => update({ stole: value })} /><label className={styles.field}><span>Color de rango</span><input type="color" value={color} onChange={event => update({ color: event.target.value })} /></label></div><label className={styles.field}><span>Lógica del rango</span><textarea value={rank.logic || ''} onChange={event => update({ logic: event.target.value })} /></label><label className={styles.field}><span>Requisitos</span><textarea value={rank.req || ''} onChange={event => update({ req: event.target.value })} /></label></div>
  }

  return <div className={styles.generationList}>{(data || []).map((generation, index) => <div className={styles.generationCard} key={index}><Field label="Año" type="number" value={generation.year} onChange={value => setData(data.map((item, i) => i === index ? { ...item, year: Number(value) } : item))} /><span className={styles.muted}>{generation.directiva?.length || 0} cargos · {generation.equipos?.length || 0} equipos</span><p>La directiva y los equipos se conservan al guardar desde este panel.</p></div>)}</div>
}

export default function Admin() {
  const [file, setFile] = useState('members.json')
  const [data, setData] = useState(null)
  const [saved, setSaved] = useState('')
  const [selectIndex, setSelectIndex] = useState(0)
  const [status, setStatus] = useState({ type: '', message: '' })
  const [memberSearch, setMemberSearch] = useState('')
  const [token, setToken] = useState(() => localStorage.getItem('cpu-admin-token') || '')
  const [credentials, setCredentials] = useState({ user: '', password: '' })
  const [authError, setAuthError] = useState('')
  const [badgeCatalog, setBadgeCatalog] = useState({})
  const [rankCatalog, setRankCatalog] = useState([])
  const selected = useMemo(() => FILES.find(item => item.name === file), [file])
  const dirty = JSON.stringify(data) !== saved

  const load = async name => { setStatus({ type: '', message: '' }); const response = await fetch(`/__admin/data/${name}`, { headers: { 'x-admin-token': token } }); if (response.status === 401) { localStorage.removeItem('cpu-admin-token'); setToken(''); throw new Error('Sesión expirada') } const parsed = await response.json(); setData(parsed); setSaved(JSON.stringify(parsed)); setSelectIndex(0) }
  const loadCatalogs = async () => { const headers = { 'x-admin-token': token }; const [badgesResponse, ranksResponse] = await Promise.all([fetch('/__admin/data/badges.json', { headers }), fetch('/__admin/data/ranks.json', { headers })]); setBadgeCatalog(await badgesResponse.json()); setRankCatalog(await ranksResponse.json()) }
  useEffect(() => { if (token) { load(file).catch(error => setStatus({ type: 'error', message: error.message })); loadCatalogs() } }, [file, token])
  const changeFile = name => { if (dirty && !window.confirm('Hay cambios sin guardar. ¿Cambiar de archivo?')) return; setFile(name) }
  const save = async () => { const response = await fetch(`/__admin/data/${file}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-admin-token': token }, body: JSON.stringify(data) }); if (!response.ok) { setStatus({ type: 'error', message: await response.text() }); return } setSaved(JSON.stringify(data)); setStatus({ type: 'success', message: `${file} guardado directamente en src/data.` }) }
  const login = async event => { event.preventDefault(); setAuthError(''); const response = await fetch('/__admin/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(credentials) }); const result = await response.json(); if (!response.ok) { setAuthError(result.error || 'No autorizado'); return } localStorage.setItem('cpu-admin-token', result.token); setToken(result.token) }
  const logout = () => { localStorage.removeItem('cpu-admin-token'); setToken(''); setData(null); setSaved('') }

  if (!token) return <div className={styles.loginPage}><form className={styles.loginCard} onSubmit={login}><p className={styles.eyebrow}>// acceso restringido</p><h1>Admin <em>CPU</em></h1><p>Inicia sesión para editar los datos locales.</p><Field label="Usuario" value={credentials.user} onChange={value => setCredentials({ ...credentials, user: value })} /><Field label="Contraseña" type="password" value={credentials.password} onChange={value => setCredentials({ ...credentials, password: value })} /><button className={styles.saveButton} type="submit">Entrar</button>{authError && <div className={styles.error}>{authError}</div>}</form></div>

  return <div className={styles.page}><div className={styles.hero}><p className={styles.eyebrow}>// administración local</p><h1>Panel de <em>admin</em></h1><p>Modifica los datos con formularios; no necesitas editar JSON manualmente.</p></div><div className={styles.warning}><strong>MVP temporal:</strong> sin autenticación; úsalo únicamente en desarrollo local.</div><div className={styles.layout}><aside className={styles.fileList}><div className={styles.sectionLabel}>Secciones</div>{FILES.map(item => <button key={item.name} className={`${styles.fileButton} ${file === item.name ? styles.active : ''}`} onClick={() => changeFile(item.name)}><span className={styles.fileName}>{item.label}</span><span className={styles.fileDescription}>{item.description}</span></button>)}</aside><section className={styles.editorCard}><div className={styles.editorHeader}><div><p className={styles.eyebrow}>{selected.label}</p><h2>{dirty && <span className={styles.dirty}>• sin guardar</span>}</h2></div><div className={styles.actions}><button className={styles.exitButton} onClick={logout}>Salir</button><button className={styles.secondaryButton} onClick={() => load(file)} disabled={!dirty}>Descartar</button><button className={styles.saveButton} onClick={save} disabled={!dirty}>Guardar cambios</button></div></div>{data && <Editor file={file} data={data} setData={setData} selectIndex={selectIndex} setSelectIndex={setSelectIndex} memberSearch={memberSearch} setMemberSearch={setMemberSearch} badgeCatalog={badgeCatalog} rankCatalog={rankCatalog} />}<div className={`${styles.status} ${styles[status.type]}`}>{status.message || 'Los cambios se guardan directamente en los archivos del proyecto.'}</div></section></div></div>
}
