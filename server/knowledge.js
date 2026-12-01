/* ============================================================================
   KNOWLEDGE BASE chatbot VYRÉZTA

   Semua isi di sini DIAMBIL LANGSUNG dari file data website (file data di src/pages/ dan src/common/data/), jadi kalau kamu
   mengubah teks/tanggal/harga di file data, chatbot otomatis ikut berubah. Tidak ada data yang
   disalin manual (menghindari salah ketik).

   Yang DISENGAJA tidak dimasukkan (karena memang tidak tampil di website / hanya contoh):
     - features.nameStory & features.logoMeaning di vyrezta.js (bernilai false = disembunyikan)
     - struktur organisasi (org) -> masih berstatus "sedang perbaikan / contoh"
     - `news` di content.js -> tidak ditampilkan di halaman mana pun
     - teks pita berjalan (marquee), path gambar, kode ID YouTube, komentar developer

   Hanya dipakai di server (api/chat.js). Tidak pernah dikirim ke browser.
   ============================================================================ */

import { site, navItems, stats, announcement, corners, timeline, quickLinks } from '../src/common/data/content.js';
import { kimmy } from '../src/pages/about/kimmy/data/kimmy.js';
import * as vy from '../src/pages/about/vyrezta/data/vyrezta.js';
import { J } from '../src/pages/join/data/join.js';
import * as pin from '../src/pages/project/pinnacle/data/pinnacle.js';
import * as sai from '../src/pages/project/saisho/data/saisho.js';
import * as vis from '../src/pages/project/vishalarasa/data/vishalarasa.js';
import * as aur from '../src/pages/project/aurora/data/aurora.js';
import * as nal from '../src/pages/project/nalura/data/nalura.js';
import * as feed from '../src/pages/merchandise/feed-me/data/feedme.js';
import * as stay from '../src/pages/merchandise/stay-alive/data/stayalive.js';
import * as bday from '../src/pages/merchandise/birthday/data/birthday.js';
import * as gal from '../src/pages/gallery/data/gallery.js';
import { events as manualEvents } from '../src/pages/schedule/schedule/data/calendar.js';

/* ---------- Peta halaman (HARUS sama dengan ROUTE_PATH di src/common/hooks/hooks.js; dicek oleh `npm run test:chat`) ---------- */
export const PAGES = [
  { route: 'home', path: '/', label: 'Beranda', about: 'Halaman utama: hero, Informasi Terkini (pengumuman), Eksplorasi seluruh sudut, Kimmy Moment (video), Jejak Perjalanan (timeline 2023-2026), Kalender Kegiatan, dan Featured Videos (YouTube).' },
  { route: 'about-kimmy', path: '/about/kimmy', label: 'About Kimmy', about: 'Profil Kimmy, perkenalan (jikoshoukai), video debut, journey, jejak panggung (setlist), social media terbaru, featured videos, dan milestone.' },
  { route: 'about-vyrezta', path: '/about/vyrezta', label: 'About VYRÉZTA', about: 'Tentang fanbase, nilai, siapa yang bisa bergabung, sistem keanggotaan, cara menjadi anggota resmi, project, galeri kegiatan, dan community guidelines.' },
  { route: 'project-pinnacle', path: '/project/pinnacle', label: '#P1nn4clePursuit', about: 'Halaman project Pinnacle Pursuit (Project 01).' },
  { route: 'project-saisho', path: '/project/saisho', label: '#SaishoNoRamune', about: 'Halaman project Saisho No Ramune (Project 02).' },
  { route: 'project-vishalarasa', path: '/project/vishalarasa', label: '#Vishalarasa', about: 'Halaman project Vishalarasa (Project 03).' },
  { route: 'project-aurora', path: '/project/aurora', label: '#Aurora100kmAway', about: 'Halaman project Aurora a Hundred Kilometer Away (Project 04).' },
  { route: 'project-nalura', path: '/project/nalura', label: '#NaluraXVI', about: 'Halaman project Nalura XVI - De Anima Lenta (Seitansai 2026).' },
  { route: 'gallery', path: '/gallery', label: 'Gallery', about: 'Galeri foto Kimmy dengan filter album (Kostum, Backstage, Sehari-hari); klik foto untuk memperbesar.' },
  { route: 'merch-feedme', path: '/merchandise/feed-me', label: 'Merchandise Feed Me', about: 'Dokumentasi merchandise pertama: Feed Me Edition.' },
  { route: 'merch-stayalive', path: '/merchandise/stay-alive', label: 'Merchandise Stay Alive', about: 'Dokumentasi merchandise kedua: Stay Alive Edition.' },
  { route: 'merch-birthday', path: '/merchandise/birthday-t-shirt', label: 'Kimmy Birthday T-Shirt', about: 'Detail Kimmy Birthday T-Shirt 2026: harga, ukuran, size chart, galeri, tombol order.' },
  { route: 'jadwal', path: '/jadwal', label: 'Jadwal Kimmy', about: 'Kalender show theater, event, dan live streaming Kimmy.' },
  { route: 'streaming', path: '/streaming', label: 'Streaming', about: 'Tonton live IDN Live & Showroom Kimmy di website, plus replay.' },
  { route: 'news', path: '/news', label: 'News', about: 'Berita dan pengumuman resmi JKT48.' },
  { route: 'gabung', path: '/gabung', label: 'Gabung / VYRÉZTA News', about: 'Update terbaru VYRÉZTA dan VYRÉZTA Family (Fan Interactions & Fanbase Events) serta tombol Join VYRÉZTA Family.' },
];

