import { useEffect, useMemo, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProjectGrid from './components/ProjectGrid'
import ProjectDialog from './components/ProjectDialog'
import InfoPage from './pages/InfoPage'
import Admin from './pages/Admin'
import { applyTheme, defaultSite } from './lib/defaults'
import { hrefFor, readRoute } from './lib/route'

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [site, setSite] = useState(defaultSite)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const sync = () => setRoute(readRoute())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  useEffect(() => {
    fetch('/api/site')
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data?.projects) setSite(data)
      })
      .catch(() => {})
      .finally(() => setReady(true))
  }, [])

  useEffect(() => {
    applyTheme(site.theme)
  }, [site.theme])

  const project = useMemo(
    () => (route.page === 'project' ? site.projects.find((item) => item.code === route.code) : null),
    [route, site.projects],
  )

  useEffect(() => {
    const titles = {
      projecten: 'Projecten',
      bureau: site.pages.bureau?.title || 'Bureau',
      team: site.pages.team?.title || 'Team',
      vacature: site.pages.vacature?.title || 'Vacature',
      contact: site.pages.contact?.title || 'Contact',
      beheer: 'Beheer',
    }
    const label = project ? project.code : titles[route.page] || 'Projecten'
    document.title = `MCd architectuur — ${label}`
    window.scrollTo(0, 0)
  }, [route.page, route.code, project, site.pages])

  function go(next, replace = false) {
    const url = hrefFor(next.page, next.filter ?? route.filter, next.code)
    if (replace) window.history.replaceState({}, '', url)
    else window.history.pushState({}, '', url)
    setRoute(readRoute())
  }

  function onNavigate(page) {
    go({ page, filter: page === 'projecten' ? route.filter : 'alles' })
  }

  function onFilter(filter) {
    if (filter === route.filter && route.page === 'projecten') return
    go({ page: 'projecten', filter })
  }

  function onOpen(item) {
    go({ page: 'project', code: item.code, filter: route.filter })
  }

  function onClose() {
    go({ page: 'projecten', filter: route.filter })
  }

  const navPage = route.page === 'project' || route.page === 'beheer' ? 'projecten' : route.page

  return (
    <div className="app">
      <Navbar page={navPage} logo={site.logo} onNavigate={onNavigate} />
      <main>
        {!ready && <p className="admin-status">Laden…</p>}
        {ready && (route.page === 'projecten' || route.page === 'project') && (
          <ProjectGrid
            projects={site.projects}
            filter={route.filter}
            onFilter={onFilter}
            onOpen={onOpen}
          />
        )}
        {ready && ['bureau', 'team', 'vacature', 'contact'].includes(route.page) && (
          <InfoPage page={route.page} content={site.pages[route.page]} footer={site.footer} onNavigate={onNavigate} />
        )}
        {ready && route.page === 'beheer' && <Admin site={site} onSiteChange={setSite} />}
      </main>
      <Footer footer={site.footer} onNavigate={onNavigate} />
      {project && <ProjectDialog key={project.code} project={project} onClose={onClose} />}
      {route.page === 'project' && ready && !project && (
        <div className="overlay" onClick={onClose}>
          <div className="dialog missing" onClick={(event) => event.stopPropagation()}>
            <h1>Project niet gevonden</h1>
            <button className="text-link" onClick={onClose}>
              Terug naar projecten
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
