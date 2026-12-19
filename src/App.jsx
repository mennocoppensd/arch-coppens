import { useEffect, useMemo, useState } from 'react'
import projects from './data/projects.json'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProjectGrid from './components/ProjectGrid'
import ProjectDialog from './components/ProjectDialog'
import InfoPage from './pages/InfoPage'
import { hrefFor, readRoute } from './lib/route'

const TITLES = {
  projecten: 'MCd architectuur — Projecten',
  bureau: 'MCd architectuur — Bureau',
  team: 'MCd architectuur — Team',
  vacature: 'MCd architectuur — Vacature',
  contact: 'MCd architectuur — Contact',
}

export default function App() {
  const [route, setRoute] = useState(readRoute)

  useEffect(() => {
    const sync = () => setRoute(readRoute())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const project = useMemo(
    () => (route.page === 'project' ? projects.find((item) => item.code === route.code) : null),
    [route],
  )

  useEffect(() => {
    const title = project ? `MCd architectuur — ${project.code}` : TITLES[route.page] || TITLES.projecten
    document.title = title
    window.scrollTo(0, 0)
  }, [route.page, route.code, project])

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

  return (
    <div className="app">
      <Navbar page={route.page === 'project' ? 'projecten' : route.page} onNavigate={onNavigate} />
      <main>
        {route.page === 'projecten' || route.page === 'project' ? (
          <ProjectGrid
            projects={projects}
            filter={route.filter}
            onFilter={onFilter}
            onOpen={onOpen}
          />
        ) : (
          <InfoPage page={route.page} onNavigate={onNavigate} />
        )}
      </main>
      <Footer onNavigate={onNavigate} />
      {project && <ProjectDialog key={project.code} project={project} onClose={onClose} />}
      {route.page === 'project' && !project && (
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