const link = (route) => {
  const p = PAGES.find((x) => x.route === route);
  return p ? `[${p.label}](${p.path})` : '';
};

/* ---------- Utilitas pemformat ---------- */
const clean = (s) => String(s == null ? '' : s).replace(/\*\*|__/g, '').replace(/\s+/g, ' ').trim();
const rupiah = (n) => `Rp${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
const ul = (arr, f = (x) => x) => arr.map((x) => `- ${f(x)}`).join('\n');
const sec = (title, body) => `\n## ${title}\n${body.trim()}\n`;

/* ---------- Bagian-bagian knowledge ---------- */
function general() {
  const nav = navItems.map((n) => (n.children ? `${n.label}: ${n.children.map((c) => `${c.label} (${c.desc})`).join('; ')}` : n.label));
  return sec('INFO UMUM WEBSITE', `
Nama: ${site.name} (dibaca "Vyrézta"), ${site.tagline} ${site.established}. Website ini BUKAN platform resmi, tidak dikelola oleh, dan tidak berafiliasi dengan pihak official fanbase VYRÉZTA yang asli. Website ini murni proyek simulasi atau eksplorasi desain untuk portofolio pribadi pengembang. Desain antarmuka (UI/UX) terinspirasi dari Cavallery. Jika ditanya soal keanggotaan, pendaftaran, atau merchandise, jawab bahwa website ini tidak menyediakannya.
Sapaan di Beranda: "Home of ${site.name}'s". Teks sambutan: "From first support to endless memories. ${site.name} menyambut setiap pendukung dengan kehangatan yang sama, menciptakan kenangan indah di setiap babak berikutnya."
Footer: "${site.name}. Hadir untuk mendukung, merayakan, dan berbagi setiap langkah perjalanan bersama." dengan slogan "Terbang bersama, VYRÉZTA!"
Tema tampilan: website punya mode terang dan gelap (tombol tema di header).
Menu header: ${nav.join(' | ')}.
Website ini tidak menautkan ke media sosial fanbase mana pun.
Nama lama: fanbase ini sebelumnya bernama GROVY. Pengumuman utama di Beranda (${announcement.date}, ${announcement.place}) berjudul "${announcement.title}".
Isi pengumuman: "${clean(announcement.body)}" Tautan selengkapnya: ${announcement.selengkapnya}
Angka yang ditampilkan di Beranda: ${stats.map((s) => `${s.value}${s.suffix} ${s.label}`).join(', ')}.
Pintasan cepat di Beranda: ${quickLinks.map((q) => `${q.title} (${q.desc})`).join('; ')}.
Section "Informasi Terkini": Pengumuman resmi komunitas, info open member, kopdar, serta kegiatan terbaru VYRÉZTA; saat ini 01 pengumuman aktif.
Section "Eksplorasi seluruh sudut" ("Jelajahi semua tentang kami") berisi kartu: ${corners.map((c) => `${c.title} (${c.desc})`).join('; ')}.
Section "${site.judul}" di Beranda: video "${site.desc}" (Official teaser).
Section "Jejak Perjalanan" di Beranda (Dari langkah pertama hingga hari ini): ${timeline.map((t) => `${t.year} ${t.title} - ${t.desc}`).join(' | ')}
Section "Featured Videos" di Beranda: video YouTube berisi keseruan, vlog, show practice, serta momen terbaik VYRÉZTA (judul video dimuat otomatis dari YouTube).
Section "Kalender Kegiatan" di Beranda: ${Object.keys(manualEvents).length === 0 ? 'saat ini belum ada acara komunitas yang dijadwalkan secara manual; kalender yang sama juga menampilkan jadwal show/event/live Kimmy secara otomatis.' : Object.entries(manualEvents).map(([d, e]) => `${d}: ${e.title}, ${e.time}, ${e.place}`).join('; ')}
`);
}

