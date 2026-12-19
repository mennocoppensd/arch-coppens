export default function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div>
        <strong>MCd architectuur</strong>
        <span>Hofveld 8a, 1730 Asse</span>
      </div>
      <div>
        <a href="tel:+3224531688">02 453 16 88</a>
        <a href="mailto:arch.coppens@telenet.be">arch.coppens@telenet.be</a>
      </div>
      <button onClick={() => onNavigate('contact')}>contact</button>
    </footer>
  )
}
