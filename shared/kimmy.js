/* ---------------------------------------------------------------
   Identitas Kimmy untuk pencocokan lineup JKT48 Connect.
   Dipakai server (server/jkt48.js) dan browser (src/pages/schedule/schedule/js/schedule.js).
   Data diambil dari GET /api/member:
     jkt48_id: "244", name: "Victoria Kimberly", nicknames: ["Kimmy"], url: "victoria-kimberly"
   Di detail theater (/api/theater/:id) anggota tampil sebagai:
     { id: 244, name: "Kimmy", jkt_key: "victoria-kimberly-244", url_key: "victoria-kimberly" }
---------------------------------------------------------------- */
export const KIMMY = {
  id: 244,
  slug: 'victoria-kimberly',
  fullName: 'Victoria Kimberly',
  nickname: 'Kimmy',
};

const low = (v) => String(v == null ? '' : v).trim().toLowerCase();

/** true bila objek member (bentuk apa pun dari API) adalah Kimmy. */
export function isKimmy(m) {
  if (!m || typeof m !== 'object') return false;
  if (low(m.url_key) === KIMMY.slug || low(m.url) === KIMMY.slug || low(m.slug) === KIMMY.slug) return true;
  if (low(m.jkt_key).startsWith(`${KIMMY.slug}-`) || low(m.jkt_key) === KIMMY.slug) return true;
  if (Number(m.id) === KIMMY.id || Number(m.jkt48_id) === KIMMY.id) return true;
  const n = low(m.name);
  return n === low(KIMMY.fullName) || n === low(KIMMY.nickname);
}
