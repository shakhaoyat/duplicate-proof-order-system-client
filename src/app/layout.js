import './globals.css';
import { Providers } from './providers';

export const metadata = {
  title: 'Maison Obsidian — Curated Footwear & Duplicate-Proof Checkout',
  description:
    'Luxury footwear boutique engineered with idempotent order protection and atomic stock integrity.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans bg-[#11100E] text-[#F3EBDD] min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
