import { NAV } from '../content'
import { mediaSrc } from '../lib/media'

export default function Navbar({ page, onNavigate, logo }) {
  const logoSrc = !logo || logo === '/logo.jpg' ? '/logo.png' : logo

  return (
    <header className="nav">
      <div className="nav-inner">
        <button className="logo-btn" onClick={() => onNavigate('home')} aria-label="MCd architectuur, naar de startpagina">
          <img src={mediaSrc(logoSrc)} alt="MCd" />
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
      </div>
    </header>
  )
}
