import { NAV } from '../content'

export default function Navbar({ page, onNavigate }) {
  return (
    <header className="nav">
      <button className="logo-btn" onClick={() => onNavigate('projecten')} aria-label="MCd architectuur, naar projecten">
        <img src="/logo.jpg" alt="MCd" />
      </button>
      <nav>
        {NAV.map((item) => (
          <button
            key={item.id}
            className={page === item.id || (item.id === 'projecten' && page === 'project') ? 'on' : ''}
            onClick={() => onNavigate(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  )
}