function pagesMap() {
  return sec('PETA HALAMAN (satu-satunya tautan internal yang boleh kamu berikan)', PAGES.map((p) => `- ${link(p.route)} -> ${p.about}`).join('\n'));
}

function profileKimmy() {
  const k = kimmy;
  const info = k.info.map(([a, b]) => `${a}: ${b}`).join('\n');
  return sec(`PROFIL KIMMY (halaman ${link('about-kimmy')})`, `
${k.subName}.
${info}
Jikoshoukai (perkenalan diri) Kimmy: "${k.jikoshoukai.lines.join(' ')}". Di halaman ada pemutar audio perkenalan.
Media sosial Kimmy: ${k.socials.map((s) => `${s.label} ${s.href}`).join(' | ')}.
Video debut: "${k.debutVideo.title}" (video YouTube di halaman About Kimmy).
Catatan umur: Kimmy berulang tahun 8 Maret; Birthday T-Shirt 2026 dan project Nalura XVI menandai ulang tahun ke-16 (2026). Tanggal sekarang ada di bagian atas instruksi; hitung umur hanya jika ditanya, berdasarkan tanggal lahir.
Journey (bagian "Jejak Perjalanan" di About Kimmy, dan "Dari awal hingga hari ini"): ${k.journey.map((j) => `${j.year} - ${j.title}: ${j.sub}`).join(' | ')}.
Jejak panggung (setlist yang ditampilkan di About Kimmy): ${k.stage.setlists.map((s) => s.title).join(', ')}. (Ejaan di website bisa berbeda antar halaman, mis. "Ramune No Namikata" / "Ramune No Nomikata"; sebut sesuai konteks.)
Bagian lain di About Kimmy: Social Media (postingan terbaru Kimmy di X dan TikTok, diambil otomatis), Featured Videos (YouTube), dan Milestone.
`);
}

function milestonesKimmy() {
  const lines = kimmy.milestones.map((m) => `- ${m.date}: ${clean(m.title)}${m.desc ? ` - ${clean(m.desc)}` : ''}${m.tag ? ` [tag: ${m.tag}]` : ''}`).join('\n');
  return sec(`MILESTONE KIMMY (${kimmy.milestones.length} momen, urut dari lama ke baru, halaman ${link('about-kimmy')})`, `
"Shonichi" = hari pertama (penampilan pertama) pada sebuah setlist/event. Jangan menambah arti lain.
${lines}
`);
}

