import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Spectre',
  description: 'Local video browser',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="bg-black text-white">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
