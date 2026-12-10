export const phases = [
  { n: 1, label: 'Website', live: true },
  { n: 2, label: 'AI ordering' },
  { n: 3, label: 'Live dashboard' },
  { n: 4, label: 'Owner summary' },
] as const

export type Feature = {
  phase: number
  id: 'chat' | 'kanban' | 'summary'
  title: string
  body: string
  benefits: string[]
}

export const features: Feature[] = [
  {
    phase: 2,
    id: 'chat',
    title: 'WhatsApp AI Ordering Agent',
    body: 'Customers order the way they already talk to you, on WhatsApp. The agent reads the message, confirms every item with its price, takes UPI payment and sends the order straight to your kitchen.',
    benefits: [
      'Takes orders 24/7 in Hindi, Marathi or English, by text or voice note',
      'No missed orders when your staff are busy',
      'No commission to aggregators',
    ],
  },
  {
    phase: 3,
    id: 'kanban',
    title: 'Live Orders Dashboard',
    body: 'Every order, from WhatsApp, the counter or your website, lands on one board. Your team moves it along; the customer hears about it automatically.',
    benefits: [
      'The kitchen sees every order in one place',
      'Customers get automatic status updates',
      'Works on any tablet or laptop',
    ],
  },
  {
    phase: 4,
    id: 'summary',
    title: '9 PM Owner Summary',
    body: 'Every night at 9, one WhatsApp message tells you how the day went: orders, revenue, what sold, what is running low and who still owes you.',
    benefits: ['Know your day in 10 seconds', 'Catch stock issues before they happen', 'No spreadsheets'],
  },
]

export type ServiceIcon = 'web' | 'qr' | 'calendar' | 'chat' | 'star' | 'loyalty' | 'chart' | 'ai'

export const services: { icon: ServiceIcon; title: string; body: string }[] = [
  { icon: 'web', title: 'Café & restaurant websites', body: 'Fast, beautiful sites like this one, built around your brand.' },
  { icon: 'qr', title: 'Digital QR menus', body: 'Scan-to-view menus you can update in seconds, no reprinting.' },
  { icon: 'calendar', title: 'Table booking systems', body: 'Reservations that land on your phone, with reminders for guests.' },
  { icon: 'chat', title: 'WhatsApp ordering', body: 'Orders and payments straight from the chat your customers already use.' },
  { icon: 'star', title: 'Google reviews & profile management', body: 'More reviews, accurate hours and photos that bring people in.' },
  { icon: 'loyalty', title: 'Regulars Engine: loyalty & win-back', body: 'Rewards and friendly win-back messages that keep regulars coming back.' },
  { icon: 'chart', title: 'Custom owner dashboards', body: 'Sales, stock and staff numbers on one screen, built for you.' },
  { icon: 'ai', title: 'AI agents for your business', body: 'Assistants that answer, order, remind and report while you work.' },
]

export const customPages = [
  'Our Story',
  'Events & Workshops',
  'Catering & Bulk Orders',
  'Gift Cards',
  'Careers',
  'Franchise Enquiry',
  'Blog / Coffee Journal',
  'Online Store',
]

/* ------------------------------------------------------------------ */
/* The Regulars Engine (headline add-on, second section on /owners)   */
/* ------------------------------------------------------------------ */

export type RegularsIcon = 'winback' | 'usual' | 'theme' | 'slow' | 'birthday' | 'friend'