function aboutVyrezta() {
  return sec(`TENTANG VYRÉZTA (halaman ${link('about-vyrezta')})`, `
${vy.about.sub}. ${vy.about.intro}
Kutipan: "${vy.about.quote}"
Nilai utama: ${vy.about.chips.join(', ')}.
Apa itu VYRÉZTA: ${vy.whatIs.desc}
Nilai-nilai:
${ul(vy.whatIs.values, (v) => `${v.title}: ${v.text}`)}

Siapa yang bisa bergabung: ${vy.whoCan.lead}
${ul(vy.whoCan.points, (p) => `${p.title}: ${p.text}`)}
${vy.whoCan.closing}

Sistem keanggotaan: ${vy.membership.desc}
${vy.membership.tiers.map((t) => `${t.title} (${t.tag}):\n${ul(t.items)}`).join('\n')}
Catatan: ${vy.membership.note}

Cara menjadi Anggota Resmi (${vy.steps.desc}):
${vy.steps.list.map((s, i) => `${i + 1}. ${s.title} - ${s.text}`).join('\n')}
${vy.steps.noteTitle}: ${vy.steps.note}
Status pendaftaran: website tidak mencantumkan tanggal periode Open Member yang sedang berjalan. Di halaman ${link('gabung')} ada tombol "${J.stay.cta}" yang mengarah ke formulir Google Form, namun tautan formulir yang terpasang saat ini berstatus formulir tertutup. Arahkan pengunjung memantau akun media sosial resmi untuk pengumuman Open Member.

Setelah bergabung (${vy.afterJoin.desc}):
${ul(vy.afterJoin.items, (i) => `${i.title}: ${i.text}`)}

Struktur organisasi: bagian "Struktur" di halaman About VYRÉZTA saat ini berstatus sedang diperbarui/maintenance; belum ada susunan pengurus resmi yang ditampilkan. Jangan menyebut nama pengurus atau jabatan.
Cerita nama dan arti logo: belum ditampilkan di website.
Galeri Kegiatan (${vy.gallery.desc}): bagian galeri dokumentasi kegiatan di halaman About VYRÉZTA.
Ajakan penutup (${vy.outro.title} ${vy.outro.accent}): ${vy.outro.text.join(' ')} ${vy.outro.welcome}
`);
}

function guidelines() {
  const r = vy.rules;
  return sec(`COMMUNITY GUIDELINES (halaman ${link('about-vyrezta')}, bagian Guidelines)`, `
${r.hello} ${r.intro.join(' ')}
${r.list.map((x, i) => `${i + 1}. ${x.title} - ${x.text}`).join('\n')}
${r.closingTitle} ${r.closing.join(' ')}
`);
}

function projectsOverview() {
  return sec(`DAFTAR PROJECT VYRÉZTA UNTUK KIMMY`, `
${vy.projects.desc}
Ringkasan di halaman About VYRÉZTA:
${ul(vy.projects.list, (p) => `${p.tag}: ${p.text}`)}
Project kelima di menu Project: ${nal.hero.hashtag.replace('DeAnimaLenta', '')} (${nal.hero.tagline}) - ${nal.hero.sub}, ${nal.hero.quote}.
Menu Project: ${navItems.find((n) => n.id === 'project').children.map((c) => `${c.label} (${c.desc})`).join('; ')}.
Penomoran di halaman: Project 01 Pinnacle Pursuit, Project 02 Saisho No Ramune, Project 03 Vishalarasa, Project 04 Aurora a Hundred Kilometer Away. Nalura XVI adalah project khusus Seitansai (ulang tahun) 2026 bertema senja.
`);
}

function steps(s) {
  return s.steps.map((x) => `- ${x.title}: ${x.lead} ${x.text}`).join('\n');
}

