import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { APP_NAME, APP_VERSION } from "@/lib/app-version";
import { UI_SKIN_COOKIE, uiSkinFromDom } from "@/lib/ui-skin";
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jar = await cookies();
  const theme = uiSkinFromDom(jar.get(UI_SKIN_COOKIE)?.value);

  return (
    <html lang="id" className="h-full antialiased" data-theme={theme}>
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
