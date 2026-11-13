import type { Metadata, Viewport } from 'next';
import '@/styles/index.scss';
import StyledComponentsRegistry from '@/components/StyledComponentsRegistry';
import TopBar from '@/components/TopBar';

export const metadata: Metadata = {
  title: 'Wishlist',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/images/favicons/favicon.ico', type: 'image/svg+xml' },
      { url: '/images/favicons/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
      { url: '/images/favicons/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: { url: '/images/favicons/apple-touch-icon.png', sizes: '180x180' },
    other: [{ rel: 'mask-icon', url: '/images/favicons/safari-pinned-tab.svg', color: '#5bbad5' }],
  },
  other: { 'msapplication-TileColor': '#da532c' },
};

export const viewport: Viewport = {
  width: 'device-width',
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StyledComponentsRegistry>
          <TopBar />
          <main className="app u-width-100%">
            <div className="u-gutter u-margin-block-start-s12">{children}</div>
          </main>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
