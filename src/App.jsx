import { useEffect, useMemo, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProjectGrid from './components/ProjectGrid'
import ProjectDialog from './components/ProjectDialog'
import LandingHero from './components/LandingHero'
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
      home: 'MCd architectuur',
      projecten: 'Projecten',
      bureau: site.pages.bureau?.title || 'Bureau',
      team: site.pages.team?.title || 'Team',
      vacature: site.pages.vacature?.title || 'Vacature',
      contact: site.pages.contact?.title || 'Contact',
      beheer: 'Beheer',
    }
    const label = project ? project.code : titles[route.page] || 'Projecten'
    document.title = route.page === 'home' && !project ? 'MCd architectuur' : `MCd architectuur — ${label}`
    if (route.page !== 'project') window.scrollTo(0, 0)
  }, [route.page, route.code, project, site.pages])

  function go(next, replace = false) {
    const url = hrefFor(
      next.page,
      next.filter ?? route.filter,
      next.code,
      next.sort ?? route.sort,
      next.from ?? route.from,
    )
    if (replace) window.history.replaceState({}, '', url)
    else window.history.pushState({}, '', url)
    setRoute(readRoute())
  }

  function onNavigate(page) {
    go({
      page,
      filter: page === 'projecten' || page === 'home' ? route.filter : 'alles',
      sort: page === 'projecten' || page === 'home' ? route.sort : 'alfabetisch',
      from: page === 'home' ? 'home' : 'projecten',
    })
  }

  function onFilter(filter) {
    if (filter === route.filter && (route.page === 'projecten' || route.page === 'home')) return
    go({ page: route.page === 'home' ? 'home' : 'projecten', filter, sort: route.sort, from: route.page === 'home' ? 'home' : 'projecten' })
  }

  function onSort(sort) {
    if (sort === route.sort && (route.page === 'projecten' || route.page === 'home')) return
    go({ page: route.page === 'home' ? 'home' : 'projecten', filter: route.filter, sort, from: route.page === 'home' ? 'home' : 'projecten' })
  }

  function onOpen(item) {
    const from = route.page === 'home' ? 'home' : 'projecten'
    go({ page: 'project', code: item.code, filter: route.filter, sort: route.sort, from })
  }

  function onClose() {
    const page = route.from === 'home' ? 'home' : 'projecten'
    go({ page, filter: route.filter, sort: route.sort, from: page })
    if (page === 'home') {
      window.requestAnimationFrame(() => {
        document.getElementById('projecten')?.scrollIntoView()
      })
    }
  }

  const onHome = route.page === 'home' || (route.page === 'project' && route.from === 'home')
  const showArchive = onHome || route.page === 'projecten' || route.page === 'project'
  const navPage = route.page === 'project' ? 'projecten' : route.page === 'home' ? '' : route.page

  return (
    <div className={`app${onHome ? ' app--home' : ''}`}>
      <Navbar page={navPage} logo={site.logo} onNavigate={onNavigate} />
      {ready && onHome && (
        <LandingHero projects={site.projects} title={site.footer?.name || 'MCd architectuur'} />
      )}
      <main className="app-main">
        {!ready && <p className="admin-status">Laden…</p>}
        {ready && showArchive && (
          <ProjectGrid
            projects={site.projects}
            filter={route.filter}
            sort={route.sort}
            onFilter={onFilter}
            onSort={onSort}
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
