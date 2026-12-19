import { PAGES } from '../content'

export default function InfoPage({ page, onNavigate }) {
  const content = PAGES[page]

  return (
    <article className="info">
      <h1>{content.title}</h1>
      {content.people && (
        <ul className="people">
          {content.people.map((person) => (
            <li key={person.name}>
              <strong>{person.name}</strong>
              <span>{person.role}</span>
            </li>
          ))}
        </ul>
      )}
      {content.lines && (
        <dl className="contact-lines">
          {content.lines.map((line) => (
            <div key={line.label}>
              <dt>{line.label}</dt>
              <dd>
                {line.href ? <a href={line.href}>{line.value}</a> : line.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {content.paragraphs?.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {content.note && <p>{content.note}</p>}
      {page === 'vacature' && (
        <p>
          <a href="mailto:arch.coppens@telenet.be">arch.coppens@telenet.be</a>
          {' · '}
          <a href="tel:+3224531688">02 453 16 88</a>
        </p>
      )}
      {page === 'team' && (
        <button className="text-link" onClick={() => onNavigate('vacature')}>
          Bekijk de vacature
        </button>
      )}
    </article>
  )
}
