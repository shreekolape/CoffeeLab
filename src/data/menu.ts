export type Category = 'espresso' | 'pour-over' | 'cold' | 'non-coffee' | 'bites'
export type Filter = 'all' | Category

export type MenuItem = {
  id: string
  category: Category
  name: string
  notes: string
  /** Coffee only: origin + altitude tag */
  origin?: string
  alt?: string
  price: number
}

export const categories: { id: Filter; label: string; blurb?: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'espresso', label: 'Espresso', blurb: 'Pulled at 93°C on single-origin beans.' },
  { id: 'pour-over', label: 'Pour-over', blurb: 'Brewed by hand, one cup at a time.' },
  { id: 'cold', label: 'Cold', blurb: 'Slow, cold and clean.' },
  { id: 'non-coffee', label: 'Non-coffee', blurb: 'For the slower hours.' },
  { id: 'bites', label: 'Bites', blurb: 'Baked and built in-house.' },
]

export const menu: MenuItem[] = [
  { id: 'espresso', category: 'espresso', name: 'Espresso', notes: 'Dark chocolate, jaggery', origin: 'Baba Budangiri', alt: '1,800 m', price: 160 },
  { id: 'cortado', category: 'espresso', name: 'Cortado', notes: 'Caramel, toasted almond', origin: 'Baba Budangiri', alt: '1,800 m', price: 200 },
  { id: 'cappuccino', category: 'espresso', name: 'Cappuccino', notes: 'Cocoa, honey', origin: 'Chikmagalur', alt: '1,400 m', price: 220 },
  { id: 'altitude-flat-white', category: 'espresso', name: 'Altitude Flat White', notes: 'Milk chocolate, hazelnut', origin: 'Baba Budangiri', alt: '1,800 m', price: 230 },

  { id: 'bb-v60', category: 'pour-over', name: 'Baba Budangiri V60', notes: 'Apricot, black tea, brown sugar', origin: 'Baba Budangiri', alt: '1,800 m', price: 280 },
  { id: 'araku-aeropress', category: 'pour-over', name: 'Araku AeroPress', notes: 'Orange, cinnamon, cacao nib', origin: 'Araku Valley', alt: '1,100 m', price: 300 },
  { id: 'coorg-chemex', category: 'pour-over', name: 'Coorg Chemex', notes: 'Plum, molasses', origin: 'Coorg', alt: '1,200 m', price: 290 },

  { id: 'cold-brew-18', category: 'cold', name: 'Cold Brew 18', notes: 'Chocolate, low acidity, 18-hr steep', price: 240 },
  { id: 'espresso-tonic', category: 'cold', name: 'Espresso Tonic', notes: 'Citrus, bright, orange peel', price: 260 },
  { id: 'iced-filter-kaapi', category: 'cold', name: 'Iced Filter Kaapi', notes: 'Chicory, condensed milk, a South Indian classic', price: 220 },

  { id: 'matcha-latte', category: 'non-coffee', name: 'Ceremonial Matcha Latte', notes: 'Grassy, creamy', price: 260 },
  { id: 'masala-chai', category: 'non-coffee', name: 'Cutting Masala Chai', notes: 'Ginger, cardamom', price: 140 },
  { id: 'hot-chocolate', category: 'non-coffee', name: '70% Hot Chocolate', notes: 'Dark, rich', price: 220 },

  { id: 'croissant', category: 'bites', name: 'Butter Croissant', notes: 'Baked every morning', price: 180 },
  { id: 'banana-bread', category: 'bites', name: 'Banana Walnut Bread', notes: 'Warm, toasted', price: 160 },
  { id: 'pesto-paneer', category: 'bites', name: 'Pesto Paneer Sandwich', notes: 'Sourdough, sun-dried tomato', price: 240 },
  { id: 'basque-cheesecake', category: 'bites', name: 'Basque Cheesecake', notes: 'Burnt top, creamy centre', price: 280 },
]

export const menuById = Object.fromEntries(menu.map((m) => [m.id, m])) as Record<string, MenuItem>
