import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

const PAGES = {
  bureau: {
    title: 'Bureau',
    paragraphs: [
      'Ieder project wordt aanzien als een unieke vraag en het is belangrijk dat bij iedere opgave wordt gezocht naar de essentie van deze unieke vraag. Het proces van het conceptuele bouwen wordt gekenmerkt door een intense samenwerking en veelvuldig overleg met de opdrachtgever. Het is een zoektocht naar de individuele behoeften en de uiteindelijke vertaling naar de optimale functionaliteit. In een open benadering worden vragen gesteld en mogelijkheden getoetst, zodat de gewenste kwaliteit gedefinieerd wordt.',
      'In bestaande situaties creëert men veelal ruimte door op te ruimen, door maat en samenhang te bepalen en daarbij helder te maken wat onoverzichtelijk is. Overboord gooien is immers een primitieve manier van ordenen. Ruimte is ook wel een synoniem voor vrijheid: door een ruimte te vrijwaren van geluid, koude of wind ontstaat een specifiek klimaat en krijgt een plek betekenis: veiligheid, intimiteit, bestendigheid.',
      'Doel van het ontwerpproces is de essentie te willen verbeelden en die in detail te verlevendigen. Het detail geeft de materie zeggingskracht. Er wordt veel aandacht besteed aan de keuze van materialen en details, zowel om de gebruikswaarde en vormgeving van de ruimte te verhogen alsook om de duurzaamheid van het gebouw in het algemeen en het behoud van de kwaliteit van zijn onderdelen te waarborgen.',
    ],
  },
  team: {
    title: 'Team',
    people: [
      { name: "Marc Coppens d'Eeckenbrugge", role: 'architect — zaakvoerder' },
      { name: 'Mike Vekeman', role: 'architect' },
      { name: 'Dorine Browaeys', role: 'administratief medewerker' },
    ],
    note: 'Wij zoeken een enthousiaste medewerker. Ben je (stagiair-)architect, creatief, technisch onderlegd en wil je doorgroeien in een klein gedreven team, bel of mail ons om af te spreken.',
  },
  vacature: {
    title: 'Vacature',
    paragraphs: [
      'Wij zoeken een enthousiaste medewerker.',
      'Ben je (stagiair-)architect, creatief, technisch onderlegd en wil je doorgroeien in een klein gedreven team, bel of mail ons om af te spreken.',
    ],
  },
  contact: {
    title: 'Contact',
    lines: [
      { label: 'Bureau', value: "Marc Coppens d'Eeckenbrugge architectuur bvba" },
      { label: 'Adres', value: 'Hofveld 8a, 1730 Asse' },
      { label: 'Telefoon', value: '02 453 16 88', href: 'tel:+3224531688' },
      { label: 'E-mail', value: 'arch.coppens@telenet.be', href: 'mailto:arch.coppens@telenet.be' },
      { label: 'BTW', value: 'BE0829.013.666' },
    ],
    paragraphs: [
      'Ingeschreven bij de orde van architecten van de provincie Vlaams-Brabant.',
      'Tour & Taxis, Koninklijk Pakhuis — Havenlaan 86c bus 101, 1000 Brussel.',
      'Reglement van beroepsplichten.',
    ],
  },
}

export function defaultSite() {
  const projects = JSON.parse(readFileSync(join(root, 'src', 'data', 'projects.json'), 'utf8'))
  return {
    theme: {
      ink: '#1c1c1c',
      muted: '#6b6b6b',
      line: '#e4e2de',
      paper: '#f6f5f2',
      white: '#ffffff',
      overlay: '#121212',
    },
    logo: '/logo.jpg',
    footer: {
      name: 'MCd architectuur',
      address: 'Hofveld 8a, 1730 Asse',
      phone: '02 453 16 88',
      phoneHref: 'tel:+3224531688',
      email: 'arch.coppens@telenet.be',
    },
    pages: PAGES,
    projects,
  }
}

export function validSite(site) {
  return Boolean(
    site &&
      typeof site === 'object' &&
      site.theme &&
      site.pages &&
      Array.isArray(site.projects) &&
      site.footer,
  )
}
