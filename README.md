# Zoya's Spice of Life

- **Live site:** https://saiharshilk.github.io/zoyas-spice-of-life-fremont/
- **Repository:** https://github.com/saiharshilk/zoyas-spice-of-life-fremont

A one-page website for a halal restaurant at 3988 Washington Blvd, Fremont, CA 94538.

> **Concept site.** It is not yet affiliated with or approved by the restaurant. Until the owner
> approves it, the footer says so and search engines are told not to index it.

## Lighthouse scores

Measured on the live address on 19 December 2026 with Lighthouse 13.9.1.

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Mobile | 100 | 100 | 100 | 66 (see below) |
| Desktop | 99 | 100 | 100 | 66 (see below) |

- SEO is 66 only because of the `noindex` tag that stays until the owner approves the site. The same
  build without that tag scores 100.
- On phones the live 3D loads at the first touch or scroll, so the mobile score measures the page with
  its still images, not the running 3D scenes.

## Run it

Needs Node 20.19 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Type-checks, builds and prerenders the page into `dist/` |
| `npm run preview` | Serves `dist/` the way GitHub Pages will |
| `npm test` | Tests the flags, the facts and the open/closed logic |
| `npm run check:facts` | Searches the built page for claims that are not in `business.ts` |
| `npm run posters` | Re-renders the still images from the 3D scenes (needs Chrome) |

**To publish, push to `main`.** GitHub Actions tests, builds and deploys in about a minute.

## Update the content

Every fact lives in [`src/content/business.ts`](src/content/business.ts). Interface wording is in
[`src/content/i18n.ts`](src/content/i18n.ts).

Anything marked `TODO` is hidden on the site, or shown as "Call us for details". Replace `TODO` with
what the owner tells you. Do not guess.

| To do this | Change this |
|---|---|
| Approve the site (removes the concept line and the noindex tag) | `isApprovedByOwner: true` |
| Show the cuisine in the hero, title and search data | `cuisineLabel: '…'` and `cuisineLabelConfirmed: true` |
| Say "Zabiha halal" | `zabihaConfirmed: true` |
| Name a halal certifier | `halalCertifier: '…'` |
| Turn the buffet card into a full section | Fill in `sundayBuffet`, then `sundayBuffetConfirmed: true` |
| Show the "Asian-owned" badge | `asianOwnedDisplayConfirmed: true` |
| Show "Near Apna Mandi" | `landmarkConfirmed: true` |
| Show the name in another script | `nativeScriptName: { text, lang, dir }` and `nativeScriptConfirmed: true` |
| Show the Order buttons | `orderUrl: 'https://…'` (a direct link from the owner) |
| Add menu items and prices | Add items under `menu`. Empty categories stay hidden |

### Hours

Replace `hours: TODO` with the full week. The table, the open/closed badge, the "Open" plaque and the
search data then switch on by themselves, in Fremont time.

```ts
hours: {
  monday: 'closed',
  tuesday: [{ open: 'HH:MM', close: 'HH:MM' }], // 24-hour clock
  // … every day. A close time earlier than the open time means "after midnight".
},
```

### Iftar banner, each Ramadan

1. Ask the owner for this year's dates, times and price.
2. Fill in `iftar.dates`, `iftar.times` and `iftar.price` as plain text.
3. Set `iftarEnabled: true` and push.
4. Set it back to `false` when Ramadan ends.

The site never works out the dates itself.

### Photos

1. Get the original files from the owner, with permission. Do not save them from Google.
2. Put them in `public/photos/`.
3. For a dish, set its `photo: 'file.jpg'`. It replaces the illustration and the "coming soon" label.
4. For the About section, set `photos: [{ file: 'room.jpg', alt: 'What the photo shows' }]`.

## Add a custom domain later

1. Create `public/CNAME` containing only the domain, for example `www.example.com`.
2. In [`src/content/site.ts`](src/content/site.ts), set `SITE_ORIGIN` to the new address and
   `BASE_PATH` to `/`.
3. At the domain registrar, add a `CNAME` record for `www` pointing to `saiharshilk.github.io`. For a
   bare domain, add the `A` records from
   [GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).
4. In the repository, open Settings → Pages, enter the domain and tick "Enforce HTTPS".

## Questions to ask the owner

- [ ] How do you describe your food: Afghan, Pakistani, Indian, a mix?
- [ ] What are your full weekly hours?
- [ ] Is the meat zabiha? Is there a halal certification you would like named?
- [ ] Sunday lunch buffet: which days, what times, what price?
- [ ] Do you run an iftar buffet during Ramadan? Would you like a banner for it?
- [ ] Can you share your current menu and prices, including any chai?
- [ ] Do you have a direct online ordering link?
- [ ] Who is Zoya? Is there a story you would like told, in your own words?
- [ ] Would you like "Asian-owned" shown?
- [ ] Is "near Apna Mandi" a helpful directions hint?
- [ ] Which neighborhood name do you prefer?
- [ ] Would you like Urdu, Dari, Pashto or another language on the site?
- [ ] What are your social media pages?
- [ ] May we use your photos and video?
- [ ] Would you like this site added as the "Website" on your Google Business Profile?

## How it works

- React, TypeScript, Vite and Tailwind CSS. The page is prerendered, so text shows before scripts run.
- Three.js scenes in `src/three`, modelled in code. No downloaded models or textures.
- Stills of the scenes show at once. Computers load the live 3D when the browser is idle. Phones load
  it at the first touch or scroll. Devices without WebGL, with software rendering or with data saver
  on keep the stills. Add `?3d=off` or `?3d=force` to the address to test either path.
- With "reduce motion" on, everything is still.
- Layout uses logical CSS properties, so a right-to-left language only needs `dir: 'rtl'` in
  `i18n.ts`.

Design decisions are in [DESIGN.md](DESIGN.md). Fonts and libraries are in [CREDITS.md](CREDITS.md).

## Licence

The code is under the [MIT License](LICENSE). The business name, business information, review
excerpts and any photos the owner supplies belong to Zoya's Spice of Life or their authors and are
not covered by it.
