/**
 * SINGLE SOURCE OF TRUTH for Zoya's Spice of Life.
 * Every component, meta tag and JSON-LD field reads from this file.
 *
 * TODO = not confirmed by the owner yet. The site hides it or says
 * "Call us for details". Replace a TODO only with something the owner told you.
 */
export const TODO = 'TODO' as const;
export type Todo<T> = T | typeof TODO;

/** Narrowing helper: true once a value has been filled in. */
export const isSet = <T>(value: Todo<T>): value is T => value !== TODO;

export type Day =
  | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
/** 24h "HH:MM". A close earlier than its open means "after midnight". */
export type TimeRange = { open: string; close: string };
export type WeeklyHours = Record<Day, TimeRange[] | 'closed'>;

export type MenuCategory =
  | 'Kebabs & Platters' | 'Rice' | 'Curries' | 'Breads' | 'Chai & Drinks' | 'Desserts';
export type MenuItem = { name: string; price: string; description?: string };

export type DishId = 'palaw' | 'lamb-platter' | 'chapli' | 'afghan-kabab' | 'biryani';
export type Dish = {
  id: DishId;
  name: string;
  descriptor: string;
  signature: boolean;
  madeToOrderNote: boolean;
  /** File name in /public/photos once the owner sends originals. */
  photo: Todo<string>;
};

export type Review = { quote: string; author: string; source: string };

export type Business = typeof business;

