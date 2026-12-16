import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { APP_NAME, APP_VERSION } from "@/lib/app-version";
import { UI_SKIN_COOKIE } from "@/lib/ui-skin";
import "./globals.css";

const APP_DESCRIPTION =
  "Platform cerita sosial untuk pembelajaran dipandu anak autistik";

export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  generator: `${APP_NAME}/${APP_VERSION}`,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_NAME,
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#3d7c6b" },
    { media: "(prefers-color-scheme: dark)", color: "#3d7c6b" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
};

/**
 * Baca cookie theme di browser sebelum paint — jangan pakai cookies() di
 * root layout (Next Cache Components memblokir prerender /_not-found).
 */
const themeBootScript = `(function(){try{var m=document.cookie.match(/(?:^|; )${UI_SKIN_COOKIE}=([^;]*)/);var v=m?decodeURIComponent(m[1]):"cermin";document.documentElement.dataset.theme=v==="xp"?"xp":"cermin";}catch(e){document.documentElement.dataset.theme="cermin";}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased" data-theme="cermin">
      <body className="min-h-full flex flex-col font-sans">
        <Script
          id="cermin-ui-skin-boot"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeBootScript }}
        />
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
