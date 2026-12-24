import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from './cart-provider';
import { LanguageProvider } from './language-provider';

export const metadata: Metadata = { title: 'SankalpSeva | Book Pujas Online', description: 'Experience divine blessings at home with verified pandits and authentic pujas.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><LanguageProvider><CartProvider>{children}</CartProvider></LanguageProvider></body></html>; }
