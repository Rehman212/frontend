export type ToolGuideLink = { href: string; title: string };

/** Support blogs that survive the cannibalization merges. Never point at a merged URL. */
export const TOOL_GUIDE_LINKS: Record<string, ToolGuideLink[]> = {
  'split-pdf': [
    {
      href: '/blog/split-pdf-by-size',
      title: 'How to Split a PDF by File Size: Step-by-Step Guide',
    },
    {
      href: '/blog/split-and-merge-pdf',
      title: 'Split and Merge PDFs in One Workflow: When You Need Both',
    },
  ],
  'unlock-pdf': [
    {
      href: '/blog/unlock-pdf',
      title: 'Forgot Your PDF Password? How to Open a Locked PDF File',
    },
  ],
  'delete-pages': [
    {
      href: '/blog/delete-pdf-pages',
      title: 'How to Delete Pages From a PDF (Free, No Sign-Up)',
    },
  ],
  'pdf-to-xml': [
    {
      href: '/blog/pdf-to-xml-converter',
      title: 'What Is PDF to XML? When and Why to Convert PDF Files to XML Data',
    },
  ],
  'pdf-to-csv': [
    {
      href: '/blog/pdf-to-csv-converter',
      title: 'How to Convert a PDF to CSV Without Messy Columns',
    },
  ],
  'pdf-to-text': [
    {
      href: '/blog/pdf-to-text-converter',
      title: 'PDF to Text vs OCR: Which One Do You Actually Need?',
    },
  ],
};

export function guidesForTool(slug: string): ToolGuideLink[] {
  return TOOL_GUIDE_LINKS[slug] ?? [];
}