export const business = {
  // ───────────── Owner-controlled flags ─────────────
  /** true removes the "Concept site" footer line AND the noindex tag. */
  isApprovedByOwner: false as boolean,
  /** true (with cuisineLabel set) shows the label in hero, title and JSON-LD. */
  cuisineLabelConfirmed: false as boolean,
  /** true changes the "Halal" badge to "Zabiha halal". */
  zabihaConfirmed: false as boolean,
  /** true (with sundayBuffet filled in) turns the small card into a full section. */
  sundayBuffetConfirmed: false as boolean,
  /** true (with iftar filled in) shows the Ramadan iftar banner. */
  iftarEnabled: false as boolean,
  /** true shows an "Asian-owned" badge. */
  asianOwnedDisplayConfirmed: false as boolean,
  /** true shows the landmark as a directions hint. */
  landmarkConfirmed: false as boolean,
  /** true (with nativeScriptName set) shows the name in the owner's chosen script. */
  nativeScriptConfirmed: false as boolean,

  // ───────────── Identity ─────────────
  name: "Zoya's Spice of Life",
  googleCategory: 'Halal restaurant',
  /** TODO: ask the owner how they describe their food. */
  cuisineLabel: TODO as Todo<string>,
  /** Used until the label above is confirmed. */
  foodSummary: 'Halal kebabs, palaw, biryani & more',
  /** TODO: only if the owner names a certification body. */
  halalCertifier: TODO as Todo<string>,
  /** TODO: name in another script, plus its language code and direction. */
  nativeScriptName: TODO as Todo<{ text: string; lang: string; dir: 'rtl' | 'ltr' }>,
  /** TODO: the owner's own words about Zoya and the restaurant. */
  ownerStory: TODO as Todo<string>,

  // ───────────── Place ─────────────
  address: {
    street: '3988 Washington Blvd',
    city: 'Fremont',
    region: 'CA',
    postalCode: '94538',
    country: 'US',
  },
  plusCode: 'G2JR+RH Fremont, California',
  geo: { lat: 37.5320013, lng: -121.9585681 },
  /** TODO: the owner's preferred neighborhood wording. "Fremont, CA" until then. */
  neighborhood: TODO as Todo<string>,
  /** From a guest review. Hidden until landmarkConfirmed is true. */
  landmark: 'Near Apna Mandi',
  googleMapsUrl:
    "https://www.google.com/maps/place/Zoya's+Spice+of+Life/@37.5320013,-121.9585681,17z/data=!3m1!4b1!4m6!3m5!1s0x808fc155e7c2d3ab:0xb44dc4395b3148c7!8m2!3d37.5320013!4d-121.9585681!16s%2Fg%2F11yw_wqgh8",
  googleFeatureId: '0x808fc155e7c2d3ab:0xb44dc4395b3148c7',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=37.5320013,-121.9585681',

  // ───────────── Contact ─────────────
  phone: { display: '(510) 247-9264', href: 'tel:+15102479264', schema: '+1-510-247-9264' },
  /** TODO: direct ordering link from the owner. The Order button is hidden until then. */
  orderUrl: TODO as Todo<string>,
  /** TODO: e.g. [{ label: 'Instagram', url: 'https://…' }] */
  socials: TODO as Todo<{ label: string; url: string }[]>,

  // ───────────── Hours ─────────────
  timezone: 'America/Los_Angeles',
  /** TODO: full weekly hours. Filling this in switches on the table and open/closed badge. */
  hours: TODO as Todo<WeeklyHours>,
  /** The only confirmed fact: Saturday closes at 11 PM. */
  hoursFallback: 'Open late on Saturdays · Call for other days',
  hoursKnownFact: 'Saturday: closes 11 PM',

  // ───────────── Google listing ─────────────
  price: '$20–30',
  priceNote: '$20–30 per person, reported by 45 people on Google',
  rating: { value: 4.7, count: 104, asOf: 'Dec 2026' },
  services: ['Dine-in', 'Curbside pickup', 'No-contact delivery'],

  // ───────────── Buffet & iftar ─────────────
  /** TODO: days, times and price from the owner. */
  sundayBuffet: {
    days: TODO as Todo<string>,
    times: TODO as Todo<string>,
    price: TODO as Todo<string>,
  },
  /** TODO: the owner supplies dates each year. Never calculate or guess them. */
  iftar: {
    dates: TODO as Todo<string>,
    times: TODO as Todo<string>,
    price: TODO as Todo<string>,
  },

  // ───────────── Food ─────────────
  dishes: [
    {
      id: 'palaw',
      name: 'Kabuli Palaw (Lamb)',
      descriptor: 'Fragrant rice with lamb, traditionally topped with carrots and raisins.',
      signature: true,
      madeToOrderNote: false,
      photo: TODO,
    },
    {
      id: 'lamb-platter',
      name: 'Lamb Kebab Platter',
      descriptor: 'Lamb kebabs, served as a platter.',
      signature: true,
      madeToOrderNote: true,
      photo: TODO,
    },
    {
      id: 'chapli',
      name: 'Chapli Kabab',
      descriptor: 'A flat, spiced minced-meat kebab.',
      signature: false,
      madeToOrderNote: false,
      photo: TODO,
    },
    {
      id: 'afghan-kabab',
      name: 'Afghan Kabab',
      descriptor: 'A kebab our Google guests mention by name.',
      signature: false,
      madeToOrderNote: false,
      photo: TODO,
    },
    {
      id: 'biryani',
      name: 'Biryani',
      descriptor: 'Spiced rice, cooked in layers.',
      signature: false,
      madeToOrderNote: false,
      photo: TODO,
    },
  ] as Dish[],
  /** Other dishes named on the Google listing. */
  alsoMentioned: ['Kabobs', 'Chicken dishes'],
  /** TODO: which chai (if any) is on the menu. Nothing is listed until confirmed. */
  chai: TODO as Todo<string[]>,
  /** TODO: menu with prices. Only categories that have items are shown. */
  menu: {
    'Kebabs & Platters': [],
    Rice: [],
    Curries: [],
    Breads: [],
    'Chai & Drinks': [],
    Desserts: [],
  } as Record<MenuCategory, MenuItem[]>,

  // ───────────── Photos ─────────────
  /** TODO: originals from the owner, with permission. Do not download them from Google. */
  photos: TODO as Todo<{ file: string; alt: string }[]>,

  // ───────────── Reviews: verbatim excerpts, do not edit ─────────────
  reviews: [
    {
      quote:
        'I love this place. Have been back several times. The food is amazing. Delicious!',
      author: 'Shelley W.',
      source: 'Google review, Nov 2026',
    },
    {
      quote: 'The chapli kabab was amazing.',
      author: 'Faizan K.',
      source: 'Google review, Oct 2026',
    },
    {
      quote: "I went to Zoya's yesterday for their lunch buffet and it was really tasty!",
      author: 'Syed A.',
      source: 'Google review, Dec 2026',
    },
    {
      quote:
        'The food was fresh, flavorful, and delicious, and the service was friendly and attentive.',
      author: 'Google visitor update',
      source: 'Jul 2026',
    },
  ] as Review[],
};

// ───────────── Derived helpers (no facts of their own) ─────────────
export const cityLine = (b: Business = business) =>
  `${b.address.city}, ${b.address.region} ${b.address.postalCode}`;
export const addressLine = (b: Business = business) => `${b.address.street}, ${cityLine(b)}`;
export const confirmedCuisine = (b: Business = business): string | null =>
  b.cuisineLabelConfirmed && isSet(b.cuisineLabel) ? b.cuisineLabel : null;
export const halalLabel = (b: Business = business) => (b.zabihaConfirmed ? 'Zabiha halal' : 'Halal');
export const mapEmbedUrl = (b: Business = business) =>
  `https://www.google.com/maps?q=${encodeURIComponent(`${b.name}, ${addressLine(b)}`)}&z=16&output=embed`;
