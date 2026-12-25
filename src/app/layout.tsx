import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from './cart-provider';
import { DisclaimerModal } from './disclaimer-modal';
import { LanguageProvider } from './language-provider';
import { SiteDataProvider } from '../lib/site-data';
import { SiteIdentityEffects } from './site-brand';

export const metadata: Metadata = { title: 'SankalpSeva | Book Pujas Online', description: 'Experience divine blessings at home with verified pandits and authentic pujas.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><SiteDataProvider><LanguageProvider><SiteIdentityEffects /><CartProvider>{children}</CartProvider><DisclaimerModal /></LanguageProvider></SiteDataProvider></body></html>; }
