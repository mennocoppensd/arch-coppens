export default function InfoPage({ page, content, footer, onNavigate }) {
  if (!content) return null

  return (
    <article className="info">
      <h1>{content.title}</h1>
      {content.people && (
        <ul className="people">
          {content.people.map((person) => (
            <li key={`${person.name}-${person.role}`}>
              <strong>{person.name}</strong>
              <span>{person.role}</span>
            </li>
          ))}
        </ul>
      )}
      {content.lines && (
        <dl className="contact-lines">
          {content.lines.map((line) => (
            <div key={`${line.label}-${line.value}`}>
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
      {page === 'vacature' && footer && (
        <p>
          <a href={`mailto:${footer.email}`}>{footer.email}</a>
          {' · '}
          <a href={footer.phoneHref}>{footer.phone}</a>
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