function projPinnacle() {
  return sec(`PROJECT #P1nn4clePursuit (halaman ${link('project-pinnacle')})`, `
${pin.hero.label}. ${pin.hero.title} - ${pin.hero.sub}. ${pin.hero.desc} Kata kunci: ${pin.hero.chips.join(', ')}.
Hubungan dengan Kimmy: di milestone, ulang tahun ke-14 Kimmy (8 Maret 2024) bertagar #P1nn4clePursuit.
Arti: ${pin.meaning.lead} ${pin.meaning.leadStrong} ${pin.meaning.body} Pilar: ${pin.meaning.pillars.map((p) => `${p.title} (${p.text})`).join('; ')}.
Filosofi - "${pin.philosophy.quote}"
${steps(pin.philosophy)}
Berjalan bersama: ${pin.together.lead} ${pin.together.leadStrong} ${pin.together.body} ${pin.together.closing.join(' ')}
Jejak dalam perjalanan (${pin.traces.desc}) ${pin.traces.note} Ada video dokumentasi.
Penutup: ${pin.outro.line} ${pin.outro.accent}
`);
}

function projSaisho() {
  return sec(`PROJECT #SaishoNoRamune (halaman ${link('project-saisho')})`, `
${sai.hero.label}. ${sai.hero.title} - ${sai.hero.sub}. ${sai.hero.desc} Kata kunci: ${sai.hero.chips.join(', ')}.
Arti: ${sai.meaning.lead} ${sai.meaning.leadStrong} ${sai.meaning.body} Pilar: ${sai.meaning.pillars.map((p) => `${p.title} (${p.text})`).join('; ')}.
Filosofi - "${sai.philosophy.quote}"
${steps(sai.philosophy)}
Momen Pertama: ${sai.moments.desc} ${sai.moments.note} (${sai.moments.photos.length} foto dokumentasi).
Penutup: ${sai.outro.line} ${sai.outro.accent}
`);
}

function projVishalarasa() {
  return sec(`PROJECT #Vishalarasa (halaman ${link('project-vishalarasa')})`, `
${vis.hero.label}. ${vis.hero.title} - ${vis.hero.sub}. ${vis.hero.desc} Kata kunci: ${vis.hero.chips.join(', ')}.
Arti: ${vis.meaning.intro} ${vis.meaning.words.map((w) => `${w.word} (${w.script}) = ${w.meaning}`).join('; ')}. ${vis.meaning.lead} ${vis.meaning.leadStrong} ${vis.meaning.body}
Filosofi - "${vis.philosophy.quote}"
${steps(vis.philosophy)}
Momen Pertama: ${vis.moments.desc} (${vis.moments.photos.length} foto dokumentasi). Ada video dokumentasi.
Penutup: ${vis.outro.line} ${vis.outro.accent}
`);
}

function projAurora() {
  const a = aur;
  return sec(`PROJECT #Aurora100kmAway (halaman ${link('project-aurora')})`, `
${a.hero.label}. ${a.hero.lines.join(' ')} - ${a.hero.sub}. ${a.hero.desc} Kata kunci: ${a.hero.chips.join(', ')}.
Cerita: ${a.story.paragraphs.join(' ')} ${a.story.whyQ} ${a.story.why} ${a.story.after.join(' ')}
Tour guide: ${a.story.guide.lead} ${a.story.guide.text} Rumus konsep: ${a.story.formula.join(' = ')}.
Peta perjalanan (${a.journey.desc}):
${a.journey.stops.map((s) => `- KM ${s.km} - ${s.title}: ${s.text} (show: ${s.show})`).join('\n')}
Dokumentasi: ${a.gallery.photos.length} foto. Video: ${a.videos.items.map((v) => `${v.videoLabel} (${v.caption})`).join('; ')}.
Penutup: ${a.outro.line} ${a.outro.accent}
`);
}

