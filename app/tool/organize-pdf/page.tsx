import type { Metadata } from 'next';
import OrganizePdfClient from './OrganizePdfClient';

export const metadata: Metadata = {
  title: 'Free PDF Organizer | Organize PDF Pages Online',
  description:
    'See every PDF page as a thumbnail, then drag to reorder, delete or rotate it. Free, no sign-up.',
};

export default function OrganizePdfPage() {
  return <OrganizePdfClient />;
}
