import { FILTERS } from '../content'
import { mediaSrc } from '../lib/media'

export default function ProjectGrid({ projects, filter, onFilter, onOpen }) {
  const visible = projects.filter((project) => filter === 'alles' || project.cat.includes(filter))

  return (
    <section className="archive">
      <div className="filters">
        <div role="tablist" aria-label="Projectfilters">
          {FILTERS.map((name) => (
            <button
              key={name}
              role="tab"
              aria-selected={name === filter}
              className={name === filter ? 'on' : ''}
              onClick={() => onFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <small>
          {visible.length} / {projects.length}
        </small>
      </div>
      <div className="grid">
        {visible.map((project) => (
          <button key={project.code} className="card" onClick={() => onOpen(project)}>
            <img src={mediaSrc(project.cover)} alt="" />
            <span>{project.code}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
