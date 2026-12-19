import { useEffect, useState } from 'react'
import { FILTERS } from '../content'
import { applyTheme, DEFAULT_THEME } from '../lib/defaults'
import { mediaSrc } from '../lib/media'
import { composeProjectText, fieldsFromProject } from '../lib/projectText'

const CATEGORIES = FILTERS.filter((item) => item !== 'alles')
const THEME_FIELDS = [
  ['ink', 'Tekst'],
  ['muted', 'Secundaire tekst'],
  ['line', 'Lijnen'],
  ['paper', 'Vlakken'],
  ['white', 'Achtergrond'],
  ['overlay', 'Donkere overlay'],
]

function emptyProject() {
  return {
    code: '',
    cat: ['particulier'],
    cover: '',
    photos: [],
    programma: '',
    bouwheer: '',
    bouwjaar: '',
    locatie: '',
    description: '',
  }
}

async function uploadImage(file, mode) {
  if (mode === 'blob') {
    const { upload } = await import('@vercel/blob/client')
    const blob = await upload(`uploads/${file.name}`, file, {
      access: 'public',
      handleUploadUrl: '/api/upload',
      multipart: file.size > 4 * 1024 * 1024,
    })
    return blob.url
  }

  const response = await fetch('/api/upload-file', {
    method: 'POST',
    headers: { 'Content-Type': file.type || 'image/jpeg' },
    body: file,
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'Upload mislukt')
  return data.url
}

export default function Admin({ site, onSiteChange }) {
  const [session, setSession] = useState(null)
  const [username, setUsername] = useState('marc')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [tab, setTab] = useState('projecten')
  const [draft, setDraft] = useState(site)
  const [editing, setEditing] = useState(null)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetch('/api/session')
      .then((response) => response.json())
      .then(setSession)
      .catch(() => setSession({ authed: false, upload: 'local' }))
  }, [])

  useEffect(() => {
    setDraft(site)
  }, [site])

  async function login(event) {
    event.preventDefault()
    setError('')
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    const data = await response.json()
    if (!response.ok) {
      setError(data.error || 'Aanmelden mislukt')
      return
    }
    setPassword('')
    setSession((current) => ({ ...current, authed: true }))
  }

  async function logout() {
    await fetch('/api/logout', { method: 'POST' })
    setSession((current) => ({ ...current, authed: false }))
  }

  async function save(next = draft) {
    setBusy(true)
    setStatus('')
    const response = await fetch('/api/site', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    })
    const data = await response.json().catch(() => ({}))
    setBusy(false)
    if (!response.ok) {
      setStatus(data.error || 'Opslaan mislukt')
      return false
    }
    onSiteChange(next)
    setStatus('Opgeslagen')
    return true
  }

  async function onFiles(files, target) {
    setBusy(true)
    setStatus('Foto uploaden…')
    try {
      const urls = []
      for (const file of files) urls.push(await uploadImage(file, session.upload))
      setEditing((current) => {
        if (target === 'cover') return { ...current, cover: urls[0] }
        return { ...current, photos: [...current.photos, ...urls] }
      })
      setStatus('')
    } catch (uploadError) {
      setStatus(uploadError.message)
    } finally {
      setBusy(false)
    }
  }

  if (!session) return <p className="admin-status">Laden…</p>

  if (!session.authed) {
    return (
      <form className="login" onSubmit={login}>
        <h1>Beheer</h1>
        <p>Meld je aan om projecten, teksten en kleuren aan te passen.</p>
        <label>
          Gebruikersnaam
          <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
        </label>
        <label>
          Wachtwoord
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
        </label>
        {error && <p className="admin-error">{error}</p>}
        <button className="admin-primary" type="submit">Aanmelden</button>
      </form>
    )
  }

  return (
    <section className="admin">
      <div className="admin-head">
        <h1>Beheer</h1>
        <button onClick={logout}>Afmelden</button>
      </div>
      <div className="admin-tabs">
        {['projecten', 'paginas', 'kleuren'].map((name) => (
          <button key={name} className={tab === name ? 'on' : ''} onClick={() => { setTab(name); setEditing(null) }}>
            {name}
          </button>
        ))}
      </div>
      {status && <p className="admin-status">{status}</p>}

      {tab === 'projecten' && !editing && (
        <div>
          <button className="admin-primary" onClick={() => setEditing(emptyProject())}>Nieuw project</button>
          <ul className="admin-list">
            {draft.projects.map((project, index) => (
              <li key={`${project.code}-${index}`}>
                <img src={mediaSrc(project.cover)} alt="" />
                <span>{project.code}</span>
                <button onClick={() => setEditing({ ...project, ...fieldsFromProject(project), photos: [...(project.photos || [])], originalCode: project.code })}>Bewerken</button>
                <button onClick={() => {
                  if (!window.confirm(`Project ${project.code} verwijderen?`)) return
                  const next = { ...draft, projects: draft.projects.filter((_, itemIndex) => itemIndex !== index) }
                  setDraft(next)
                  save(next)
                }}>Verwijderen</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'projecten' && editing && (
        <form className="admin-form" onSubmit={async (event) => {
          event.preventDefault()
          if (!editing.code.trim() || !editing.cover) {
            setStatus('Een projectcode en een voorfoto zijn verplicht')
            return
          }
          const project = {
            code: editing.code.trim(),
            cat: editing.cat,
            cover: editing.cover,
            photos: editing.photos,
            text: composeProjectText(editing),
          }
          const index = draft.projects.findIndex((item) => item.code === editing.originalCode)
          const projects = [...draft.projects]
          if (index >= 0) projects[index] = project
          else projects.unshift(project)
          const next = { ...draft, projects }
          setDraft(next)
          if (await save(next)) setEditing(null)
        }}>
          <label>Projectcode<input value={editing.code} onChange={(event) => setEditing({ ...editing, code: event.target.value, originalCode: editing.originalCode ?? editing.code })} /></label>
          <fieldset>
            <legend>Categorieën</legend>
            {CATEGORIES.map((name) => (
              <label key={name} className="check">
                <input
                  type="checkbox"
                  checked={editing.cat.includes(name)}
                  onChange={(event) => {
                    const cat = event.target.checked ? [...editing.cat, name] : editing.cat.filter((item) => item !== name)
                    setEditing({ ...editing, cat })
                  }}
                />
                {name}
              </label>
            ))}
          </fieldset>
          <label>Programma<input value={editing.programma} onChange={(event) => setEditing({ ...editing, programma: event.target.value })} /></label>
          <label>Bouwheer<input value={editing.bouwheer} onChange={(event) => setEditing({ ...editing, bouwheer: event.target.value })} /></label>
          <label>Bouwjaar<input value={editing.bouwjaar} onChange={(event) => setEditing({ ...editing, bouwjaar: event.target.value })} /></label>
          <label>Locatie<input value={editing.locatie} onChange={(event) => setEditing({ ...editing, locatie: event.target.value })} /></label>
          <label>Beschrijving<textarea rows="8" value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} /></label>
          <div className="admin-photos">
            <p>Voorfoto</p>
            {editing.cover && <img src={mediaSrc(editing.cover)} alt="" />}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => event.target.files?.[0] && onFiles(event.target.files, 'cover')} />
          </div>
          <div className="admin-photos">
            <p>Galerij</p>
            <div className="admin-thumbs">
              {editing.photos.map((photo, index) => (
                <figure key={`${photo}-${index}`}>
                  <img src={mediaSrc(photo)} alt="" />
                  <button type="button" onClick={() => setEditing({ ...editing, photos: editing.photos.filter((_, itemIndex) => itemIndex !== index) })}>Weg</button>
                </figure>
              ))}
            </div>
            <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => event.target.files?.length && onFiles(event.target.files, 'gallery')} />
          </div>
          <div className="admin-actions">
            <button className="admin-primary" type="submit" disabled={busy}>Opslaan</button>
            <button type="button" onClick={() => setEditing(null)}>Annuleren</button>
          </div>
        </form>
      )}

      {tab === 'paginas' && (
        <div className="admin-form">
          <PageEditor draft={draft} setDraft={setDraft} />
          <FooterEditor draft={draft} setDraft={setDraft} />
          <button className="admin-primary" disabled={busy} onClick={() => save()}>Pagina’s opslaan</button>
        </div>
      )}

      {tab === 'kleuren' && (
        <div className="admin-form">
          {THEME_FIELDS.map(([key, label]) => (
            <label key={key} className="color-row">
              {label}
              <input
                type="color"
                value={draft.theme[key] || DEFAULT_THEME[key]}
                onChange={(event) => {
                  const theme = { ...draft.theme, [key]: event.target.value }
                  setDraft({ ...draft, theme })
                  applyTheme(theme)
                }}
              />
              <span>{draft.theme[key]}</span>
            </label>
          ))}
          <div className="admin-actions">
            <button className="admin-primary" disabled={busy} onClick={() => save()}>Kleuren opslaan</button>
            <button type="button" onClick={() => {
              const theme = { ...DEFAULT_THEME }
              setDraft({ ...draft, theme })
              applyTheme(theme)
            }}>Standaardkleuren</button>
          </div>
        </div>
      )}
    </section>
  )
}

