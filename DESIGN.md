# The Dastarkhan: design direction

## Concept

A dastarkhan is the cloth spread out for a shared meal. The site is that cloth: it unrolls in the
hero, the dishes are set down on it, and every section after that is another length of the same
textile. Sections alternate between **day** (cream, woven) and **evening** (indigo, hammered
copper), the way a table moves from lunch to a late dinner.

Two rules keep it from becoming a theme park:

1. **One motif per screen.** Kilim *or* star lattice *or* copper leads. The others stay quiet.
2. **Food, copper, textile, tile, fruit, spice. Nothing else.** No calligraphy, mosque or crescent
   shapes, flags, desert imagery, figures or alcohol.

## Honesty in the design

- Every fact comes from `src/content/business.ts`. A `TODO` there hides the element or shows
  "Call us for details". It never shows a guess.
- Dish pictures are renders of our own 3D models, labelled "Illustration. Photo coming soon".
- No national cuisine label until the owner confirms one. "Afghan Kabab" appears only as the name
  of a dish on the Google listing.

## Motif library

| Motif | How it is made | Where it is used |
|---|---|---|
| Kilim | Stepped diamonds and hooks on a cell grid (`src/lib/kilim.ts`). One generator feeds both the SVG bands and the 3D cloth | Hero cloth, section bands, card tops, footer border |
| Star lattice | 8- and 12-point stars from rotated squares | Background of About and the iftar banner |
| Hammered copper | Worley-noise normal map in 3D, radial gradients in SVG | Platters, teapot, medallion, buttons |
| Mirror-and-thread embroidery | Stitched rings around a small mirror disc | Halal badge, "Signature" flags |
| Pomegranate, saffron, almond, raisin, carrot | Instanced 3D, small SVG accents | Spread, medallion |
| Chai glass with steam | SVG icon, 3D glass | Visit scene and dividers. Never a menu claim |

## Colour

| Token | Hex | Role |
|---|---|---|
| `--saffron-cream` | `#FBF4E6` | Day background, text on dark |
| `--night-indigo` | `#17213A` | Evening background, text on light |
| `--copper` | `#B8683A` | Metal, borders, large accents |
| `--copper-deep` | `#8F4A24` | Derived: copper that passes AA for text and button fills |
| `--brass` | `#C9A050` | Accents; labels on dark only |
| `--pomegranate` | `#A3182F` | Main button, links on light |
| `--kilim-madder` | `#C0392B` | Textile red, never small text |
| `--lapis` | `#26508F` | Textile blue, focus ring on light |
| `--cardamom` | `#7A9A5A` | Textile green |
| `--saffron` | `#F2A21A` | Glow, focus ring on dark |

Body text is indigo on cream (about 14:1) or cream on indigo (about 14:1).

## Type

| Role | Face | Size |
|---|---|---|
| Name / hero | Playfair Display 600 | `clamp(3rem, 8.6vw, 8.25rem)`, line-height .92 |
| Section heading | Playfair Display 600 | `clamp(2.25rem, 5vw, 4.25rem)` |
| Dish name | Playfair Display 600 | `clamp(1.75rem, 3vw, 2.75rem)` |
| Body | Vazirmatn 400–600 (has Arabic script for a later version) | 1.0625rem / 1.65 |
| Tiny caps | Cinzel Decorative 700 | "Signature" flags only |
| Handwritten | Caveat 600 | "Made fresh to order" and similar notes |

## Layout

- Logical properties only (`ms-`, `pe-`, `start-`, `text-start`), so `dir="rtl"` mirrors the page.
- Wide platters first: the signature dishes get the large cards, the others sit below like side
  dishes.
- Cards are rounded rectangles with a kilim band on top. Review cards are small woven panels with a
  fringe.
- A buffet that is only reported by guests gets a small card beside the menu. A confirmed buffet
  gets a full section.

## Motion

| Moment | Detail |
|---|---|
| Load | Table, then the cloth wipes in from the inline start, then dishes open one by one. Built from rendered stills, so it plays at once on every device; the live scene cross-fades in on the same framing |
| Scroll, hero | The camera rises to a top-down view of the spread and the dishes are named |
| Scroll, bands | A back-and-forth weft line (`stroke-dashoffset`) weaves each kilim band in |
| Scroll, sections | 24px rise and fade, under 600ms, once |
| Hover | Cards lift, copper catches a sweep of light. Press: .97 "tap" |
| Reduced motion | Everything is already in place: posters only, no loops, no pinned hero |

## 3D plan

All geometry and textures are procedural. No GLBs, no downloaded textures.

| Scene | Contents | Interaction |
|---|---|---|
| **The spread** (hero) | Cloth on a low wooden table; palaw on hammered copper; kebabs over a brazier; layered biryani; flatbread; split pomegranate; chai glasses; teapot | Pointer parallax, device tilt, dish names on hover, scroll to top-down |
| **The grill** (favorites) | Skewers turning over coals; griddle for chapli kabab | Tap or hover a skewer, or use the buttons, to change the kebab; sparks |
| **The pour** (visit) | Copper teapot filling a glass | "Open" plaque only when real hours say so |

Light: warm key `#FFB86B`, copper bounce, indigo fill `#3E4E7A`, ACES tone mapping, light bloom.

Budget: under 80k triangles per scene, DPR capped at 1.75, instanced small parts, textiles drawn
once into one atlas, `frameloop="demand"` with a 30fps ambient ticker that stops offscreen.

Loading: the poster is in the HTML. Desktop loads 3D when the browser is idle. Phones load it at the
first touch or scroll, which keeps the first view light on mobile data. Without WebGL, on software
rendering or with data saver on, the posters stay and CSS steam is added.
