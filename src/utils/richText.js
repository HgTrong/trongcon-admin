/** Escape plain text for safe HTML insertion */
function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * ReactQuill expects HTML. Plain text with newlines collapses to one paragraph.
 * Convert legacy/plain content when loading from API or paste.
 */
export function normalizeRichContent(value) {
  if (value == null) return '';
  const trimmed = String(value).trim();
  if (!trimmed) return '';

  if (/<\s*(p|h[1-6]|ul|ol|li|div|blockquote|br)\b/i.test(trimmed)) {
    return trimmed;
  }

  return trimmed
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export const defaultQuillFormats = [
  'header',
  'bold',
  'italic',
  'underline',
  'list',
  'bullet',
  'link',
];

export const defaultQuillModules = {
  toolbar: [
    [{ header: [2, 3, false] }],
    ['bold', 'italic', 'underline'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link'],
    ['clean'],
  ],
  clipboard: {
    matchVisual: false,
  },
};
