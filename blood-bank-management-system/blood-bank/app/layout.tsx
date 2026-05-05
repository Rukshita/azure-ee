import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BloodBank — Management System',
  description: 'Blood Bank Management System built with Next.js',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
