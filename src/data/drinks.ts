export type Layer = {
  name: string
  ml: number
  color: string
  opacity?: number
  /** Visual treatment inside the glass */
  kind?: 'liquid' | 'foam' | 'tonic'
}

export type Glass = {
  /** Drawing capacity in ml (sets how full the glass looks) */
  capacity: number
  /** Inner widths and height in SVG units (viewBox 240 × 280) */
  top: number
  bottom: number
  height: number
}

export type Drink = {
  id: string
  name: string
  price: number
  note: string
  temp: string
  glass: Glass
  /** Bottom → top */
  layers: Layer[]
  extras?: ('ice' | 'orange' | 'bubbles')[]
}

export const drinks: Drink[] = [
  {
    id: 'cortado',
    name: 'Kova Cortado',
    price: 200,
    note: 'Equal parts, nothing hidden. Caramel and toasted almond.',
    temp: '65°C',
    glass: { capacity: 78, top: 104, bottom: 86, height: 118 },
    layers: [
      { name: 'Espresso', ml: 30, color: '#3B1E10' },
      { name: 'Steamed milk', ml: 30, color: '#E6D0B4', kind: 'foam' },
    ],
  },
  {
    id: 'cold-brew',
    name: 'Cold Brew 18',
    price: 240,
    note: 'Steeped for 18 hours. Chocolate, low acidity, very calm.',
    temp: '4°C',
    glass: { capacity: 270, top: 118, bottom: 98, height: 186 },
    layers: [{ name: 'Cold brew', ml: 200, color: '#3A1C0D', opacity: 0.92 }],
    extras: ['ice'],
  },
  {
    id: 'espresso-tonic',
    name: 'Espresso Tonic',
    price: 260,
    note: 'Bright tonic, a floating shot and a twist of orange.',
    temp: '6°C',
    glass: { capacity: 225, top: 98, bottom: 90, height: 196 },
    layers: [
      { name: 'Tonic', ml: 150, color: '#F2E9D0', opacity: 0.13, kind: 'tonic' },
      { name: 'Espresso', ml: 30, color: '#6A3216', opacity: 0.95 },
    ],
    extras: ['bubbles', 'orange'],
  },
  {
    id: 'flat-white',
    name: 'Altitude Flat White',
    price: 230,
    note: 'A double ristretto under silky microfoam. Milk chocolate, hazelnut.',
    temp: '62°C',
    glass: { capacity: 190, top: 116, bottom: 92, height: 140 },
    layers: [
      { name: 'Double ristretto', ml: 40, color: '#45210F' },
      { name: 'Microfoam', ml: 120, color: '#EEE1CD', kind: 'foam' },
    ],
  },
]
