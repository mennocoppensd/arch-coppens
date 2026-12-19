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