function projNalura() {
  const n = nal;
  return sec(`PROJECT #NaluraXVI (halaman ${link('project-nalura')})`, `
${n.hero.tagline}. ${n.hero.title.join(' ')} - ${n.hero.sub}, ${n.hero.quote}. ${n.hero.desc} Hashtag: ${n.hero.hashtag}.
Tentang project:
${n.about.paragraphs.map((p) => `- ${p}`).join('\n')}
Kata kunci: ${n.about.keywords.map((k) => k.label).join(', ')}.
Bagian halaman: Dokumentasi Project (${n.docs.desc}; ${n.docs.photos.length} foto), Kimmy's Moment (${n.moment.desc}; ${n.moment.photos.length} foto), VYRÉZTA Family (${n.family.desc}; ${n.family.photos.length} foto), dan video "${n.video.videoLabel}".
Penutup: ${n.outro.line} ${n.outro.accent}
`);
}

function merchFeedMe() {
  return sec(`MERCHANDISE "Feed Me" (halaman ${link('merch-feedme')})`, `
${clean(feed.hero.title)} - ${feed.hero.edition}. ${feed.hero.desc}
Makna: ${feed.meaning.paragraphs.join(' ')} ${feed.meaning.closing}
Item koleksi: ${feed.collection.items.map((i) => `${i.name} (${i.category})`).join(', ')}.
Informasi penting: ${feed.info.bullets.map(clean).join(' ')} ${feed.info.highlight}
Galeri: ${feed.gallery.photos.length} foto dokumentasi. Video: ${feed.video.videoLabel} (${feed.video.caption}).
Penutup: ${feed.outro.body} ${feed.outro.closing}
Harga dan tanggal pre-order Feed Me tidak tercantum di website; periode pre-order disebut sudah berlalu.
`);
}

function merchStayAlive() {
  return sec(`MERCHANDISE "Stay Alive" (halaman ${link('merch-stayalive')})`, `
${stay.hero.title} - ${stay.hero.edition}. ${stay.hero.desc}
Makna: ${stay.meaning.desc}
${stay.meaning.words.map((w) => `- ${w.word} ${w.text}`).join('\n')}
${stay.meaning.closing}
Item koleksi: ${stay.collection.items.map((i) => `${i.name} (${i.category})`).join(', ')}.
Informasi penting: ${stay.info.bullets.map(clean).join(' ')} ${stay.info.highlight}
Galeri: ${stay.gallery.photos.length} foto (${stay.gallery.photos.map((p) => p.label).join('; ')}).
Penutup: ${stay.outro.body} ${stay.outro.closing}
Harga dan tanggal pre-order Stay Alive tidak tercantum di website; periode pre-order disebut sudah berlalu.
`);
}

function merchBirthday() {
  const d = bday.details;
  return sec(`MERCHANDISE Kimmy Birthday T-Shirt 2026 (halaman ${link('merch-birthday')})`, `
${bday.hero.eyebrow}. ${bday.hero.title.join(' ')} - ${bday.hero.sub}.
Harga: ${d.prices.map((p) => `${p.label} ${rupiah(p.value)}`).join('; ')}.
Ukuran tersedia: ${d.sizes.join(', ')}.
Size chart (lebar x panjang, cm): ${clean(bday.sizeChart.alt).replace(/^Regular T-Shirt Size Chart:\s*/i, '').replace(/\s*\(lebar x panjang\)\s*$/i, '')}.
Fitur: ${d.features.map((f) => `${f.title} - ${f.text}`).join('; ')}.
${d.bonus.title}: ${d.bonus.text}
Desain: desain eksklusif Birthday Fest Kimmy 2026; desain punggung bertuliskan "Steadfast".
Cara order: tombol "${d.cta}" mengarah ke toko JKT48 Official Store di Tokopedia: ${bday.order.url}
Periode pre-order: ${bday.order.deadline}. ${d.note}. Periksa tanggal hari ini: jika sudah lewat dari 24 Februari 2026, katakan periode pre-order yang tercantum di website sudah berakhir dan sarankan memantau akun resmi untuk info terbaru.
Galeri produk: ${bday.gallery.photos.length} foto dari berbagai sudut dan pose.
Penutup: ${bday.outro.body} ${bday.outro.closing}
`);
}

