export default function Footer({ footer, onNavigate }) {
  return (
    <footer className="site-footer">
      <div>
        <strong>{footer.name}</strong>
        <span>{footer.address}</span>
      </div>
      <div>
        <a href={footer.phoneHref}>{footer.phone}</a>
        <a href={`mailto:${footer.email}`}>{footer.email}</a>
      </div>
      <button onClick={() => onNavigate('contact')}>contact</button>
      <button onClick={() => onNavigate('beheer')}>beheer</button>
    </footer>
  )
}
