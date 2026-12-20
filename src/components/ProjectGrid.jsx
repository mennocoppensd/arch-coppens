import { FILTERS } from '../content'
import { mediaSrc } from '../lib/media'
import { SORTS, sortProjects } from '../lib/sort'

export default function ProjectGrid({ projects, filter, sort, onFilter, onSort, onOpen }) {
  const visible = sortProjects(
    projects.filter((project) => filter === 'alles' || project.cat.includes(filter)),
    sort,
  )

  return (
    <section className="archive" id="projecten">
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
        <label className="sort">
          sorteren
          <select value={sort} onChange={(event) => onSort(event.target.value)} aria-label="Projecten sorteren">
            {SORTS.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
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