function gallery() {
  const albums = gal.albums.filter((a) => a.id !== 'semua').map((a) => a.label);
  return sec(`GALLERY (halaman ${link('gallery')})`, `
${gal.hero.title} - ${gal.hero.sub}. ${gal.hero.intro}
Album: ${albums.join(', ')} (ada tab "Semua"). Total ${gal.photos.length} foto.
${gal.photos.map((p) => `- [${gal.albums.find((a) => a.id === p.album)?.label || p.album}] ${p.title}: ${p.caption}`).join('\n')}
`);
}

function joinPage() {
  return sec(`HALAMAN GABUNG / VYRÉZTA NEWS (halaman ${link('gabung')})`, `
${J.title} ${J.accent}: ${J.subtitle}.
${J.cards.map((c) => `${c.title} - ${c.desc}:\n${c.items.map((i) => `  - [${i.label}] ${i.text || '(belum ada detail)'}`).join('\n')}`).join('\n')}
Detail event "RH2026" (status Ongoing) tidak dijelaskan di website.
${J.stay.title} ${J.stay.desc}. Tombol: "${J.stay.cta}" (mengarah ke Google Form; formulir yang terpasang saat ini berstatus tertutup).
`);
}

function dynamicPages() {
  return sec('HALAMAN BERDATA OTOMATIS (isinya berubah-ubah; jangan mengarang isinya)', `
- ${link('jadwal')}: Kalender jadwal show theater dan event yang lineup-nya memuat Kimmy, otomatis dari JKT48 Connect. Klik tanggal bertanda untuk detail. Saat Kimmy live di IDN Live atau Showroom, sesi live tercatat di kalender pada hari itu (hanya hari dan platform; jam mulai/selesai sengaja tidak ditampilkan). Ada kartu "Show Kimmy berikutnya" dengan hitung mundur.
- ${link('streaming')}: Tonton live Kimmy di IDN Live (kiri) dan Showroom (kanan) langsung di website, tombol "Tonton Live" saat sedang live. Ada kartu profil (followers, following, room level) dan video replay terbaru dari kanal YouTube JKT48 Live.
- ${link('news')}: Pengumuman resmi, info theater, event, dan kabar terbaru seputar JKT48, dikumpulkan di satu tempat; bisa dicari dan difilter kategori; klik untuk membaca detail. Sumber berita: JKT48 Connect (diambil dari kanal resmi JKT48); hak cipta isi berita milik masing-masing pemiliknya.
- Section "Social Media" di About Kimmy: postingan terbaru Kimmy di X dan TikTok (otomatis).
Untuk isi terkini halaman-halaman di atas (jadwal spesifik, status live sekarang, berita terbaru), arahkan pengunjung membuka halaman tersebut, kecuali ada blok "DATA JADWAL TERBARU" di bawah.
`);
}

/* ---------- Rakitan akhir ---------- */
export function buildKnowledge() {
  return [
    general(), pagesMap(), profileKimmy(), milestonesKimmy(), aboutVyrezta(), guidelines(),
    projectsOverview(), projPinnacle(), projSaisho(), projVishalarasa(), projAurora(), projNalura(),
    merchFeedMe(), merchStayAlive(), merchBirthday(), gallery(), joinPage(), dynamicPages(),
  ].join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

let cached = null;
export const KNOWLEDGE = () => (cached ||= buildKnowledge());

/* Daftar tautan eksternal yang sah (dipakai server untuk memvalidasi jawaban, dan klien sebagai allowlist). */
export function allowedExternalUrls() {
  const urls = new Set();
  site.socials.forEach((s) => urls.add(s.href));
  kimmy.socials.forEach((s) => urls.add(s.href));
  urls.add(announcement.selengkapnya);
  urls.add(bday.order.url);
  return [...urls];
}