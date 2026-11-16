// Pemeriksa pita teks berjalan (marquee).
// Jalankan:  npm run check:marquee
// Memastikan tiap slot rapi dan tidak ada teks yang sama di dua slot dalam satu halaman.
import { marquees as home } from '../src/data/content.js';
import { kimmy } from '../src/data/kimmy.js';
import * as vyrezta from '../src/data/vyrezta.js';
import * as pinnacle from '../src/data/pinnacle.js';
import * as saisho from '../src/data/saisho.js';
import * as vishalarasa from '../src/data/vishalarasa.js';
import * as aurora from '../src/data/aurora.js';
import * as nalura from '../src/data/nalura.js';
import * as gallery from '../src/data/gallery.js';
import * as feedme from '../src/data/feedme.js';
import * as stayalive from '../src/data/stayalive.js';
import * as birthday from '../src/data/birthday.js';

const pages = {
  'Home': { hero: { a: home.hero }, explore: home.explore, video: home.video },
  'About Kimmy': kimmy.marquees,
  'About VYRÉZTA': vyrezta.marquees,
  'Project Pinnacle': pinnacle.marquees,
  'Project Saisho': saisho.marquees,
  'Project Vishalarasa': vishalarasa.marquees,
  'Project Aurora': aurora.marquees,
  'Project Nalura': nalura.marquees,
  'Gallery': gallery.marquees,
  'Merch Feed Me': feedme.marquees,
  'Merch Stay Alive': stayalive.marquees,
  'Merch Birthday': birthday.marquees,
};

const MAX_ITEMS = 5;
const errors = [];
let bands = 0;

for (const [page, slots] of Object.entries(pages)) {
  if (!slots) { errors.push(`${page}: data "marquees" tidak ditemukan`); continue; }
  const seen = new Map();
  for (const [slot, band] of Object.entries(slots)) {
    for (const [key, items] of Object.entries(band)) {
      const where = `${page} › ${slot}.${key}`;
      bands++;
      if (!Array.isArray(items) || items.length < 3) { errors.push(`${where}: minimal 3 item`); continue; }
      if (items.length > MAX_ITEMS) errors.push(`${where}: maksimal ${MAX_ITEMS} item (ada ${items.length})`);
      if (items[items.length - 1] !== 'VYRÉZTA') errors.push(`${where}: item terakhir harus 'VYRÉZTA'`);
      items.forEach((t) => {
        if (typeof t !== 'string' || !t.trim()) errors.push(`${where}: ada item kosong`);
        if (/undefined|NaN|\[object/.test(String(t))) errors.push(`${where}: teks rusak "${t}"`);
        const k = String(t).trim().toLowerCase();
        if (k !== 'vyrézta') {
          if (seen.has(k)) errors.push(`${where}: "${t}" sudah dipakai di ${seen.get(k)} (halaman sama)`);
          else seen.set(k, `${slot}.${key}`);
        }
      });
    }
  }
}

if (errors.length) {
  console.error('❌ Marquee bermasalah:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log(`✅ ${Object.keys(pages).length} halaman, ${bands} pita: semua slot valid dan tidak ada teks ganda.`);
