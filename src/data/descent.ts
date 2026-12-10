export type ChapterArt = 'cherry' | 'dry' | 'roast' | 'grind' | 'cup'

export type Chapter = {
  alt: number
  altLabel: string
  title: string
  body: string
  /** Lab-data readouts. Written in capitals already (no CSS uppercase, so "µm" survives). */
  data: string[]
  art: ChapterArt
}

export const chapters: Chapter[] = [
  {
    alt: 1800,
    altLabel: '1,800',
    title: 'Cherry',
    body: 'Hand-picked ripe cherries on the slopes of Baba Budangiri, Karnataka.',
    data: ['BABA BUDANGIRI', 'SHADE-GROWN', 'HAND-PICKED'],
    art: 'cherry',
  },
  {
    alt: 1200,
    altLabel: '1,200',
    title: 'Sun-dried',
    body: '21 days on raised beds, turned by hand every few hours.',
    data: ['21 DAYS', 'RAISED BEDS', 'TURNED BY HAND'],
    art: 'dry',
  },
  {
    alt: 560,
    altLabel: '560',
    title: 'Roast',
    body: 'Roasted in small batches in Pune at 212°C for 11 minutes.',
    data: ['212°C', '11 MIN', 'SMALL BATCH · PUNE'],
    art: 'roast',
  },
  {
    alt: 120,
    altLabel: '120',
    title: 'Grind',
    body: 'Ground in-house to 400 microns, minutes before brewing.',
    data: ['400 µm', 'IN-HOUSE', 'MINUTES BEFORE BREWING'],
    art: 'grind',
  },
  {
    alt: 0,
    altLabel: '0',
    title: 'Your cup',
    body: 'Poured at 93°C. The journey ends with you.',
    data: ['93°C', '0 M', 'LANE 6 · KOREGAON PARK'],
    art: 'cup',
  },
]

export const MAX_ALT = 1800
