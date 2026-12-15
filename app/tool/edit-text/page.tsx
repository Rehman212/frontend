import type { Metadata } from 'next';
import EditPdfClient from '../edit-pdf/EditPdfClient';

export const metadata: Metadata = {
  title: 'Edit Text in PDF Online Free | GoDocLab',
  description: 'Click existing PDF text and type a correction. Free online, no sign-up.',
};

export default function EditTextPage() {
  return <EditPdfClient startEditingText />;
}