export const regulars = {
  id: 'regulars',
  stripChip: '+ Regulars Engine',
  eyebrow: 'The Regulars Engine',
  headline: 'Turn first-timers into regulars.',
  sub: 'You already pay apps to find new customers. This brings back the ones you have, automatically, on WhatsApp. No social media needed.',
  pill: 'Coming soon · Add-on · Builds on Phase 2 ordering',

  chat: {
    contact: 'KOVA Coffee Lab',
    status: 'AI assistant · online',
    typingStatus: 'typing…',
    system: 'Riya · last visit 18 days ago',
    winBack: 'Hey Riya, we haven’t seen you in a while ☕ Your usual Cold Brew 18 is on us with any order this week.',
    progress: { label: 'Your altitude', prefix: 'You’re at', altitude: 1200, unit: 'm', summit: 1800, summitLabel: 'Summit 1,800 m', sub: '2 visits to the summit 🏔' },
    reply: 'omg coming saturday!',
    confirm: 'See you Saturday ☕ Your usual: pickup or dine-in?',
    times: { winBack: '11:02 AM', reply: '11:09 AM', confirm: '11:09 AM' },
    ariaLabel:
      'Mockup: a WhatsApp win-back conversation. Riya last visited 18 days ago. KOVA offers her usual Cold Brew 18 free with any order this week and shows her rewards progress: 1,200 metres, two visits from the summit. Riya replies that she is coming Saturday, and KOVA asks whether she wants pickup or dine-in.',
  },

  dashboard: {
    title: 'Regulars Engine',
    period: 'This month',
    tiles: [
      { label: 'Regulars brought back this month', value: 38, prefix: '' },
      { label: 'Revenue from them', value: 14200, prefix: '₹' },
    ],
    spark: { label: 'Returning visits · last 4 weeks', weeks: ['W1', 'W2', 'W3', 'W4'], values: [6, 9, 11, 12] },
    funnel: { sentLabel: 'Win-back sent', sent: 52, backLabel: 'Came back', back: 38 },
    activity: 'Just now · Riya booked for Saturday',
    sample: 'Sample data',
    ariaLabel:
      'Mockup with sample data: the owner’s Regulars Engine dashboard for this month. 38 regulars brought back, ₹14,200 in revenue from them, returning visits rising each week (6, 9, 11, 12), and 52 win-back messages sent of which 38 customers came back (73%).',
  },

  rewards: {
    title: 'The altitude rewards track',
    start: '0 m · First visit',
    stops: [
      { alt: 600, label: '600 m', reward: 'Free cookie' },
      { alt: 1200, label: '1,200 m', reward: 'Free signature drink' },
      { alt: 1800, label: '1,800 m · Summit', reward: 'A bag of KOVA beans + your name on the Regulars Wall' },
    ],
    caption: 'Every café gets its own theme. KOVA’s is altitude. Yours could be anything.',
  },

  features: [
    { icon: 'winback', title: 'Win-back nudges', body: 'Customers who drift away get one friendly message with a reason to come back.' },
    { icon: 'usual', title: 'Remembers their usual', body: '“Your usual Cortado, pickup at 5?” One tap to reorder.' },
    { icon: 'theme', title: 'Your own rewards theme', body: 'A loyalty journey designed around your brand, not a generic stamp card.' },
    { icon: 'slow', title: 'Fill slow hours', body: 'Empty Tuesday afternoon? Send a time-limited offer to nearby regulars only.' },
    { icon: 'birthday', title: 'Birthday week', body: 'A treat during their birthday week. They rarely come alone.' },
    { icon: 'friend', title: 'Bring a friend', body: 'Both get rewarded. Your best customers become your marketing.' },
  ] satisfies { icon: RegularsIcon; title: string; body: string }[],

  neverSpam: { label: 'Never spam', chips: ['Opt-in at first order', '2–4 messages a month, max', 'Only when there’s a reason'] },

  cta: {
    title: 'Want this for your café?',
    button: 'Ask about the Regulars Engine',
    whatsappText: 'Hi Shree, I saw the KOVA demo. I’d like to know more about the Regulars Engine.',
  },

  /** Extra line in the 9 PM summary mockup (inserted before "Low stock"). */
  summaryLine: { icon: '🔁', label: 'Regulars back today', value: 7 },
}

export const steps = [
  { title: 'Discovery call', body: 'A short call about your café, your customers and what you need first.' },
  { title: 'Design', body: 'A custom design in your brand, reviewed with you before anything is built.' },
  { title: 'Launch', body: 'Built, tested on every screen size and live on your own domain.' },
  { title: 'Maintain & grow', body: 'Menu updates, fixes and new tools, added as your café grows.' },
]
