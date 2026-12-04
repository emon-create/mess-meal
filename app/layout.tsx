import type { Metadata, Viewport } from 'next';
import './globals.css';
import { UiProvider } from '@/lib/ui';
import { getLang, getTheme } from '@/lib/server-lang';

export const metadata: Metadata = {
  title: 'মেস মিল হিসাব | Mess Meal',
  description: 'মেসের দৈনিক মিল, বাজার খরচ, জমা আর ব্যালেন্স — সব এক জায়গায়।',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0d9488',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = getLang();
  const theme = getTheme();

  return (
    <html lang={lang} data-lang={lang} data-theme={theme}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="bg-fx" aria-hidden="true">
          <span className="blob b1" />
          <span className="blob b2" />
          <span className="blob b3" />
        </div>
        <UiProvider initialLang={lang} initialTheme={theme}>
          {children}
        </UiProvider>
      </body>
    </html>
  );
}
