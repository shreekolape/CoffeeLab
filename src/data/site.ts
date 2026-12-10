export const site = {
  name: 'KOVA Coffee Lab',
  shortName: 'KOVA',
  tagline: 'Coffee from 1,800 metres.',
  description:
    'KOVA Coffee Lab, a specialty café in Koregaon Park, Pune. Single-origin Karnataka coffee that travels from 1,800 metres to your cup.',
  address: {
    line1: 'Lane 6, Koregaon Park',
    line2: 'Pune 411001',
    short: 'Lane 6, Koregaon Park',
  },
  hours: {
    label: 'Mon–Sun, 8:00 AM – 11:00 PM',
    open: 8, // 24h
    close: 23,
  },
  instagram: { handle: '@kova.coffeelab', url: '#' },
  journey: 'BABA BUDANGIRI 1,800 M → PUNE 560 M → YOUR CUP 0 M',
} as const

export const author = {
  name: 'Shree Kolape',
  role: 'Web developer',
  city: 'Pune',
  portfolio: 'https://shreeportfolio-one.vercel.app',
  phoneDisplay: '+91 88051 02004',
  phoneHref: 'tel:+918805102004',
  email: 'workwidshree@gmail.com',
  whatsapp:
    'https://wa.me/918805102004?text=Hi%20Shree%2C%20I%20saw%20the%20KOVA%20demo%20and%20want%20a%20website%20for%20my%20caf%C3%A9',
} as const

/** WhatsApp chat link to the author with a pre-filled message. */
export const whatsappLink = (text: string) => `https://wa.me/918805102004?text=${encodeURIComponent(text)}`

export type Stat = { value: number; display: string; unit?: string; label: string }

export const stats: Stat[] = [
  { value: 18, display: '18', unit: 'HRS', label: 'Cold brew steep' },
  { value: 3, display: '3', label: 'Partner estates' },
  { value: 42, display: '42', label: 'Seats' },
  { value: 11, display: '11', unit: 'PM', label: 'Open till' },
]

export const spaceChips = ['Fast Wi-Fi', 'Plug points at every table', 'Quiet zone upstairs'] as const

export type NavItem = { to: string; label: string; transitionLabel: string; accent?: boolean }

export const navItems: NavItem[] = [
  { to: '/', label: 'Home', transitionLabel: 'Home' },
  { to: '/menu', label: 'Menu', transitionLabel: 'Menu' },
  { to: '/visit', label: 'Visit', transitionLabel: 'Visit' },
  { to: '/owners', label: 'For Café Owners', transitionLabel: 'For Owners', accent: true },
]

/** Name shown on the transition curtain for a given pathname. */
export function pageLabel(pathname: string): string {
  const match = navItems.find((n) => n.to === pathname)
  return match ? match.transitionLabel : 'Lost'
}