function PageEditor({ draft, setDraft }) {
  function updatePage(id, patch) {
    setDraft({ ...draft, pages: { ...draft.pages, [id]: { ...draft.pages[id], ...patch } } })
  }

  return (
    <>
      {['bureau', 'vacature'].map((id) => (
        <fieldset key={id}>
          <legend>{draft.pages[id].title}</legend>
          <label>Titel<input value={draft.pages[id].title} onChange={(event) => updatePage(id, { title: event.target.value })} /></label>
          <label>Tekst<textarea rows="8" value={draft.pages[id].paragraphs.join('\n\n')} onChange={(event) => updatePage(id, { paragraphs: event.target.value.split(/\n\s*\n/) })} /></label>
        </fieldset>
      ))}
      <fieldset>
        <legend>{draft.pages.team.title}</legend>
        <label>Titel<input value={draft.pages.team.title} onChange={(event) => updatePage('team', { title: event.target.value })} /></label>
        {draft.pages.team.people.map((person, index) => (
          <div className="person-row" key={index}>
            <input value={person.name} onChange={(event) => {
              const people = draft.pages.team.people.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item)
              updatePage('team', { people })
            }} />
            <input value={person.role} onChange={(event) => {
              const people = draft.pages.team.people.map((item, itemIndex) => itemIndex === index ? { ...item, role: event.target.value } : item)
              updatePage('team', { people })
            }} />
            <button type="button" onClick={() => updatePage('team', { people: draft.pages.team.people.filter((_, itemIndex) => itemIndex !== index) })}>Weg</button>
          </div>
        ))}
        <button type="button" onClick={() => updatePage('team', { people: [...draft.pages.team.people, { name: '', role: '' }] })}>Persoon toevoegen</button>
        <label>Nota<textarea rows="4" value={draft.pages.team.note} onChange={(event) => updatePage('team', { note: event.target.value })} /></label>
      </fieldset>
      <fieldset>
        <legend>{draft.pages.contact.title}</legend>
        <label>Titel<input value={draft.pages.contact.title} onChange={(event) => updatePage('contact', { title: event.target.value })} /></label>
        {draft.pages.contact.lines.map((line, index) => (
          <div className="person-row" key={index}>
            <input value={line.label} onChange={(event) => {
              const lines = draft.pages.contact.lines.map((item, itemIndex) => itemIndex === index ? { ...item, label: event.target.value } : item)
              updatePage('contact', { lines })
            }} />
            <input value={line.value} onChange={(event) => {
              const lines = draft.pages.contact.lines.map((item, itemIndex) => itemIndex === index ? { ...item, value: event.target.value } : item)
              updatePage('contact', { lines })
            }} />
            <input placeholder="link, bv. tel: of mailto:" value={line.href || ''} onChange={(event) => {
              const lines = draft.pages.contact.lines.map((item, itemIndex) => itemIndex === index ? { ...item, href: event.target.value } : item)
              updatePage('contact', { lines })
            }} />
          </div>
        ))}
        <label>Tekst<textarea rows="5" value={draft.pages.contact.paragraphs.join('\n\n')} onChange={(event) => updatePage('contact', { paragraphs: event.target.value.split(/\n\s*\n/) })} /></label>
      </fieldset>
    </>
  )
}

function FooterEditor({ draft, setDraft }) {
  function update(patch) {
    setDraft({ ...draft, footer: { ...draft.footer, ...patch } })
  }

  return (
    <fieldset>
      <legend>Voettekst</legend>
      <label>Naam<input value={draft.footer.name} onChange={(event) => update({ name: event.target.value })} /></label>
      <label>Adres<input value={draft.footer.address} onChange={(event) => update({ address: event.target.value })} /></label>
      <label>Telefoon<input value={draft.footer.phone} onChange={(event) => update({ phone: event.target.value })} /></label>
      <label>Telefoonlink<input value={draft.footer.phoneHref} onChange={(event) => update({ phoneHref: event.target.value })} /></label>
      <label>E-mail<input value={draft.footer.email} onChange={(event) => update({ email: event.target.value })} /></label>
    </fieldset>
  )
}
