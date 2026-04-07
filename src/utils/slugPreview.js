/** Gần giống logic slug bên API (ASCII, bỏ dấu NFD). */
export function slugPreview(title) {
  if (title == null || !String(title).trim()) return '';
  let s = String(title)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  s = s.replace(/[^a-z0-9\s-_]/g, ' ');
  s = s.replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  if (s.length > 200) s = s.slice(0, 200).replace(/-+$/g, '');
  return s || '';
}
