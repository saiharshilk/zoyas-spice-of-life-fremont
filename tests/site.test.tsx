import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { TODO, business, type WeeklyHours } from '../src/content/business';
import { headTags, jsonLd } from '../src/content/head';
import { formatTime, openStatus } from '../src/lib/hours';

const pristine = structuredClone(business);
beforeEach(() => void Object.assign(business, structuredClone(pristine)));
afterEach(() => void Object.assign(business, structuredClone(pristine)));

const html = () =>
  renderToString(<App />).replace(/<!-- -->/g, '').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
const text = () => html().replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');

describe('default, unconfirmed state', () => {
  it('shows the concept line and noindex', () => {
    expect(html()).toContain("Concept site — not yet affiliated with or approved by Zoya's Spice of Life");
    expect(headTags()).toContain('content="noindex"');
  });
  it('names no national cuisine outside reviews and the listed dish name', () => {
    const t = `${text()} ${headTags()}`.replace(/afghan kabab/gi, '');
    expect(t).not.toMatch(/afghan|pakistani|indian\b/i);
    expect(jsonLd().servesCuisine).toEqual(['Halal']);
  });
  it('hides everything that is unconfirmed', () => {
    const t = text();
    expect(t).not.toMatch(/TODO|zabiha|apna mandi|asian-owned|iftar|ramadan|order online|uber|\$25|certified/i);
    expect(html()).not.toContain('data-open-status');
    expect(html()).not.toContain('open-plaque');
    expect(t).not.toMatch(/\bOrder\b(?! )/);
    expect(t).toContain('Reported by guests, call to confirm');
    expect(t).toContain('Open late on Saturdays · Call for other days');
    expect(jsonLd()).not.toHaveProperty('openingHoursSpecification');
  });
  it('keeps the facts exact', () => {
    const t = text();
    expect(t).toContain('4.7 ★ · 104 Google reviews · as of Dec 2026');
    expect(t).toContain('3988 Washington Blvd, Fremont, CA 94538');
    expect(html()).toContain('href="tel:+15102479264"');
    for (const r of business.reviews) expect(t).toContain(`“${r.quote}”`);
    expect(headTags()).toContain("<title>Zoya's Spice of Life | Halal Kebabs, Kabuli Palaw &amp; Biryani in Fremont, CA</title>");
    expect(headTags()).not.toContain('&#39;');
  });
});

describe('flags', () => {
  it('approval removes the concept line and noindex', () => {
    business.isApprovedByOwner = true;
    expect(html()).not.toContain('Concept site');
    expect(headTags()).not.toContain('noindex');
  });
  it('cuisine label needs both the flag and a value', () => {
    business.cuisineLabelConfirmed = true;
    expect(headTags()).not.toContain('TODO');
    business.cuisineLabel = 'TestCuisine';
    expect(text()).toContain('TestCuisine · Halal kebabs');
    expect(headTags()).toMatch(/<title>.*TestCuisine/);
    expect(jsonLd().servesCuisine).toEqual(['Halal', 'TestCuisine']);
  });
  it('zabiha, Asian-owned, landmark and certifier', () => {
    Object.assign(business, { zabihaConfirmed: true, asianOwnedDisplayConfirmed: true, landmarkConfirmed: true, halalCertifier: 'TestBody' });
    expect(text()).toMatch(/Zabiha halal/);
    expect(text()).toContain('Asian-owned');
    expect(text()).toContain('Near Apna Mandi');
    expect(text()).toContain('Halal certified by TestBody');
  });
  it('buffet becomes a full section, and missing details ask people to call', () => {
    business.sundayBuffetConfirmed = true;
    business.sundayBuffet.days = 'Sundays';
    expect(text()).not.toContain('Reported by guests');
    expect(text()).toContain('Sundays');
    expect(text()).toContain('Call us for details');
    expect(text()).not.toContain('TODO');
  });
  it('iftar banner uses owner dates only', () => {
    business.iftarEnabled = true;
    expect(text()).toContain('Iftar buffet during Ramadan');
    expect(text()).toContain('Call us for details');
    business.iftar.dates = 'OWNER DATES';
    expect(text()).toContain('OWNER DATES');
  });
  it('order button, socials and menu appear once filled in', () => {
    business.orderUrl = 'https://order.example';
    business.socials = [{ label: 'Social', url: 'https://social.example' }];
    business.menu.Rice = [{ name: 'Test rice', price: '$1' }];
    expect(html().match(/https:\/\/order\.example/g)!.length).toBeGreaterThanOrEqual(2);
    expect(text()).toContain('Test rice');
    expect(text()).not.toContain('Curries');
  });
  it('hours switch on the table and the schema', () => {
    business.hours = week;
    expect(html()).toContain('<table');
    expect(jsonLd().openingHoursSpecification).toHaveLength(6);
  });
});

// Made-up hours, for testing the logic only.
const week: WeeklyHours = {
  monday: 'closed',
  tuesday: [{ open: '11:00', close: '21:00' }],
  wednesday: [{ open: '11:00', close: '21:00' }],
  thursday: [{ open: '11:00', close: '21:00' }],
  friday: [{ open: '11:00', close: '01:00' }],
  saturday: [{ open: '11:00', close: '23:00' }],
  sunday: [{ open: '11:00', close: '21:00' }],
};
describe('open/closed in America/Los_Angeles', () => {
  const at = (iso: string) => openStatus(week, new Date(iso), 'America/Los_Angeles');
  it('winter time (UTC-8)', () => {
    expect(at('2026-12-20T06:59:00Z')).toEqual({ open: true, until: '23:00' }); // Sat 10:59 PM
    expect(at('2026-12-20T07:00:00Z').open).toBe(false); // Sat 11:00 PM
  });
  it('summer time (UTC-7)', () => {
    expect(at('2026-07-11T18:00:00Z').open).toBe(true); // Sat 11:00 AM
    expect(at('2026-07-11T17:59:00Z')).toEqual({ open: false, next: { day: 'saturday', time: '11:00', today: true } });
  });
  it('runs past midnight and skips closed days', () => {
    expect(at('2026-12-19T08:30:00Z')).toEqual({ open: true, until: '01:00' }); // Sat 12:30 AM, Friday service
    expect(at('2026-12-21T06:00:00Z')).toEqual({ open: false, next: { day: 'tuesday', time: '11:00', today: false } }); // Sun 10 PM
  });
  it('formats times', () => {
    expect([formatTime('23:00'), formatTime('00:30'), formatTime('12:00')]).toEqual(['11 PM', '12:30 AM', '12 PM']);
  });
  it('never shows a status while hours are TODO', () => expect(business.hours).toBe(TODO));
});
