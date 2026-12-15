export const SEO_REDIRECTS: { source: string; destination: string }[] = [
  { source: '/tool/extract-pdf', destination: '/tool/extract-images-from-pdf' },
  { source: '/tool/extract', destination: '/tool/extract-images-from-pdf' },
  { source: '/tool/rotate-pages', destination: '/tool/rotate-pdf' },
  { source: '/blog/split-pdf-online', destination: '/tool/split-pdf' },
  { source: '/blog/merge-pdf-online-tool', destination: '/tool/merge-pdf' },
  { source: '/blog/pdf-to-word-converter', destination: '/tool/pdf-to-word' },
  { source: '/blog/add-stamp-to-pdf', destination: '/tool/stamp-pdf' },
  { source: '/blog/delete-pdf-pages-online', destination: '/blog/delete-pdf-pages' },
  {
    source: '/blog/add-page-numbers-to-pdf',
    destination: '/blog/how-to-add-pdf-page-numbers-starting-on-the-second-page',
  },
  { source: '/blog/add-watermark-to-pdf', destination: '/tool/watermark-pdf' },
  { source: '/blog/remove-watermark-from-pdf', destination: '/tool/pdf-remove-watermark' },
  { source: '/blog/epub-to-pdf-converter', destination: '/blog/convert-epub-to-pdf' },
  { source: '/blog/pdf-to-ppt-converter', destination: '/tool/pdf-to-pptx' },
  { source: '/blog/free-excel-to-pdf-converter', destination: '/blog/convert-excel-to-pdf' },
  { source: '/blog/rtf-to-pdf-converter', destination: '/tool/rtf-to-pdf' },
  { source: '/blog/html-to-pdf-converter', destination: '/tool/html-to-pdf' },
  { source: '/blog/pdf-to-html-converter', destination: '/tool/pdf-to-html' },
  { source: '/blog/blur-image-online', destination: '/tool/image-blur' },
];

export const MERGED_PATHS = new Set(SEO_REDIRECTS.map((item) => item.source));

export function normalizeRedirectPath(pathname: string) {
  if (!pathname) return '/';
  let value = pathname.split('?')[0].split('#')[0];
  if (!value.startsWith('/')) value = `/${value}`;
  value = value.replace(/\/{2,}/g, '/');
  if (value.length > 1) value = value.replace(/\/$/, '');
  return value.toLowerCase();
}
