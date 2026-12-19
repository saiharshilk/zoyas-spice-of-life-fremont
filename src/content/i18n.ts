/**
 * All interface copy. English only for now.
 * To add a language: add its code to Locale, copy the `en` block, set dir: 'rtl' for
 * Urdu, Dari or Pashto, and change `locale`. The layout uses logical CSS properties, so it mirrors.
 * Facts (address, phone, dishes, reviews) live in business.ts, not here.
 */
export type Locale = 'en';

const en = {
  dir: 'ltr' as 'ltr' | 'rtl',
  skip: 'Skip to content',
  nav: {
    label: 'Main',
    home: 'back to top',
    menu: 'Menu',
    buffet: 'Buffet',
    about: 'About',
    visit: 'Visit',
    reviews: 'Reviews',
    open: 'Open navigation',
    close: 'Close navigation',
  },
  actions: {
    label: 'Quick actions',
    call: 'Call',
    directions: 'Directions',
    getDirections: 'Get directions',
    order: 'Order',
    orderOnline: 'Order online',
    callForDetails: 'Call us for details',
  },
  hero: {
    inCity: 'in',
    delivery: 'Delivery',
    tilt: 'Tilt to look around',
    sceneLabel:
      'Illustrated 3D scene: a woven cloth on a low table, set with a copper platter of palaw, kebabs over glowing coals, layered biryani, flatbread, a split pomegranate and small glasses of tea.',
    dishLabels: { palaw: 'Kabuli Palaw', kebab: 'Lamb Kebab Platter', biryani: 'Biryani' },
  },
  favorites: {
    eyebrow: 'From the dastarkhan',
    title: 'House favorites',
    intro:
      'A dastarkhan is the cloth you spread for a shared meal. These are the dishes that stand out on our Google listing.',
    signature: 'Signature',
    madeToOrder: 'Made fresh to order',
    photoSoon: 'Illustration. Photo coming soon.',
    also: 'Guests also mention',
  },
  grill: {
    title: 'Over the coals',
    body: 'Platters are made fresh to order. Call ahead to skip the wait.',
    choose: 'Choose a kebab to grill',
    lamb: 'Lamb kebab',
    chapli: 'Chapli kabab',
    afghan: 'Afghan kabab',
    sceneLabel: 'Illustrated 3D scene: kebabs grilling over glowing coals. Now showing:',
  },
  buffet: {
    title: 'Sunday lunch buffet',
    reported: 'Reported by guests, call to confirm',
    body: 'Guests mention it in their Google reviews. We have not confirmed the details here yet, so please ring us before you set out.',
    days: 'Days',
    times: 'Times',
    price: 'Price',
    confirmedBody: 'Come hungry and bring the family.',
  },
  iftar: { title: 'Iftar buffet during Ramadan' },
  menu: {
    title: 'The menu',
    full: 'Full menu in the restaurant',
    body: 'Our menu and prices are not online yet. Give us a call and ask about anything you have in mind.',
    perPerson: 'per person, as reported on Google',
  },
  about: {
    title: 'Pull up a seat at the spread.',
    body: [
      'We are a welcoming, clean halal restaurant in Fremont, where kebabs and platters are made to order.',
      'Guests know us for our palaw, our kebabs and friendly, attentive service. Bring the family and share a few plates.',
    ],
  },
  reviews: {
    title: 'What guests say',
    readAll: (n: number) => `Read all ${n} reviews on Google`,
    ratingLabel: (v: number, n: number, d: string) =>
      `Rated ${v} out of 5 from ${n} Google reviews, as of ${d}. Opens Google Maps.`,
    ratingText: (v: number, n: number, d: string) => `${v} ★ · ${n} Google reviews · as of ${d}`,
  },
  visit: {
    title: 'Come and eat',
    address: 'Address',
    copy: 'Copy address',
    copied: 'Copied',
    copyFailed: 'Press and hold to copy',
    plusCode: 'Plus Code',
    hours: 'Hours',
    phone: 'Phone',
    services: 'Ways to eat',
    callAhead: 'Having a platter? Call ahead to skip the wait.',
    mapTitle: 'Map showing',
    openNow: 'Open',
    closedNow: 'Closed',
    until: 'until',
    opens: 'opens',
    closed: 'Closed',
    day: 'Day',
    sceneLabel: 'Illustrated 3D scene: a hammered copper teapot pouring tea into a small clear glass.',
    days: {
      monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday',
      friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday',
    },
  },
  footer: {
    listing: 'Info from our Google listing',
    concept: (name: string) => `Concept site — not yet affiliated with or approved by ${name}`,
    pictures: 'Dish pictures are illustrations, not photographs of our food.',
    asianOwned: 'Asian-owned',
    certifiedBy: 'Halal certified by',
  },
  meta: {
    title: (name: string, cuisine: string | null, city: string) =>
      `${name} | ${cuisine ? `${cuisine} ` : ''}Halal Kebabs, Kabuli Palaw & Biryani in ${city}`,
    description: (street: string, city: string, rating: number) =>
      `Halal restaurant at ${street}, ${city} — Kabuli Palaw, lamb kebab platters, chapli kabab and biryani, made fresh to order. Dine-in, curbside pickup & delivery. Rated ${rating} on Google.`,
    ogAlt: 'Illustrated spread of palaw, kebabs, biryani, flatbread and pomegranate on a woven cloth',
  },
};

export const strings: Record<Locale, typeof en> = { en };
export const locale: Locale = 'en';
export const t = strings[locale];
