const FACT_LABELS = {
  programma: 'Programma',
  bouwheer: 'Bouwheer',
  bouwjaar: 'Bouwjaar',
  locatie: 'Locatie',
}

export function parseProjectText(text) {
  const facts = []
  const body = []
  let factsDone = false

  for (const raw of (text || '').split('\n')) {
    const line = raw.trim()
    if (!factsDone) {
      const match = line.match(/^(programma|bouwheer|bouwjaar|locatie):\s*(.*)$/i)
      if (match && match[2]) {
        facts.push({
          key: match[1].toLowerCase(),
          label: FACT_LABELS[match[1].toLowerCase()],
          value: match[2],
        })
        continue
      }
      if (!line) continue
      factsDone = true
    }
    body.push(raw)
  }

  return { facts, body: body.join('\n').trim() }
}

export function fieldsFromProject(project) {
  const parsed = parseProjectText(project.text)
  const value = (key) => parsed.facts.find((fact) => fact.key === key)?.value || ''
  return {
    programma: project.programma ?? value('programma'),
    bouwheer: project.bouwheer ?? value('bouwheer'),
    bouwjaar: project.bouwjaar ?? value('bouwjaar'),
    locatie: project.locatie ?? value('locatie'),
    description: project.description ?? parsed.body,
  }
}

export function composeProjectText(fields) {
  const lines = []
  if (fields.programma) lines.push(`programma: ${fields.programma}`)
  if (fields.bouwheer) lines.push(`bouwheer: ${fields.bouwheer}`)
  if (fields.bouwjaar) lines.push(`bouwjaar: ${fields.bouwjaar}`)
  if (fields.locatie) lines.push(`locatie: ${fields.locatie}`)
  const description = (fields.description || '').trim()
  if (description) {
    if (lines.length) lines.push('')
    lines.push(description)
  }
  return lines.join('\n')
}

