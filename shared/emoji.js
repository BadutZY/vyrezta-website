/* ---------------------------------------------------------------
   Penyaring emoji untuk chatbot VYRÉZTA (dipakai server DAN browser).
   Aturan: chatbot tidak boleh menampilkan, menerima, atau menyimpan emoji sama sekali.

   Yang dibuang:
   - semua karakter bergambar Unicode (Extended_Pictographic), termasuk emoji lama seperti hati, bintang, tanda panah gambar
   - bendera (Regional Indicator), pengubah warna kulit, tag, penghubung ZWJ, variation selector, keycap
   - (opsional) emotikon teks seperti :) :D ^^ <3 untuk jawaban bot

   Yang dipertahankan: huruf, angka, tanda baca biasa, (c) (R) (TM), panah teks biasa seperti "->".
---------------------------------------------------------------- */
const PICTO = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;

const EMOJI_RE = new RegExp(
  [
    PICTO.source,
    '\\p{Regional_Indicator}',
    '\\p{Emoji_Modifier}',
    '[\\u{E0020}-\\u{E007F}]', // tag (bendera subdivisi)
    '[\\uFE0E\\uFE0F\\u200D\\u20E3]', // variation selector, ZWJ, keycap
  ].join('|'),
  'gu',
);

const EMOJI_RUN_RE = new RegExp(`(?:${EMOJI_RE.source})+`, 'gu');

// :) :-) :( :D :P :3 ;) ^^ ^_^ <3 xD -- hanya bila berdiri sendiri (bukan bagian kata/URL)
const EMOTICON_RE = /(^|[\s(])(?::['-]?[)(DPp3]|;[-]?[)D]|\^[_.-]?\^|<\/?3|[xX]D)(?=$|[\s).,!?])/g;

/** True bila teks memuat emoji (atau emotikon bila `emoticons` true). */
export function hasEmoji(text, { emoticons = false } = {}) {
  const s = String(text == null ? '' : text);
  EMOJI_RE.lastIndex = 0;
  if (EMOJI_RE.test(s)) return true;
  if (!emoticons) return false;
  EMOTICON_RE.lastIndex = 0;
  return EMOTICON_RE.test(s);
}

/** Buang emoji dari teks lalu rapikan sisa spasi. Teks tanpa emoji dikembalikan apa adanya. */
export function stripEmoji(text, { emoticons = false } = {}) {
  const s = String(text == null ? '' : text);
  if (!hasEmoji(s, { emoticons })) return s;
  // emoji di awal baris: ikut buang spasi sesudahnya agar tidak ada spasi nyasar di depan
  let t = s.replace(EMOJI_RUN_RE, (m, off, str) => (off === 0 || str[off - 1] === '\n' ? '\u0001' : '')).replace(/\u0001[ \t]*/g, '');
  t = t.replace(EMOJI_RE, '');
  if (emoticons) t = t.replace(EMOTICON_RE, '$1');
  return t
    .replace(/[ \t]{2,}/g, ' ') // spasi ganda sisa emoji
    .replace(/[ \t]+([.,!?;:)])/g, '$1') // "Halo !" -> "Halo!"
    .replace(/^[ \t]*[-*\u2022][ \t]*$/gm, '') // butir daftar yang isinya hanya emoji
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n');
}
